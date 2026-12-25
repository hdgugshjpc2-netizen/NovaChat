'use strict';
// End-to-end test: real server process + fake Telegram Bot API + real socket.io clients.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { io } = require('socket.io-client');

const PORT = 3911;
const BASE = `http://127.0.0.1:${PORT}`;
const OWNER_TG = 777;
const queue = [];
const sent = [];
let updateId = 1;
let tgServer;
let child;
let dir;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function fakeTelegram() {
  return http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', async () => {
      const method = req.url.split('/').pop();
      const data = body ? JSON.parse(body) : {};
      let result = true;
      if (method === 'getMe') result = { username: 'nova_test_bot' };
      else if (method === 'getUpdates') { if (!queue.length) await sleep(40); result = queue.splice(0); }
      else if (method === 'sendMessage') sent.push(data);
      res.end(JSON.stringify({ ok: true, result }));
    });
  });
}
async function bot(from, extra) {
  const start = sent.length;
  queue.push({ update_id: updateId++, message: { chat: { id: from, type: 'private' }, from: { id: from }, ...extra } });
  for (let i = 0; i < 100; i++) {
    await sleep(30);
    if (sent.length > start) { await sleep(60); return sent.slice(start).filter((m) => String(m.chat_id) === String(from)).map((m) => m.text).join('\n'); }
  }
  throw new Error('bot did not answer');
}
const codeFrom = (text) => text.match(/<code>(\d{10})<\/code>/)[1];
async function api(pathname, body, token, method) {
  const res = await fetch(`${BASE}/api${pathname}`, {
    method: method || (body ? 'POST' : 'GET'),
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}
async function ok(...args) {
  const r = await api(...args);
  assert.equal(r.status, 200, `${args[0]} -> ${JSON.stringify(r.body)}`);
  return r.body;
}
const sockets = [];
function connect(token) {
  return new Promise((resolve, reject) => {
    const s = io(BASE, { auth: { token }, transports: ['websocket'], reconnection: false });
    sockets.push(s);
    s.on('connect', () => resolve(s));
    s.on('connect_error', reject);
  });
}
const emit = (s, ev, data) => new Promise((r) => s.emit(ev, data, r));

test.before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-'));
  tgServer = fakeTelegram();
  await new Promise((r) => tgServer.listen(0, r));
  child = spawn('node', ['server.js'], {
    cwd: path.join(__dirname, '..'), stdio: ['ignore', 'inherit', 'inherit'],
    env: { ...process.env, PORT: String(PORT), DATABASE_URL: path.join(dir, 'nova.db'), TELEGRAM_BOT_TOKEN: 'T', OWNER_TELEGRAM_ID: String(OWNER_TG), TELEGRAM_API_BASE: `http://127.0.0.1:${tgServer.address().port}`, GUEST_TTL_MS: '2500', JWT_SECRET: 'test-secret' },
  });
  for (let i = 0; i < 100; i++) { try { await fetch(`${BASE}/healthz`); return; } catch { await sleep(50); } }
});
test.after(() => { sockets.forEach((s) => s.close()); child.kill(); tgServer.close(); fs.rmSync(dir, { recursive: true, force: true }); });

let owner;
let ali;
let sara;
let pro;

test('owner setup needs the owner bot code and then locks', async () => {
  assert.equal((await ok('/config')).ownerSetup, true);
  assert.equal((await api('/auth/owner-setup', { phone: '+2480975', code: '1111111111' })).status, 401);
  const code = codeFrom(await bot(OWNER_TG, { text: '/start' }));
  owner = (await ok('/auth/owner-setup', { phone: '+2480975', code })).token;
  assert.equal((await ok('/config')).ownerSetup, false);
  assert.equal((await api('/auth/owner-setup', { phone: '+2480975', code })).status, 403);
  // owner can still come back through the normal form, only with the owner's code
  const again = codeFrom(await bot(OWNER_TG, { text: '/start' }));
  await ok('/auth/login', { phone: '+2480975', code: again });
});

async function userLogin(tg, phone, name) {
  await bot(tg, { text: '/start' });
  const text = await bot(tg, { contact: { user_id: tg, phone_number: `98${phone.slice(1)}` } });
  assert.match(text, /هیچ‌کس/);
  const code = codeFrom(text);
  const token = (await ok('/auth/login', { phone, code, name })).token;
  assert.equal((await api('/auth/login', { phone, code })).status, 401, 'code is single use');
  return token;
}

test('normal login, foreign contact rejected', async () => {
  const text = await bot(55, { contact: { user_id: 999, phone_number: '989120000000' } });
  assert.doesNotMatch(text, /<code>/);
  ali = await userLogin(101, '09121111111', 'Ali');
  sara = await userLogin(102, '09122222222', 'Sara');
  assert.equal((await api('/admin/users', null, ali)).status, 403);
});

test('premium: request, approve from bot, username login', async () => {
  await ok('/premium-request', { username: 'sara_pro', password: 'secret123', months: 1 }, sara);
  await sleep(150);
  const req = (await ok('/admin/requests', null, owner))[0];
  queue.push({ update_id: updateId++, callback_query: { id: 'x', from: { id: OWNER_TG }, data: `ok:${req.id}` } });
  await sleep(300);
  pro = (await ok('/auth/premium', { username: 'SARA_PRO', password: 'secret123' })).token;
  assert.equal((await ok('/me', null, pro)).user.role, 'premium');
  assert.match(await bot(OWNER_TG, { text: '/newpro vip vippass1 0' }), /✅/);
  await ok('/auth/premium', { username: 'vip', password: 'vippass1' });
  assert.equal((await api('/auth/premium', { username: 'vip', password: 'nope' })).status, 401);
});

test('chat rules: owner privacy, pro features, delete rules, block', async () => {
  const ids = {};
  for (const [k, t] of Object.entries({ owner, ali, sara })) ids[k] = (await ok('/me', null, t)).user.id;
  const so = await connect(owner);
  const sa = await connect(ali);
  const sp = await connect(pro);
  assert.equal((await api('/chats/pv', { userId: ids.owner }, ali)).status, 403);
  const withOwner = await ok('/chats/pv', { userId: ids.ali }, owner);
  assert.equal((await emit(sa, 'message:send', { chatId: withOwner.id, type: 'text', text: 'hi' })).error, 'owner_private');
  assert.equal((await emit(so, 'message:send', { chatId: withOwner.id, type: 'text', text: 'سلام' })).ok, true);
  assert.equal((await emit(sa, 'message:send', { chatId: withOwner.id, type: 'text', text: 'hi' })).ok, true);

  const pv = await ok('/chats/pv', { userId: ids.sara }, ali);
  assert.equal((await emit(sa, 'message:send', { chatId: pv.id, type: 'sticker', sticker: 3 })).error, 'pro_only');
  assert.equal((await emit(sa, 'message:send', { chatId: pv.id, type: 'text', text: 'x', colored: true })).error, 'pro_only');
  const got = new Promise((r) => sa.once('message:new', r));
  const s1 = await emit(sp, 'message:send', { chatId: pv.id, type: 'sticker', sticker: 60 });
  assert.equal((await got).sticker, 60);
  const a1 = await emit(sa, 'message:send', { chatId: pv.id, type: 'text', text: 'from ali' });
  assert.equal((await emit(sa, 'message:delete', { messageId: s1.id })).error, 'not_allowed');
  assert.equal((await emit(sa, 'message:react', { messageId: s1.id, emoji: '🔥' })).ok, true);
  assert.equal((await ok(`/chats/${pv.id}/messages`, null, ali))[0].reactions[0].count, 1);
  assert.equal((await emit(sp, 'message:delete', { messageId: a1.id })).ok, true);
  const own = await emit(sa, 'message:send', { chatId: pv.id, type: 'text', text: 'mine', replyTo: s1.id });
  assert.equal((await emit(sa, 'message:forward', { messageId: s1.id, chatId: pv.id })).error, 'pro_only');
  assert.equal((await emit(sa, 'message:delete', { messageId: own.id })).ok, true);

  assert.equal((await api(`/blocks/${ids.sara}`, {}, ali)).status, 403);
  await ok(`/blocks/${ids.ali}`, {}, pro);
  assert.equal((await emit(sa, 'message:send', { chatId: pv.id, type: 'text', text: 'x' })).error, 'blocked');
  await ok(`/blocks/${ids.ali}`, null, pro, 'DELETE');

  // outsiders can't read or write other people's chats
  const vip = (await ok('/auth/premium', { username: 'vip', password: 'vippass1' })).token;
  assert.equal((await api(`/chats/${pv.id}/messages`, null, vip)).status, 404);
  assert.equal((await emit(await connect(vip), 'message:send', { chatId: pv.id, type: 'text', text: 'x' })).error, 'not_found');
});

test('uploads, channels, invite, tick, test users', async () => {
  const form = new FormData();
  form.append('file', new Blob(['<script>1</script>'], { type: 'text/html' }), 'x.html');
  const up = await (await fetch(`${BASE}/api/upload`, { method: 'POST', headers: { Authorization: `Bearer ${ali}` }, body: form })).json();
  assert.match(up.url, /\.bin$/);
  assert.match((await fetch(BASE + up.url)).headers.get('content-disposition'), /attachment/);

  const ch = await ok('/chats', { type: 'channel', title: 'Nova' }, owner);
  await ok('/join', { invite: ch.invite }, ali);
  const sa = await connect(ali);
  assert.equal((await emit(sa, 'message:send', { chatId: ch.id, type: 'text', text: 'x' })).error, 'channel_readonly');
  assert.match(await bot(OWNER_TG, { text: `/fake ${ch.id} 25` }), /✅/);
  await bot(OWNER_TG, { text: `/tick c${ch.id}` });
  const view = (await ok('/chats', null, ali)).find((c) => c.id === ch.id);
  assert.equal(view.members, 27);
  assert.equal(view.fakeMembers, 25);
  assert.equal(view.verified, true);
  assert.match(await bot(OWNER_TG, { text: '/users' }), /09121111111/);
  assert.match(await bot(OWNER_TG, { text: '/logs' }), /login/);
  assert.equal((await bot(101, { text: '/users' })).includes('09122222222'), false);
});

test('guest expires and ban kicks', async () => {
  const guest = (await ok('/auth/guest', {})).token;
  const sg = await connect(guest);
  const expired = new Promise((r) => sg.once('session:expired', r));
  await expired;
  assert.equal((await api('/me', null, guest)).status, 401);

  const sa = await connect(ali);
  const id = (await ok('/me', null, ali)).user.id;
  const kicked = new Promise((r) => sa.once('session:expired', r));
  await ok('/admin/ban', { id, on: true }, owner);
  assert.equal((await kicked).reason, 'banned');
  assert.equal((await api('/me', null, ali)).status, 401);
});

test('static files', async () => {
  for (const p of ['/', '/app.js', '/styles.css', '/font.woff2', '/socket.io/socket.io.js']) assert.equal((await fetch(BASE + p)).status, 200, p);
  for (const p of ['/server.js', '/data/nova.db', '/..%2fserver.js']) assert.notEqual((await fetch(BASE + p)).status, 200, p);
});
