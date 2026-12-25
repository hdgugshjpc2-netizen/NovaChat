'use strict';
(() => {
/* ---------- i18n ---------- */
const T = {
  normal: ['ورود عادی', 'Normal Login'], guest: ['ورود مهمان', 'Guest Access'], pro: ['ورود پرو', 'Pro Login'], ownerSetup: ['راه‌اندازی مالک (یک‌بار)', 'Owner setup (once)'],
  phone: ['شماره ۱۱ رقمی', '11-digit phone'], code: ['کد ۱۰ رقمی ربات', '10-digit bot code'], name: ['نام شما', 'Your name'], user: ['نام کاربری', 'Username'], pass: ['رمز عبور', 'Password'],
  enter: ['ورود', 'Enter'], cancel: ['انصراف', 'Cancel'], save: ['ذخیره', 'Save'], close: ['بستن', 'Close'],
  botHint: ['در ربات تلگرام /start بزنید، شماره خود را تایید کنید و کد را اینجا وارد کنید. کد را به کسی ندهید.', 'Send /start to the Telegram bot, confirm your number, then enter the code. Never share it.'],
  privacy: ['مالک سرویس شماره تلفن و زمان ورود و خروج شما را می‌بیند.', 'The service owner can see your phone number and login times.'],
  openBot: ['باز کردن ربات', 'Open bot'], all: ['همه', 'All Chats'], groups: ['گروه‌ها', 'Groups'], channels: ['کانال‌ها', 'Channels'], saved: ['پیام‌های ذخیره‌شده', 'Saved Messages'],
  chats: ['گفتگوها', 'Chats'], contacts: ['مخاطبین', 'Contacts'], calls: ['تماس‌ها', 'Calls'], settings: ['تنظیمات', 'Settings'],
  search: ['جستجوی نام یا آیدی…', 'Search name or @id…'], newChat: ['گروه/کانال جدید یا پیوستن', 'New group/channel or join'], title: ['عنوان', 'Title'], group: ['گروه', 'Group'], channel: ['کانال', 'Channel'], create: ['ساختن', 'Create'], invite: ['کد دعوت', 'Invite code'], join: ['پیوستن', 'Join'],
  write: ['پیام خود را بنویسید…', 'Write a message…'], pick: ['یک گفتگو را انتخاب کنید', 'Select a chat'], empty: ['چیزی اینجا نیست', 'Nothing here'], typing: ['در حال نوشتن…', 'typing…'], online: ['آنلاین', 'online'], lastSeen: ['آخرین بازدید', 'last seen'], recently: ['به همین تازگی', 'recently'],
  members: ['عضو', 'members'], test: ['آزمایشی', 'test'], reply: ['ریپلای', 'Reply'], forward: ['فوروارد', 'Forward'], copy: ['کپی', 'Copy'], del: ['حذف', 'Delete'], fwdFrom: ['فوروارد از', 'Forwarded from'],
  colored: ['پیام رنگی متحرک', 'Animated color text'], proOnly: ['این قابلیت مخصوص کاربران پرو است', 'This is a Pro feature'], info: ['اطلاعات', 'Info'], leave: ['خروج از گفتگو', 'Leave chat'], copyLink: ['کپی لینک دعوت', 'Copy invite link'], copied: ['کپی شد', 'Copied'],
  block: ['مسدود کردن', 'Block'], unblock: ['رفع مسدودی', 'Unblock'], done: ['انجام شد', 'Done'],
  editProfile: ['ویرایش پروفایل', 'Edit profile'], share: ['اشتراک‌گذاری', 'Share'], buy: ['خرید پریمیوم', 'Get Premium'], bio: ['بیو', 'Bio'], avatar: ['عکس پروفایل', 'Profile photo'], newPass: ['رمز جدید (اختیاری)', 'New password (optional)'],
  account: ['حساب کاربری و حریم خصوصی', 'Account & privacy'], hidePhone: ['مخفی کردن شماره', 'Hide my number'], hideSeen: ['مخفی کردن آخرین بازدید', 'Hide last seen'], blockList: ['لیست مسدودشده‌ها', 'Blocked users'],
  themes: ['شخصی‌سازی و تم‌ها', 'Themes'], theme: ['تم', 'Theme'], font: ['اندازه فونت پیام', 'Message font size'], corners: ['گردی گوشه‌ها', 'Corner radius'], media: ['استیکرها و رسانه', 'Stickers & media'], pack: ['پک ۶۰ استیکر پرو', '60 Pro stickers'], active: ['فعال', 'Active'], locked: ['قفل', 'Locked'], autoMedia: ['نمایش خودکار رسانه‌ها', 'Auto-load media'], logout: ['خروج از حساب', 'Log out'],
  space: ['کهکشان نئونی', 'Neon galaxy'], hearts: ['قلب نئونی', 'Neon hearts'], poetry: ['خطاطی نئونی', 'Neon calligraphy'], midnight: ['ساده: نیمه‌شب', 'Plain: midnight'], ocean: ['ساده: اقیانوسی', 'Plain: ocean'], emerald: ['ساده: زمرد', 'Plain: emerald'], custom: ['اختصاصی شما', 'Your own'],
  admin: ['ابزارهای مالک', 'Owner tools'], users: ['کاربران', 'Users'], logs: ['لاگ‌ها', 'Logs'], requests: ['درخواست‌های پرمیوم', 'Premium requests'], newPro: ['ساخت اکانت پرو', 'Create Pro account'], chatsAdmin: ['کانال‌ها: تیک و کاربر آزمایشی', 'Channels: tick & test users'],
  tick: ['تیک آبی', 'Blue tick'], untick: ['حذف تیک', 'Remove tick'], bg: ['پس‌زمینه', 'Background'], nobg: ['حذف پس‌زمینه', 'Clear background'], approve: ['تایید', 'Approve'], reject: ['رد', 'Reject'], months: ['ماه', 'month(s)'], forever: ['دائمی', 'Lifetime'], addFake: ['افزودن', 'Add'], removeFake: ['حذف آزمایشی‌ها', 'Remove test'], count: ['تعداد', 'Count'],
  sent: ['درخواست ثبت شد و منتظر تایید مالک است', 'Request sent, awaiting approval'], expired: ['نشست شما پایان یافت', 'Your session ended'], guestLeft: ['زمان باقی‌مانده مهمان', 'Guest time left'],
  ad: ['📣 تبلیغ: با نوا پرو بدون تبلیغ، با ۶۰ استیکر و تم‌های متحرک گفتگو کنید!', '📣 Ad: Go Nova Pro — no ads, 60 stickers, animated themes!'],
  call: ['تماس صوتی', 'Voice call'], vcall: ['تماس تصویری', 'Video call'], incoming: ['تماس ورودی از', 'Incoming call from'], answer: ['پاسخ', 'Answer'], hangup: ['پایان تماس', 'Hang up'], noMic: ['دسترسی به میکروفون/دوربین ممکن نشد', 'Cannot access microphone/camera'],
  bad_code: ['کد نادرست یا منقضی است', 'Wrong or expired code'], bad_phone: ['شماره نامعتبر است', 'Invalid phone number'], bad_credentials: ['نام کاربری یا رمز اشتباه است', 'Wrong username or password'], banned: ['حساب شما مسدود است', 'Your account is blocked'],
  too_many_requests: ['تعداد درخواست زیاد است؛ کمی صبر کنید', 'Too many requests, slow down'], owner_private: ['تا مالک پیام ندهد نمی‌توانید با او گفتگو کنید', 'You can chat with the owner only after they message you'], blocked: ['امکان ارسال پیام وجود ندارد', 'Messaging is blocked'], channel_readonly: ['فقط مدیر کانال پیام می‌فرستد', 'Only the channel admin can post'],
  username_taken: ['این نام کاربری گرفته شده', 'Username taken'], bad_username: ['نام کاربری: ۳ تا ۲۴ حرف لاتین، عدد یا _', 'Username: 3-24 letters, digits or _'], bad_password: ['رمز حداقل ۶ نویسه', 'Password needs 6+ characters'], file_too_big: ['حجم فایل بیش از ۲۵ مگابایت است', 'File is over 25 MB'], user_offline: ['کاربر آنلاین نیست', 'User is offline'], not_allowed: ['اجازه این کار را ندارید', 'Not allowed'], not_found: ['پیدا نشد', 'Not found'], pro_only: ['این قابلیت مخصوص کاربران پرو است', 'This is a Pro feature'], premium_expired: ['اشتراک پرو تمام شده است', 'Premium expired'], setup_closed: ['راه‌اندازی مالک قفل شده است', 'Owner setup is locked'], error: ['خطا رخ داد', 'Something went wrong'],
};
const pref = {
  get(k, d) { try { const v = localStorage.getItem(`nova.${k}`); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(`nova.${k}`, JSON.stringify(v)); } catch { /* storage unavailable */ } },
};
let lang = pref.get('lang', 'fa');
const t = (k) => (T[k] ? T[k][lang === 'fa' ? 0 : 1] : T.error[lang === 'fa' ? 0 : 1]);

/* ---------- DOM helpers (text is always set as text, never HTML) ---------- */
function h(tag, props, ...kids) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className += ` ${v}`;
    else if (k === 'value' || k === 'checked') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}
const $app = document.getElementById('app');
const $overlay = document.getElementById('overlay');
let toastTimer;
function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}
const fail = (e) => toast(t(e.message));
const safe = (fn) => async (...a) => { try { await fn(...a); } catch (e) { fail(e); } };
const closeModal = () => $overlay.replaceChildren();
function modal(...kids) {
  $overlay.replaceChildren(h('div.modal.glass', { role: 'dialog' }, ...kids, h('button.btn.ghost', { onclick: closeModal }, t('close'))));
}
const input = (placeholder, props) => h('input.field', { placeholder, 'aria-label': placeholder, ...props });
const time = (ms) => new Date(ms).toLocaleTimeString(lang === 'fa' ? 'fa-IR' : 'en-US', { hour: '2-digit', minute: '2-digit' });

/* ---------- state ---------- */
let cfg;
let token = pref.get('token', null);
let me = null;
let expiresAt = 0;
let socket = null;
const S = { nav: 'chats', filter: 'all', chats: [], chat: null, messages: [], reply: null, stickers: false, colored: false, draft: '' };

async function api(path, body, method) {
  const isForm = body instanceof FormData;
  const res = await fetch(`/api${path}`, {
    method: method || (body ? 'POST' : 'GET'),
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && !isForm && { 'Content-Type': 'application/json' }) },
    body: isForm ? body : body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token && data.error === 'unauthorized') endSession('expired');
    throw new Error(data.error || 'error');
  }
  return data;
}
const emit = (event, data) => new Promise((resolve, reject) => {
  if (!socket?.connected) return reject(new Error('error'));
  socket.timeout(8000).emit(event, data, (err, res) => (err || !res.ok ? reject(new Error(res?.error || 'error')) : resolve(res)));
});
const isPro = () => me && ['owner', 'premium'].includes(me.role);

/* ---------- backgrounds ---------- */
const canvas = document.getElementById('bg');
const ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WORDS = ['عشق', 'امید', 'مهر', 'نور', 'رویا', 'دل', 'باران', 'ستاره', 'آرامش', 'دوست'];
let particles = [];
let theme = 'space';
let frame = 0;
function currentTheme() {
  if (!me) return 'space';
  const chosen = pref.get(`theme.${me.id}`, me.bgUrl ? 'custom' : isPro() ? 'space' : 'midnight');
  if (chosen === 'custom') return me.bgUrl ? 'custom' : 'midnight';
  return ['space', 'hearts', 'poetry'].includes(chosen) && !isPro() ? 'midnight' : chosen;
}
function applyTheme() {
  theme = currentTheme();
  document.body.className = theme === 'custom' ? 'custom' : ['space', 'hearts', 'poetry'].includes(theme) ? '' : `simple-${theme}`;
  document.body.style.backgroundImage = theme === 'custom' ? `url("${encodeURI(me.bgUrl)}")` : '';
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  const n = { space: 130, hearts: 40, poetry: 14 }[theme] || 0;
  particles = Array.from({ length: n }, (_, i) => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, s: Math.random(), h: 180 + Math.random() * 150, w: WORDS[i % WORDS.length] }));
  cancelAnimationFrame(frame);
  draw(0);
}
function draw(ms) {
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  if (theme === 'space') {
    [[0.2, 0.25, 270], [0.8, 0.65, 190], [0.6, 0.1, 310]].forEach(([x, y, hue], i) => {
      const cx = x * W + Math.sin(ms / 4000 + i) * 40;
      const g = ctx.createRadialGradient(cx, y * H, 0, cx, y * H, Math.max(W, H) * 0.4);
      g.addColorStop(0, `hsla(${hue},80%,45%,.22)`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    });
  }
  for (const p of particles) {
    ctx.save();
    if (theme === 'space') {
      p.x = (p.x + p.s * 0.15) % W;
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(ms / 900 + p.h));
      ctx.fillStyle = `hsl(${p.h},90%,85%)`;
      ctx.fillRect(p.x, p.y, p.s * 2 + 0.5, p.s * 2 + 0.5);
    } else {
      p.y -= 0.15 + p.s * 0.35;
      if (p.y < -60) p.y = H + 60;
      const pulse = 1 + 0.15 * Math.sin(ms / 350 + p.h);
      ctx.translate(p.x, p.y);
      ctx.scale(pulse, pulse);
      ctx.shadowColor = ctx.fillStyle = `hsl(${theme === 'hearts' ? 300 + p.s * 60 : p.h},95%,68%)`;
      ctx.shadowBlur = 18;
      ctx.globalAlpha = 0.55;
      ctx.textAlign = 'center';
      if (theme === 'hearts') {
        ctx.font = `${14 + p.s * 30}px serif`;
        ctx.fillText('♥', 0, 0);
      } else {
        ctx.transform(1, 0, Math.sin(ms / 2000 + p.h) * 0.2, 1, 0, 0);
        ctx.font = `900 ${28 + p.s * 34}px Vazir, serif`;
        for (let d = 4; d > 0; d--) ctx.fillText(p.w, d, d);
        ctx.fillStyle = '#fff';
        ctx.fillText(p.w, 0, 0);
      }
    }
    ctx.restore();
  }
  if (particles.length && !still) frame = requestAnimationFrame(draw);
}
addEventListener('resize', () => { if (canvas.width !== innerWidth) applyTheme(); else canvas.height = innerHeight; });
function applyPrefs() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
  document.documentElement.style.setProperty('--fs', `${pref.get('fs', 16)}px`);
  document.documentElement.style.setProperty('--radius', `${pref.get('radius', 18)}px`);
}

/* ---------- small components ---------- */
function tick() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'tick');
  svg.setAttribute('aria-label', 'verified');
  const add = (d, attrs) => { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); Object.entries(attrs).forEach(([k, v]) => p.setAttribute(k, v)); svg.append(p); };
  add('M12 1l2.6 2.1 3.3-.2 1 3.2 2.8 1.8L20.5 11l1.2 3.1-2.8 1.8-1 3.2-3.3-.2L12 21l-2.6-2.1-3.3.2-1-3.2-2.8-1.8L3.5 11 2.3 7.9l2.8-1.8 1-3.2 3.3.2z', { fill: '#2f9cf4' });
  add('M7.5 11.3l3 3 6-6', { fill: 'none', stroke: '#fff', 'stroke-width': '2.3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  return svg;
}
const avatar = (name, url, online) => h('div.avatar', { class: online ? 'on' : '' }, url ? h('img', { src: url, alt: '' }) : [...(name || '?')][0]);
const badges = (u) => [u?.verified && tick(), u?.role === 'premium' && h('span.badge', null, 'PRO'), u?.role === 'owner' && h('span.badge.owner', null, 'OWNER')];
function sticker(n) {
  const text = n <= 30;
  const label = text ? cfg.textStickers[n - 1] : cfg.shapeStickers[n - 31][1];
  return h('div.sticker', { class: text ? '' : 'shape', style: `--h:${(n * 47) % 360}` }, !text && h('em', null, cfg.shapeStickers[n - 31][0]), h('span', null, label));
}
// ]hidden[ segments become tap-to-reveal spoilers
function richText(text) {
  return text.split(/(\][^\][]+\[)/g).map((part) => {
    if (!/^\][^\][]+\[$/.test(part)) return part;
    return h('span.spoiler', { role: 'button', onclick: (e) => { e.stopPropagation(); e.currentTarget.classList.toggle('shown'); } }, part.slice(1, -1));
  });
}
const preview = (m) => (m.type === 'text' ? m.text : { image: '🖼️', video: '🎬', voice: '🎤', file: '📎', sticker: '✨' }[m.type]);

/* ---------- auth screen ---------- */
function setLang(l) { lang = l; pref.set('lang', l); applyPrefs(); render(); }
function langPicker() {
  return h('div.lang.glass', null, '🌐',
    h('button', { class: lang === 'fa' ? 'on' : '', onclick: () => setLang('fa') }, 'فارسی'), '|',
    h('button', { class: lang === 'en' ? 'on' : '', onclick: () => setLang('en') }, 'EN'));
}
function authForm(fields, submit, extra) {
  const inputs = fields.map(([key, type]) => input(t(key), { type: type || 'text', name: key, dir: 'auto', maxlength: 100 }));
  const form = h('form.stack', {
    onsubmit: safe(async (e) => {
      e.preventDefault();
      const v = Object.fromEntries(inputs.map((i) => [i.name, i.value.trim()]));
      const res = await submit(v);
      token = res.token;
      pref.set('token', token);
      closeModal();
      await boot();
    }),
  }, ...inputs, extra, h('button.btn', { type: 'submit' }, t('enter')));
  modal(form);
}
const botLink = () => [h('p.hint', null, t('botHint')), cfg.botName && h('a.btn.ghost', { href: `https://t.me/${cfg.botName}`, target: '_blank', rel: 'noopener' }, t('openBot'))];
function renderAuth() {
  $app.replaceChildren(h('main.auth', null,
    langPicker(),
    h('div.logo.glass.hover', null, h('h1.neon-title', null, 'Nova Chat')),
    h('div.stack', null,
      h('button.big.glass.hover', { id: 'b-normal', onclick: () => authForm([['phone', 'tel'], ['code'], ['name']], (v) => api('/auth/login', v), [botLink(), h('p.hint', null, t('privacy'))]) }, t('normal')),
      h('button.big.glass.hover.violet', { id: 'b-guest', onclick: safe(async () => { const r = await api('/auth/guest', {}); token = r.token; pref.set('token', token); await boot(); }) }, t('guest')),
      h('button.big.glass.hover.gold', { id: 'b-pro', onclick: () => authForm([['user'], ['pass', 'password']], (v) => api('/auth/premium', { username: v.user, password: v.pass })) }, t('pro')),
      cfg.ownerSetup && h('button.big.glass.hover.gold', { id: 'b-owner', onclick: () => authForm([['phone', 'tel'], ['code']], (v) => api('/auth/owner-setup', v), botLink()) }, t('ownerSetup')),
    )));
}

/* ---------- session ---------- */
function endSession(reason) {
  token = null;
  me = null;
  pref.set('token', null);
  socket?.disconnect();
  socket = null;
  hangup(false);
  Object.assign(S, { nav: 'chats', filter: 'all', chats: [], chat: null, messages: [], reply: null, stickers: false, colored: false, draft: '' });
  closeModal();
  applyTheme();
  api('/config').then((c) => { cfg = c; render(); });
  if (reason) toast(t(reason));
}
async function refreshMe() {
  const r = await api('/me');
  me = r.user;
  expiresAt = r.expiresAt;
  applyTheme();
}
let refreshing;
function loadChats() {
  clearTimeout(refreshing);
  refreshing = setTimeout(safe(async () => {
    if (!token) return;
    S.chats = await api('/chats');
    if (S.chat) {
      const fresh = S.chats.find((c) => c.id === S.chat.id);
      if (fresh) { S.chat = fresh; renderHeader(); } else { S.chat = null; render(); return; }
    }
    if (S.nav === 'chats') renderList();
  }), 150);
}
function connect() {
  socket?.disconnect();
  socket = io({ auth: { token } });
  socket.on('connect', safe(async () => { loadChats(); if (S.chat) await reloadMessages(); }));
  socket.on('connect_error', (e) => { if (e.message === 'unauthorized') endSession('expired'); });
  socket.on('session:expired', (d) => endSession(d?.reason === 'banned' ? 'banned' : 'expired'));
  socket.on('me:refresh', safe(async () => { await refreshMe(); render(); }));
  socket.on('chats:refresh', loadChats);
  socket.on('message:new', (m) => {
    loadChats();
    if (S.chat?.id !== m.chatId) return;
    if (!S.messages.some((x) => x.id === m.id)) S.messages.push(m);
    renderMessages(true);
    if (m.sender?.id !== me.id) reloadMessages().catch(fail);
  });
  socket.on('message:updated', (m) => {
    const i = S.messages.findIndex((x) => x.id === m.id);
    if (i >= 0) { S.messages[i] = m; renderMessages(); }
  });
  socket.on('message:deleted', ({ id }) => { S.messages = S.messages.filter((m) => m.id !== id); renderMessages(); loadChats(); });
  socket.on('chat:read', ({ chatId, userId }) => {
    if (S.chat?.id === chatId && userId !== me.id) { S.messages.forEach((m) => { if (m.sender?.id === me.id) m.read = true; }); renderMessages(); }
  });
  let typingTimer;
  socket.on('typing', ({ chatId, name }) => {
    const el = document.getElementById('status');
    if (S.chat?.id !== chatId || !el) return;
    el.textContent = `${name} ${t('typing')}`;
    clearTimeout(typingTimer);
    typingTimer = setTimeout(renderHeader, 2000);
  });
  socket.on('call:signal', safe(onSignal));
}
async function boot() {
  if (!token) { applyTheme(); return render(); }
  try { await refreshMe(); } catch (e) { if (token) fail(e); return render(); }
  S.chats = await api('/chats');
  connect();
  render();
  const join = new URLSearchParams(location.hash.slice(1)).get('join');
  if (join) {
    history.replaceState(null, '', location.pathname);
    await openChat(await api('/join', { invite: join }));
  }
}

/* ---------- main layout ---------- */
function render() {
  applyPrefs();
  if (!me) return renderAuth();
  const nav = [['chats', '💬'], ['contacts', '👥'], ['calls', '📞'], ['settings', '⚙️']];
  $app.replaceChildren(h('div.shell', { id: 'shell', class: S.chat ? 'in-chat' : '' },
    h('section.side', null,
      h('header.bar.glass', null, h('h2.neon-title.grow', null, S.nav === 'chats' ? 'Nova Chat' : t(S.nav)),
        h('button.icon', { title: t('newChat'), 'aria-label': t('newChat'), id: 'b-new', onclick: newChatModal }, '➕'),
        h('button', { 'aria-label': t('settings'), onclick: () => go('settings') }, avatar(me.name, me.avatar))),
      h('div', { id: 'list', class: 'scroll' }),
      h('nav.nav.glass', null, nav.map(([key, icon]) => h('button', { id: `nav-${key}`, class: S.nav === key ? 'on' : '', onclick: () => go(key) }, h('b', null, icon), t(key))))),
    h('section.main', { id: 'main' })));
  renderList();
  renderChat();
}
function go(nav) { S.nav = nav; S.chat = null; render(); }

function renderList() {
  const box = document.getElementById('list');
  if (!box) return;
  ({ chats: listChats, contacts: listContacts, calls: listCalls, settings: listSettings })[S.nav](box);
}
function listChats(box) {
  const tabs = h('div.tabs', null, ['all', 'groups', 'channels', 'saved'].map((f) => h('button.chip', { class: S.filter === f ? 'on' : '', onclick: () => { S.filter = f; renderList(); } }, t(f))));
  const kind = { groups: 'group', channels: 'channel', saved: 'saved' }[S.filter];
  const rows = S.chats.filter((c) => !kind || c.type === kind).map((c) => {
    const title = c.type === 'saved' ? t('saved') : c.title;
    return h('button.row.glass.hover', { class: c.peer?.role === 'owner' ? 'gold' : c.type === 'channel' ? 'violet' : '', 'data-chat': c.id, onclick: safe(() => openChat(c)) },
      avatar(c.type === 'saved' ? '🔖' : title, c.peer?.avatar, c.peer?.online),
      h('div.grow', null,
        h('div.ellipsis', null, h('strong', null, title), c.peer ? badges(c.peer) : c.verified && tick()),
        h('div.sub.ellipsis', null, c.last ? preview(c.last) : '')),
      h('div.sub', null, c.last ? time(c.last.createdAt) : '', h('br'), c.unread > 0 && h('span.count', null, String(c.unread))));
  });
  box.replaceChildren(tabs, ...(!isPro() ? [h('div.ad.glass.gold', null, t('ad'))] : []), ...(me.role === 'guest' ? [h('div.sub', { id: 'guest-left' })] : []), ...(rows.length ? rows : [h('div.empty', null, t('empty'))]));
  guestClock();
}
function guestClock() {
  const el = document.getElementById('guest-left');
  if (!el) return;
  const s = Math.max(0, Math.round((expiresAt - Date.now()) / 1000));
  el.textContent = `⏳ ${t('guestLeft')}: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
setInterval(() => { guestClock(); if (me?.role === 'guest' && Date.now() > expiresAt) endSession('expired'); }, 1000);

function userRow(u, onClick, ...extra) {
  return h('div.row.glass', null,
    h('button.row', { style: 'padding:0;flex:1;min-width:0', onclick: onClick }, avatar(u.name, u.avatar, u.online),
      h('div.grow', null, h('div.ellipsis', null, h('strong', null, u.name), badges(u)), h('div.sub.ellipsis', null, [u.username && `@${u.username}`, u.phone].filter(Boolean).join(' · ')))),
    ...extra);
}
const startPv = safe(async (u) => { await openChat(await api('/chats/pv', { userId: u.id })); });
function listContacts(box) {
  const results = h('div.stack');
  let timer;
  let seq = 0;
  const load = safe(async (term) => {
    const n = ++seq;
    const users = await api(`/users?q=${encodeURIComponent(term)}`);
    if (n !== seq) return;
    results.replaceChildren(...(users.length ? users.map((u) => userRow(u, () => startPv(u))) : [h('div.empty', null, t('empty'))]));
  });
  box.replaceChildren(input(t('search'), { id: 'search', oninput: (e) => { clearTimeout(timer); timer = setTimeout(load, 300, e.target.value.trim()); } }), results);
  load('');
}
function listCalls(box) {
  const calls = pref.get(`calls.${me.id}`, []);
  box.replaceChildren(...(calls.length ? calls.map((c) => h('div.row.glass', null, avatar(c.name), h('div.grow', null, h('strong', null, c.name), h('div.sub', null, `${c.out ? '↗' : '↙'} ${c.video ? '📹' : '📞'} ${new Date(c.at).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US')}`)))) : [h('div.empty', null, t('empty'))]));
}

/* ---------- settings ---------- */
const line = (label, ...control) => h('div.line', null, h('span', null, label), ...control);
const action = (label, value, onclick, id) => h('button.line', { onclick, id }, h('span', null, label), h('span.sub', null, `${value || ''} ${lang === 'fa' ? '‹' : '›'}`));
const toggle = (label, value, onChange, locked) => line(label, h('button.switch', { role: 'switch', 'aria-label': label, 'aria-checked': String(!!value), class: locked ? 'locked' : '', onclick: () => (locked ? toast(t('proOnly')) : onChange(!value)) }));
const patchMe = safe(async (body) => { me = (await api('/me', body, 'PATCH')).user; renderList(); });
async function uploadFile(file) {
  const form = new FormData();
  form.append('file', file, file.name || 'file');
  return api('/upload', form);
}
function fileButton(label, accept, onFile) {
  const pick = h('input', { type: 'file', accept, hidden: true, onchange: safe(async (e) => { if (e.target.files[0]) await onFile(e.target.files[0]); }) });
  return h('span', null, pick, h('button.btn.ghost', { type: 'button', onclick: () => pick.click() }, label));
}
function editProfile() {
  const name = input(t('name'), { value: me.name, maxlength: 40 });
  const user = input(t('user'), { value: me.username || '', maxlength: 24, dir: 'ltr' });
  const bio = input(t('bio'), { value: me.bio, maxlength: 140 });
  const pass = isPro() && input(t('newPass'), { type: 'password' });
  let pic;
  modal(name, user, bio, pass, fileButton(t('avatar'), 'image/*', async (f) => { pic = (await uploadFile(f)).url; toast(t('done')); }),
    h('button.btn', { onclick: safe(async () => {
      me = (await api('/me', { name: name.value, username: user.value || undefined, bio: bio.value, password: pass?.value || undefined, avatar: pic }, 'PATCH')).user;
      closeModal();
      render();
    }) }, t('save')));
}
const months = () => h('select.field', null, [1, 2, 3, 0].map((m) => h('option', { value: m }, m ? `${m} ${t('months')}` : t('forever'))));
function buyPremium() {
  const user = input(t('user'), { dir: 'ltr', value: me.username || '' });
  const pass = input(t('pass'), { type: 'password' });
  const dur = months();
  modal(h('h3', null, t('buy')), user, pass, dur, h('button.btn', { onclick: safe(async () => {
    await api('/premium-request', { username: user.value, password: pass.value, months: Number(dur.value) });
    closeModal();
    toast(t('sent'));
  }) }, t('enter')));
}
const blockList = safe(async () => {
  const users = await api('/blocks');
  modal(h('h3', null, t('blockList')), ...(users.length ? users.map((u) => userRow(u, null, h('button.btn.ghost', { onclick: safe(async () => { await api(`/blocks/${u.id}`, null, 'DELETE'); await blockList(); }) }, t('unblock')))) : [h('p.sub', null, t('empty'))]));
});
function themeModal() {
  const options = ['space', 'hearts', 'poetry', 'midnight', 'ocean', 'emerald', ...(me.bgUrl ? ['custom'] : [])];
  modal(h('h3', null, t('theme')), ...options.map((o) => {
    const locked = ['space', 'hearts', 'poetry'].includes(o) && !isPro();
    return h('button.chip', { class: theme === o ? 'on' : '', 'data-theme': o, onclick: () => {
      if (locked) return toast(t('proOnly'));
      pref.set(`theme.${me.id}`, o);
      applyTheme();
      themeModal();
    } }, `${locked ? '🔒 ' : ''}${t(o)}`);
  }));
}
function range(label, key, min, max, dflt) {
  return line(label, h('input', { type: 'range', min, max, 'aria-label': label, value: pref.get(key, dflt), oninput: (e) => { pref.set(key, Number(e.target.value)); applyPrefs(); } }));
}
function listSettings(box) {
  const profile = h('div.section.glass', null,
    h('div', { style: 'display:flex;gap:12px;align-items:center' }, avatar(me.name, me.avatar, true),
      h('div', { style: 'min-width:0' }, h('h3', null, me.name, badges(me)), h('div.sub', { dir: 'ltr' }, [me.username && `@${me.username}`, me.phone].filter(Boolean).join(' · ')), h('div.sub', null, me.bio))),
    h('div.tabs', null,
      h('button.chip', { onclick: editProfile }, `✏️ ${t('editProfile')}`),
      h('button.chip', { onclick: safe(async () => { await navigator.clipboard.writeText(me.username ? `@${me.username}` : me.name); toast(t('copied')); }) }, `🔗 ${t('share')}`),
      !isPro() && me.role !== 'guest' && h('button.chip', { id: 'b-buy', onclick: buyPremium }, `⭐ ${t('buy')}`)));
  const account = h('div.section.glass', null, h('h3', null, t('account')),
    toggle(t('hidePhone'), me.hidePhone, (v) => patchMe({ hidePhone: v })),
    toggle(t('hideSeen'), me.hideSeen, (v) => patchMe({ hideSeen: v })),
    isPro() && action(t('blockList'), '🚫', blockList));
  const look = h('div.section.glass', null, h('h3', null, t('themes')),
    action(t('theme'), t(theme), themeModal, 'b-theme'),
    range(t('font'), 'fs', 13, 22, 16),
    range(t('corners'), 'radius', 4, 28, 18),
    toggle(t('colored'), isPro() && S.colored, (v) => { S.colored = v; renderList(); }, !isPro()),
    line('Language', langPicker()));
  const media = h('div.section.glass', null, h('h3', null, t('media')),
    line(t('pack'), h('span.sub', null, isPro() ? t('active') : `🔒 ${t('locked')}`)),
    toggle(t('autoMedia'), pref.get('auto', true), (v) => { pref.set('auto', v); renderList(); }));
  const admin = me.role === 'owner' && h('div.section.glass.gold', null, h('h3', null, t('admin')),
    action(t('users'), '👤', adminUsers, 'a-users'), action(t('newPro'), '⭐', adminNewPro), action(t('requests'), '📨', adminRequests),
    action(t('chatsAdmin'), '✔️', adminChats, 'a-chats'), action(t('logs'), '🧾', adminLogs));
  box.replaceChildren(...[profile, account, look, media, admin, h('button.btn.danger', { id: 'b-logout', onclick: safe(async () => { await api('/auth/logout', {}); endSession(); }) }, t('logout'))].filter(Boolean));
}

/* ---------- owner panel ---------- */
const adminDo = (path, body, again) => safe(async () => { await api(`/admin/${path}`, body); toast(t('done')); if (again) await again(); });
const adminUsers = safe(async () => {
  const users = await api('/admin/users');
  modal(h('h3', null, t('users')), ...users.map((u) => h('div.section.glass', null,
    h('div', null, h('strong', null, `u${u.id} · ${u.name}`), u.verified && tick(), u.banned && ' ⛔'),
    h('div.sub', { dir: 'ltr' }, `${u.role} · ${u.phone || '-'} · TG ${u.telegramId || '-'}`),
    u.role !== 'owner' && h('div.tabs', null,
      h('button.chip', { onclick: adminDo('verify', { kind: 'user', id: u.id, on: !u.verified }, adminUsers) }, t(u.verified ? 'untick' : 'tick')),
      h('button.chip', { onclick: adminDo('ban', { id: u.id, on: !u.banned }, adminUsers) }, t(u.banned ? 'unblock' : 'block')),
      fileButton(t('bg'), 'image/*', async (f) => { const up = await uploadFile(f); await adminDo('background', { id: u.id, url: up.url })(); }),
      u.bgUrl && h('button.chip', { onclick: adminDo('background', { id: u.id }, adminUsers) }, t('nobg'))))));
});
function adminNewPro() {
  const user = input(t('user'), { dir: 'ltr' });
  const pass = input(t('pass'), { type: 'password' });
  const dur = months();
  modal(h('h3', null, t('newPro')), user, pass, dur, h('button.btn', { onclick: safe(async () => { await api('/admin/premium', { username: user.value, password: pass.value, months: Number(dur.value) }); closeModal(); toast(t('done')); }) }, t('create')));
}
const adminRequests = safe(async () => {
  const list = await api('/admin/requests');
  modal(h('h3', null, t('requests')), ...(list.length ? list.map((r) => h('div.section.glass', null, h('div', null, `${r.name} → @${r.username} · ${r.months ? `${r.months} ${t('months')}` : t('forever')}`), h('div.tabs', null,
    h('button.chip', { onclick: adminDo(`requests/${r.id}`, { approve: true }, adminRequests) }, t('approve')),
    h('button.chip', { onclick: adminDo(`requests/${r.id}`, { approve: false }, adminRequests) }, t('reject'))))) : [h('p.sub', null, t('empty'))]));
});
const adminChats = safe(async () => {
  const list = await api('/admin/chats');
  modal(h('h3', null, t('chatsAdmin')), ...(list.length ? list.map((c) => {
    const count = input(t('count'), { type: 'number', min: 1, max: 5000 });
    return h('div.section.glass', null, h('div', null, h('strong', null, `c${c.id} · ${c.title}`), c.verified && tick(), ` · ${c.members} ${t('members')}`),
      count, h('div.tabs', null,
        h('button.chip', { onclick: adminDo('verify', { kind: 'chat', id: c.id, on: !c.verified }, adminChats) }, t(c.verified ? 'untick' : 'tick')),
        h('button.chip', { onclick: safe(async () => adminDo('fake', { chatId: c.id, count: Number(count.value) }, adminChats)()) }, t('addFake')),
        h('button.chip', { onclick: adminDo('fake', { chatId: c.id, remove: true }, adminChats) }, t('removeFake'))));
  }) : [h('p.sub', null, t('empty'))]));
});
const adminLogs = safe(async () => {
  const list = await api('/admin/logs');
  modal(h('h3', null, t('logs')), ...list.map((l) => h('div.sub', null, `${new Date(l.created_at).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US')} · u${l.user_id} ${l.name || ''} · ${l.action}`)));
});

/* ---------- chat ---------- */
function newChatModal() {
  const title = input(t('title'), { maxlength: 60 });
  const type = h('select.field', null, h('option', { value: 'group' }, t('group')), h('option', { value: 'channel' }, t('channel')));
  const code = input(t('invite'), { dir: 'ltr' });
  const open = async (chat) => { closeModal(); S.chats = await api('/chats'); S.nav = 'chats'; await openChat(chat); };
  modal(...(me.role === 'guest' ? [] : [title, type, h('button.btn', { id: 'b-create', onclick: safe(async () => open(await api('/chats', { title: title.value, type: type.value }))) }, t('create'))]),
    code, h('button.btn.ghost', { id: 'b-join', onclick: safe(async () => open(await api('/join', { invite: code.value.trim().split('join=').pop() }))) }, t('join')));
}
async function openChat(chat) {
  Object.assign(S, { chat, messages: [], reply: null, stickers: false, draft: '' });
  render();
  await reloadMessages(true);
}
async function reloadMessages(scroll) {
  const id = S.chat?.id;
  if (!id) return;
  const list = await api(`/chats/${id}/messages`);
  if (S.chat?.id !== id) return;
  const older = S.messages.filter((m) => m.chatId === id && list.length && m.id < list[0].id);
  S.messages = [...older, ...list];
  renderMessages(scroll);
  loadChats();
}
function renderChat() {
  const main = document.getElementById('main');
  if (!S.chat) return main.replaceChildren(h('div.empty', null, h('h2.neon-title', null, 'Nova Chat'), h('p', null, t('pick'))));
  main.replaceChildren(h('header.bar.glass', { id: 'chat-head' }), h('div.scroll', { id: 'messages' }), h('div', { id: 'dock' }));
  renderHeader();
  renderDock();
}
function renderHeader() {
  const head = document.getElementById('chat-head');
  const c = S.chat;
  if (!head || !c) return;
  let status = '';
  if (c.peer) status = c.peer.online ? t('online') : `${t('lastSeen')} ${c.peer.lastSeen ? time(c.peer.lastSeen) : t('recently')}`;
  else if (c.type !== 'saved') status = `${c.members} ${t('members')}${c.fakeMembers ? ` (${c.fakeMembers} ${t('test')})` : ''}`;
  head.replaceChildren(
    h('button.icon.back', { id: 'b-back', 'aria-label': 'back', onclick: () => { S.chat = null; render(); } }, lang === 'fa' ? '›' : '‹'),
    avatar(c.type === 'saved' ? '🔖' : c.title, c.peer?.avatar, c.peer?.online),
    h('div.grow', null, h('div.ellipsis', null, h('strong', null, c.type === 'saved' ? t('saved') : c.title), c.peer ? badges(c.peer) : c.verified && tick()), h('div.sub.ellipsis', { id: 'status' }, status)),
    ...(c.peer ? [h('button.icon', { 'aria-label': t('call'), onclick: () => startCall(false) }, '📞'), h('button.icon', { 'aria-label': t('vcall'), onclick: () => startCall(true) }, '📹')] : []),
    c.type !== 'saved' && h('button.icon', { id: 'b-info', 'aria-label': t('info'), onclick: chatInfo }, '⋯'));
}
function chatInfo() {
  const c = S.chat;
  modal(h('h3', null, c.title, c.peer ? badges(c.peer) : c.verified && tick()),
    c.peer && h('p.sub', { dir: 'auto' }, [c.peer.username && `@${c.peer.username}`, c.peer.phone, c.peer.bio].filter(Boolean).join(' · ')),
    c.invite && h('p.sub', { dir: 'ltr', id: 'invite-code' }, c.invite),
    c.invite && h('button.btn', { onclick: safe(async () => { await navigator.clipboard.writeText(`${location.origin}/#join=${c.invite}`); toast(t('copied')); }) }, t('copyLink')),
    c.invite && h('button.btn.danger', { onclick: safe(async () => { await api(`/chats/${c.id}/leave`, {}); closeModal(); S.chat = null; S.chats = await api('/chats'); render(); }) }, t('leave')),
    c.peer && isPro() && c.peer.role !== 'owner' && h('button.btn.danger', { onclick: safe(async () => { await api(`/blocks/${c.peer.id}`, {}); closeModal(); toast(t('done')); }) }, t('block')));
}
function bubbleBody(m) {
  if (m.type === 'sticker') return sticker(m.sticker);
  if (m.type === 'text') return h('span', { class: m.colored ? 'rainbow' : '', dir: 'auto' }, richText(m.text));
  const load = () => {
    if (m.type === 'image') return h('img', { src: m.fileUrl, alt: m.fileName, loading: 'lazy' });
    if (m.type === 'video') return h('video', { src: m.fileUrl, controls: true, preload: 'metadata', onclick: (e) => e.stopPropagation() });
    if (m.type === 'voice') return h('div', { onclick: (e) => e.stopPropagation() }, h('div.wave', null, (m.wave || []).map((v) => h('i', { style: `height:${4 + v * 26}px` }))), h('audio', { src: m.fileUrl, controls: true, preload: 'none' }));
    return h('a', { href: m.fileUrl, download: m.fileName, style: 'color:var(--cyan)', onclick: (e) => e.stopPropagation() }, `📎 ${m.fileName}`);
  };
  if (pref.get('auto', true) || m.type === 'file') return load();
  return h('button.btn.ghost', { onclick: (e) => { e.stopPropagation(); e.currentTarget.replaceWith(load()); } }, `⬇ ${preview(m)}`);
}
function messageEl(m) {
  const mine = m.sender?.id === me.id;
  return h('div.msg', { class: mine ? 'mine' : '', 'data-id': m.id },
    h('div.bubble.glass', { class: m.colored ? 'violet' : '', onclick: () => messageMenu(m) },
      !mine && S.chat.type !== 'pv' && h('div.sender', null, m.sender?.name || '—', badges(m.sender)),
      m.fwdFrom && h('div.quote', null, `${t('fwdFrom')} ${m.fwdFrom}`),
      m.reply && h('div.quote', null, `${m.reply.name}: `, m.reply.type === 'text' ? m.reply.text.replace(/\][^\][]*\[?/g, '▒▒▒') : preview(m.reply)),
      bubbleBody(m),
      h('div.meta', null, `${time(m.createdAt)} ${mine ? (m.read ? '✓✓' : '✓') : ''}`)),
    m.reactions.length > 0 && h('div.reacts', null, m.reactions.map((r) => h('button', { class: r.mine ? 'mine' : '', onclick: safe(() => emit('message:react', { messageId: m.id, emoji: r.emoji })) }, `${r.emoji} ${r.count}`))));
}
function renderMessages(scroll) {
  const box = document.getElementById('messages');
  if (!box) return;
  const bottom = scroll || box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  const top = box.scrollTop;
  const older = S.messages.length >= 50 && h('button.chip', { onclick: safe(async () => {
    const list = await api(`/chats/${S.chat.id}/messages?before=${S.messages[0].id}`);
    if (list.length) { S.messages = [...list, ...S.messages]; renderMessages(); }
  }) }, '⬆');
  box.replaceChildren(...[older, ...S.messages.map(messageEl)].filter(Boolean));
  if (!S.messages.length) box.append(h('div.empty', null, t('empty')));
  box.scrollTop = bottom ? box.scrollHeight : top;
}
function messageMenu(m) {
  modal(
    h('div.tabs', null, cfg.reactions.map((e) => h('button.icon', { onclick: safe(async () => { closeModal(); await emit('message:react', { messageId: m.id, emoji: e }); }) }, e))),
    h('button.btn.ghost', { id: 'm-reply', onclick: () => { closeModal(); S.reply = m; renderDock(); } }, t('reply')),
    h('button.btn.ghost', { id: 'm-forward', onclick: () => modal(h('h3', null, t('forward')), ...S.chats.filter((c) => c.canPost).map((c) => h('button.row.glass', { onclick: safe(async () => { closeModal(); await emit('message:forward', { messageId: m.id, chatId: c.id }); toast(t('done')); }) }, c.type === 'saved' ? t('saved') : c.title))) }, t('forward')),
    m.type === 'text' && h('button.btn.ghost', { onclick: safe(async () => { await navigator.clipboard.writeText(m.text); closeModal(); toast(t('copied')); }) }, t('copy')),
    m.canDelete && h('button.btn.danger', { id: 'm-delete', onclick: safe(async () => { closeModal(); await emit('message:delete', { messageId: m.id }); }) }, t('del')));
}
async function send(data) {
  await emit('message:send', { chatId: S.chat.id, replyTo: S.reply?.id, ...data });
  if (S.reply) { S.reply = null; renderDock(); }
}
let recorder = null;
async function toggleRecord() {
  if (recorder) return recorder.stop();
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return toast(t('noMic')); }
  const chatId = S.chat.id;
  const chunks = [];
  const levels = [];
  const audio = new AudioContext();
  const analyser = audio.createAnalyser();
  audio.createMediaStreamSource(stream).connect(analyser);
  const data = new Uint8Array(analyser.fftSize);
  const sample = setInterval(() => {
    analyser.getByteTimeDomainData(data);
    levels.push(Math.min(1, Math.max(...data.map((v) => Math.abs(v - 128))) / 100));
  }, 100);
  recorder = new MediaRecorder(stream);
  recorder.ondataavailable = (e) => chunks.push(e.data);
  recorder.onstop = safe(async () => {
    clearInterval(sample);
    stream.getTracks().forEach((x) => x.stop());
    audio.close();
    const type = recorder.mimeType.split(';')[0] || 'audio/webm';
    recorder = null;
    renderDock();
    if (!levels.length) return;
    const wave = Array.from({ length: 40 }, (_, i) => levels[Math.floor((i / 40) * levels.length)]);
    const up = await uploadFile(new File(chunks, 'voice', { type }));
    await emit('message:send', { chatId, type: 'voice', fileUrl: up.url, fileName: 'voice', wave });
  });
  recorder.start();
  renderDock();
}
function renderDock() {
  const dock = document.getElementById('dock');
  const c = S.chat;
  if (!dock || !c) return;
  if (!c.canPost) return dock.replaceChildren(h('div.bar.glass.sub', null, t('channel_readonly')));
  const text = h('textarea.field', { id: 'text', placeholder: t('write'), 'aria-label': t('write'), rows: 1, maxlength: 4000, dir: 'auto', value: S.draft });
  let lastTyping = 0;
  const submit = safe(async () => {
    const value = text.value.trim();
    if (!value) return;
    text.value = S.draft = '';
    try { await send({ type: 'text', text: value, colored: S.colored && isPro() }); } catch (e) { text.value = S.draft = value; throw e; }
  });
  text.addEventListener('input', () => {
    S.draft = text.value;
    if (Date.now() - lastTyping > 1500) { lastTyping = Date.now(); emit('typing', { chatId: c.id }).catch(() => {}); }
  });
  text.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && innerWidth > 760) { e.preventDefault(); submit(); } });
  const picker = S.stickers && h('div.stickers.glass', null, [[1, '۱'], [31, '۲']].flatMap(([start, label]) => [h('h4', null, `${t('pack')} — ${lang === 'fa' ? label : start === 1 ? 1 : 2}`),
    ...Array.from({ length: 30 }, (_, i) => {
      const el = sticker(start + i);
      el.dataset.sticker = start + i;
      el.addEventListener('click', safe(async () => { await send({ type: 'sticker', sticker: start + i }); }));
      return el;
    })]));
  const attach = h('input', { type: 'file', id: 'attach', hidden: true, onchange: safe(async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const up = await uploadFile(file);
    const type = up.mime.startsWith('image/') ? 'image' : up.mime.startsWith('video/') ? 'video' : 'file';
    await send({ type, fileUrl: up.url, fileName: file.name });
    e.target.value = '';
  }) });
  dock.replaceChildren(...[
    S.reply && h('div.bar.glass', null, h('div.quote.grow.ellipsis', null, `${S.reply.sender?.name}: ${preview(S.reply).replace(/\][^\][]*\[/g, '▒▒▒')}`), h('button.icon', { onclick: () => { S.reply = null; renderDock(); } }, '✕')),
    picker,
    h('div.composer.glass', null,
      h('button.icon', { id: 'b-stickers', 'aria-label': t('pack'), onclick: () => { if (!isPro()) return toast(t('proOnly')); S.stickers = !S.stickers; renderDock(); } }, '😊'),
      attach, h('button.icon', { 'aria-label': 'attach', onclick: () => attach.click() }, '📎'),
      text,
      h('button.icon', { class: recorder ? 'recording' : '', 'aria-label': 'voice', onclick: safe(toggleRecord) }, recorder ? '⏹' : '🎤'),
      h('button.icon', { id: 'b-send', 'aria-label': 'send', onclick: submit }, '➤')),
  ].filter(Boolean));
}

/* ---------- calls (WebRTC) ---------- */
let call = null;
function hangup(notify) {
  if (!call) return;
  if (notify) emit('call:signal', { chatId: call.chatId, kind: 'end' }).catch(() => {});
  call.pc?.close();
  call.stream?.getTracks().forEach((x) => x.stop());
  call = null;
  closeModal();
}
function logCall(name, video, out) { pref.set(`calls.${me.id}`, [{ name, video, out, at: Date.now() }, ...pref.get(`calls.${me.id}`, [])].slice(0, 30)); }
function callScreen(name, remote, local) {
  $overlay.replaceChildren(h('div.modal.glass', null, h('h3', null, name), remote, local, h('button.btn.danger', { onclick: () => hangup(true) }, t('hangup'))));
}
async function setupPeer(current, name) {
  try { current.stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: current.video }); }
  catch { hangup(true); toast(t('noMic')); return false; }
  if (call !== current) { current.stream.getTracks().forEach((x) => x.stop()); return false; }
  const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
  current.pc = pc;
  current.stream.getTracks().forEach((track) => pc.addTrack(track, current.stream));
  const remote = h('video', { autoplay: true, playsinline: true });
  const local = h('video', { autoplay: true, playsinline: true, style: `width:40%;${current.video ? '' : 'display:none'}` });
  local.muted = true;
  local.srcObject = current.stream;
  pc.ontrack = (e) => { remote.srcObject = e.streams[0]; };
  pc.onicecandidate = (e) => { if (e.candidate) emit('call:signal', { chatId: current.chatId, kind: 'ice', payload: e.candidate }).catch(() => {}); };
  callScreen(name, remote, local);
  return true;
}
const addIce = async () => { while (call?.pc?.remoteDescription && call.ice.length) await call.pc.addIceCandidate(call.ice.shift()); };
async function startCall(video) {
  if (call) return;
  const current = { chatId: S.chat.id, video, ice: [] };
  call = current;
  if (!(await setupPeer(current, S.chat.title))) return;
  await current.pc.setLocalDescription(await current.pc.createOffer());
  try { await emit('call:signal', { chatId: current.chatId, kind: 'offer', video, payload: current.pc.localDescription }); logCall(S.chat.title, video, true); }
  catch (e) { hangup(false); fail(e); }
}
async function onSignal({ chatId, kind, video, payload, name }) {
  if (kind === 'offer') {
    if (call) return;
    const current = { chatId, video, ice: [] };
    call = current;
    logCall(name, video, false);
    $overlay.replaceChildren(h('div.modal.glass', null, h('h3', null, `${t('incoming')} ${name}`),
      h('button.btn', { id: 'b-answer', onclick: safe(async () => {
        if (!(await setupPeer(current, name))) return;
        await current.pc.setRemoteDescription(payload);
        await current.pc.setLocalDescription(await current.pc.createAnswer());
        await emit('call:signal', { chatId, kind: 'answer', payload: current.pc.localDescription });
        await addIce();
      }) }, t('answer')),
      h('button.btn.danger', { onclick: () => hangup(true) }, t('hangup'))));
  } else if (!call || call.chatId !== chatId) return;
  else if (kind === 'answer') { await call.pc.setRemoteDescription(payload); await addIce(); }
  else if (kind === 'ice') { call.ice.push(payload); await addIce(); }
  else if (kind === 'end') hangup(false);
}

/* ---------- start ---------- */
(async () => {
  applyPrefs();
  cfg = await api('/config');
  applyTheme();
  await boot();
})().catch(fail);
})();
