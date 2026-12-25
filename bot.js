'use strict';
// Telegram bot using the Bot API directly (long polling), no extra dependency.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('./config');
const store = require('./database');

const WARNING = '⚠️ این کد را در اختیار هیچ‌کس قرار ندهید';
let running = false;
let botName = '';
let aborter = null;

async function api(method, body, signal) {
  const res = await fetch(`${config.TELEGRAM_API}/bot${config.BOT_TOKEN}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}),
    signal: signal || AbortSignal.timeout(20000),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(`${method}: ${json.description}`);
  return json.result;
}
const send = (chatId, text, extra) => api('sendMessage', { chat_id: chatId, text: text.slice(0, 4000), ...extra });
const isOwner = (id) => !!config.OWNER_TELEGRAM_ID && String(id) === config.OWNER_TELEGRAM_ID;

const HELP = `👑 پنل مالک نوا چت
/users [صفحه] — کاربران، آیدی‌ها و شماره‌ها
/logs — لاگ ورود و خروج
/requests — درخواست‌های پرمیوم
/newpro نام‌کاربری رمز مدت — مدت: 1، 2، 3 یا 0 (دائمی)
/tick u12 — تیک آبی (c5 برای کانال/گروه)
/untick u12
/block 12  —  /unblock 12
/channels — فهرست گروه‌ها و کانال‌ها
/fake 5 100 — افزودن ۱۰۰ کاربر آزمایشی به گفتگوی ۵
/unfake 5
پس‌زمینه: عکس را با کپشن «/bg 12» بفرستید
/nobg 12`;

function requestMessage(r) {
  return {
    text: `درخواست پرمیوم #${r.id}\n${r.name} (u${r.user_id})\nشماره: ${r.phone || '-'}\nنام کاربری: ${r.username}\nمدت: ${r.months || 'دائمی'}`,
    extra: { reply_markup: { inline_keyboard: [[{ text: '✅ تایید', callback_data: `ok:${r.id}` }, { text: '❌ رد', callback_data: `no:${r.id}` }]] } },
  };
}

async function sendCode(chatId, telegramId, phone) {
  const code = store.issueCode(String(telegramId), phone);
  await send(chatId, `کد ورود شما:\n\n<code>${code}</code>\n\nاعتبار: ۵ دقیقه، یک‌بار مصرف\n${WARNING}`, { parse_mode: 'HTML', reply_markup: { remove_keyboard: true } });
}

async function downloadPhoto(fileId) {
  const file = await api('getFile', { file_id: fileId });
  const res = await fetch(`${config.TELEGRAM_API}/file/bot${config.BOT_TOKEN}/${file.file_path}`, { signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error('download failed');
  const name = `${crypto.randomBytes(18).toString('hex')}.jpg`;
  fs.writeFileSync(path.join(config.UPLOAD_DIR, name), Buffer.from(await res.arrayBuffer()));
  return `/uploads/${name}`;
}

async function ownerCommand(msg, cmd, args) {
  const chat = msg.chat.id;
  const num = (v) => Number(String(v || '').replace(/^[uc]/, ''));
  switch (cmd) {
    case '/panel':
    case '/help':
      return send(chat, HELP);
    case '/users': {
      const page = Math.max(1, num(args[0]) || 1);
      const rows = store.listUsers(20, (page - 1) * 20).map((u) =>
        `u${u.id} | ${u.name} | ${store.roleOf(u)}${u.banned ? ' ⛔' : ''}\n📱 ${u.phone || '-'} | TG: ${u.telegram_id || '-'} | @${u.username || '-'}`);
      return send(chat, rows.join('\n\n') || 'کاربری نیست');
    }
    case '/logs':
      return send(chat, store.listLogs(30).map((l) => `${new Date(l.created_at).toLocaleString('fa-IR', { timeZone: 'Asia/Tehran' })} | u${l.user_id} ${l.name || ''} | ${l.action}`).join('\n') || 'لاگی نیست');
    case '/requests': {
      const list = store.pendingRequests();
      if (!list.length) return send(chat, 'درخواستی در انتظار نیست');
      for (const r of list.slice(0, 10)) {
        const m = requestMessage(r);
        await send(chat, m.text, m.extra);
      }
      return null;
    }
    case '/newpro': {
      const u = store.createPremium(args[0], args[1], Number(args[2]));
      return send(chat, `✅ اکانت پرمیوم ساخته شد (u${u.id})\nنام کاربری: ${u.username}`);
    }
    case '/tick':
    case '/untick':
      store.setVerified(String(args[0]).startsWith('c') ? 'chat' : 'user', num(args[0]), cmd === '/tick');
      return send(chat, 'انجام شد ✅');
    case '/block':
    case '/unblock':
      store.setBanned(num(args[0]), cmd === '/block');
      return send(chat, 'انجام شد ✅');
    case '/channels':
      return send(chat, store.listPublicChats().map((c) => `c${c.id} | ${c.type} | ${c.title} | ${c.members} عضو`).join('\n') || 'گفتگویی نیست');
    case '/fake':
      store.addFakeUsers(num(args[0]), Number(args[1]));
      return send(chat, 'کاربران آزمایشی اضافه شدند ✅');
    case '/unfake':
      return send(chat, `${store.removeFakeUsers(num(args[0]))} کاربر آزمایشی حذف شد`);
    case '/bg': {
      const photo = msg.photo?.[msg.photo.length - 1];
      if (!photo) return send(chat, 'عکس را با کپشن /bg آیدی بفرستید');
      if (!store.getUser(num(args[0]))) return send(chat, 'کاربر پیدا نشد');
      store.setBackground(num(args[0]), await downloadPhoto(photo.file_id));
      return send(chat, 'پس‌زمینه اعمال شد ✅');
    }
    case '/nobg':
      store.setBackground(num(args[0]), null);
      return send(chat, 'انجام شد ✅');
    default:
      return send(chat, HELP);
  }
}

async function handle(update) {
  const cb = update.callback_query;
  if (cb) {
    if (!isOwner(cb.from.id)) return api('answerCallbackQuery', { callback_query_id: cb.id });
    const [action, id] = String(cb.data).split(':');
    let text = action === 'ok' ? 'تایید شد ✅' : 'رد شد ❌';
    try {
      const r = store.decideRequest(Number(id), action === 'ok');
      const u = store.getUser(r.user_id);
      if (u?.telegram_id) send(u.telegram_id, action === 'ok' ? `✅ اشتراک پرمیوم فعال شد. ورود با نام کاربری ${r.username}` : '❌ درخواست پرمیوم رد شد').catch(() => {});
    } catch (e) { text = `خطا: ${e.code || 'نامشخص'}`; }
    return api('answerCallbackQuery', { callback_query_id: cb.id, text });
  }

  const msg = update.message;
  if (!msg || msg.chat.type !== 'private' || !msg.from) return null;
  const chat = msg.chat.id;
  const tgId = String(msg.from.id);
  const [rawCmd = '', ...args] = String(msg.text || msg.caption || '').trim().split(/\s+/);
  const cmd = rawCmd.split('@')[0].toLowerCase();

  if (isOwner(tgId)) {
    if (cmd === '/start') {
      await sendCode(chat, tgId, config.OWNER_PHONE);
      return send(chat, `شماره ورود مالک: ${config.OWNER_PHONE}\n\n${HELP}`);
    }
    try {
      return await ownerCommand(msg, cmd, args);
    } catch (e) {
      return send(chat, `خطا: ${e.code || e.message}`);
    }
  }

  if (msg.contact) {
    // only accept the sender's own contact card, so nobody can get a code for another number
    if (String(msg.contact.user_id) !== tgId) return send(chat, 'فقط شماره خودتان را با دکمه زیر بفرستید.');
    const phone = store.normalizePhone(msg.contact.phone_number);
    if (!/^0\d{10}$/.test(phone)) return send(chat, 'فقط شماره‌های ۱۱ رقمی ایران پشتیبانی می‌شود.');
    store.q('INSERT OR REPLACE INTO tg VALUES(?,?,?,?)').run(tgId, phone, msg.from.username || '', msg.from.first_name || '');
    return sendCode(chat, tgId, phone);
  }
  const known = store.q('SELECT phone FROM tg WHERE telegram_id=?').get(tgId);
  if (cmd === '/start' && known) return sendCode(chat, tgId, known.phone);
  return send(chat, 'به نوا چت خوش آمدید 👋\nبرای دریافت کد ورود، یک بار شماره خود را تایید کنید.', {
    reply_markup: { keyboard: [[{ text: '📱 ارسال شماره من', request_contact: true }]], resize_keyboard: true, one_time_keyboard: true },
  });
}

async function poll() {
  let offset = 0;
  while (running) {
    try {
      if (!botName) botName = (await api('getMe')).username || '';
      aborter = new AbortController();
      const timer = setTimeout(() => aborter.abort(), 40000);
      const updates = await api('getUpdates', { offset, timeout: 25, allowed_updates: ['message', 'callback_query'] }, aborter.signal)
        .finally(() => clearTimeout(timer));
      for (const u of updates) {
        offset = u.update_id + 1;
        await handle(u).catch((e) => console.error('bot handler:', e.message));
      }
    } catch (e) {
      if (!running) break;
      console.error('bot polling:', e.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

store.events.on('premium-request', (id) => {
  if (!running || !config.OWNER_TELEGRAM_ID) return;
  const r = store.pendingRequests().find((x) => x.id === id);
  if (!r) return;
  const m = requestMessage(r);
  send(config.OWNER_TELEGRAM_ID, m.text, m.extra).catch((e) => console.error('bot:', e.message));
});

module.exports = {
  start() {
    if (!config.BOT_TOKEN) return console.warn('TELEGRAM_BOT_TOKEN is not set; bot disabled');
    if (!config.OWNER_TELEGRAM_ID) console.warn('OWNER_TELEGRAM_ID is not set; owner panel disabled');
    running = true;
    return poll();
  },
  stop() { running = false; aborter?.abort(); },
  username: () => botName,
};
