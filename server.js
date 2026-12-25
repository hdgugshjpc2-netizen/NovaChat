'use strict';
const path = require('path');
const fs = require('fs');
const http = require('http');
const crypto = require('crypto');
const express = require('express');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { Server } = require('socket.io');
const config = require('./config');
const store = require('./database');
const bot = require('./bot');

const { q, AppError, getUser, roleOf, isPro } = store;
const SECRET = store.jwtSecret();
const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 1e5 });
const online = new Map();

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss:",
  });
  next();
});
app.use(express.json({ limit: '32kb' }));

/* ---------- helpers ---------- */
const hits = new Map();
function limit(key, max, windowMs) {
  const t = Date.now();
  const list = (hits.get(key) || []).filter((x) => t - x < windowMs);
  if (list.length >= max) throw new AppError('too_many_requests', 429);
  list.push(t);
  hits.set(key, list);
}
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function startSession(user, ip, ttl) {
  if (user.banned) throw new AppError('banned', 403);
  const sid = crypto.randomUUID();
  const expires = Date.now() + ttl;
  q('INSERT INTO sessions VALUES(?,?,?)').run(sid, user.id, expires);
  store.log(user.id, 'login', ip);
  return { token: jwt.sign({ sid, exp: Math.floor(expires / 1000) + 1 }, SECRET), expiresAt: expires };
}
function authenticate(token) {
  let payload;
  try { payload = jwt.verify(String(token || ''), SECRET, { algorithms: ['HS256'] }); } catch { throw new AppError('unauthorized', 401); }
  const s = q('SELECT * FROM sessions WHERE id=? AND expires_at>?').get(payload.sid, Date.now());
  const user = s && getUser(s.user_id);
  if (!user || user.banned) throw new AppError('unauthorized', 401);
  return { user, session: s };
}
const auth = (req, res, next) => {
  try {
    Object.assign(req, authenticate((req.headers.authorization || '').replace(/^Bearer /, '')));
    next();
  } catch (e) { next(e); }
};
const ownerOnly = (req, res, next) => (req.user.role === 'owner' ? next() : next(new AppError('not_allowed', 403)));
const proOnly = (user) => { if (!isPro(user)) throw new AppError('pro_only', 403); };

/* ---------- serialization ---------- */
function publicUser(u, viewer) {
  const full = viewer && (viewer.role === 'owner' || viewer.id === u.id);
  const role = roleOf(u);
  return {
    id: u.id, name: u.name, username: u.username, role, bio: u.bio, avatar: u.avatar,
    verified: role === 'owner' || !!u.verified,
    phone: full || !u.hide_phone ? u.phone : null,
    online: online.has(u.id) && (full || !u.hide_seen),
    lastSeen: full || !u.hide_seen ? u.last_seen : null,
  };
}
const selfUser = (u) => ({
  ...publicUser(u, u), bgUrl: u.bg_url, hidePhone: !!u.hide_phone, hideSeen: !!u.hide_seen, premiumUntil: u.premium_until,
});

const isMember = (chatId, userId) => !!q('SELECT 1 FROM members WHERE chat_id=? AND user_id=?').get(chatId, userId);
function memberChat(chatId, userId) {
  const chat = q('SELECT * FROM chats WHERE id=?').get(Number(chatId) || 0);
  if (!chat || !isMember(chat.id, userId)) throw new AppError('not_found', 404);
  return chat;
}
const peerOf = (chat, userId) => q('SELECT u.* FROM members m JOIN users u ON u.id=m.user_id WHERE m.chat_id=? AND u.id<>?').get(chat.id, userId);
const blockedEither = (a, b) => !!q('SELECT 1 FROM blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)').get(a, b, b, a);
const ownerSpoke = (chatId) => !!q("SELECT 1 FROM messages m JOIN users u ON u.id=m.sender_id WHERE m.chat_id=? AND u.role='owner'").get(chatId);

function assertCanPost(chat, user) {
  if (chat.type === 'channel' && chat.creator_id !== user.id && user.role !== 'owner') throw new AppError('channel_readonly', 403);
  if (chat.type === 'pv') {
    const peer = peerOf(chat, user.id);
    if (!peer) throw new AppError('not_found', 404);
    if (blockedEither(user.id, peer.id)) throw new AppError('blocked', 403);
    if (peer.role === 'owner' && !isPro(user) && !ownerSpoke(chat.id)) throw new AppError('owner_private', 403);
  }
}
function canDelete(m, chat, user) {
  if (m.sender_id === user.id || user.role === 'owner') return true;
  if (chat.type === 'saved') return false;
  const sender = getUser(m.sender_id);
  if (sender && sender.role === 'owner') return false;
  if (chat.type === 'pv') return isPro(user) && !!sender && !isPro(sender);
  return chat.creator_id === user.id && isPro(user);
}

function messageView(m, viewer) {
  const sender = getUser(m.sender_id);
  const reply = m.reply_to && q('SELECT m.id,m.type,m.text,u.name FROM messages m JOIN users u ON u.id=m.sender_id WHERE m.id=?').get(m.reply_to);
  const reactions = q('SELECT emoji, COUNT(*) AS count, SUM(user_id=?) AS mine FROM reactions WHERE message_id=? GROUP BY emoji').all(viewer.id, m.id);
  const read = !!q('SELECT 1 FROM members WHERE chat_id=? AND user_id<>? AND last_read>=?').get(m.chat_id, m.sender_id, m.id);
  return {
    id: m.id, chatId: m.chat_id, type: m.type, text: m.text, fileUrl: m.file_url, fileName: m.file_name,
    wave: m.wave ? JSON.parse(m.wave) : null, sticker: m.sticker, colored: !!m.colored, fwdFrom: m.fwd_from,
    createdAt: m.created_at, read,
    sender: sender ? publicUser(sender, viewer) : null,
    reply: reply ? { id: reply.id, type: reply.type, text: reply.text.slice(0, 80), name: reply.name } : null,
    reactions: reactions.map((r) => ({ emoji: r.emoji, count: r.count, mine: !!r.mine })),
    canDelete: canDelete(m, q('SELECT * FROM chats WHERE id=?').get(m.chat_id), viewer),
  };
}
function chatView(chat, viewer) {
  const peer = chat.type === 'pv' ? peerOf(chat, viewer.id) : null;
  const last = q('SELECT m.*,u.name FROM messages m LEFT JOIN users u ON u.id=m.sender_id WHERE m.chat_id=? ORDER BY m.id DESC LIMIT 1').get(chat.id);
  const me = q('SELECT last_read FROM members WHERE chat_id=? AND user_id=?').get(chat.id, viewer.id);
  const counts = q('SELECT COUNT(*) AS total, COALESCE(SUM(u.is_fake),0) AS fake FROM members m JOIN users u ON u.id=m.user_id WHERE m.chat_id=?').get(chat.id);
  return {
    id: chat.id, type: chat.type,
    title: peer ? peer.name : chat.title,
    peer: peer ? publicUser(peer, viewer) : null,
    verified: !!chat.verified,
    members: counts.total, fakeMembers: counts.fake,
    invite: ['group', 'channel'].includes(chat.type) ? chat.invite : null,
    creatorId: chat.creator_id,
    canPost: chat.type !== 'channel' || chat.creator_id === viewer.id || viewer.role === 'owner',
    unread: q('SELECT COUNT(*) AS n FROM messages WHERE chat_id=? AND id>? AND sender_id<>?').get(chat.id, me.last_read, viewer.id).n,
    last: last ? { type: last.type, text: last.text.replace(/\][\s\S]*?\[/g, '▒▒▒').slice(0, 80), name: last.name, createdAt: last.created_at } : null,
    updatedAt: last ? last.created_at : chat.created_at,
  };
}

const realMembers = (chatId) => q('SELECT u.id FROM members m JOIN users u ON u.id=m.user_id WHERE m.chat_id=? AND u.is_fake=0').all(chatId).map((r) => r.id);
function broadcast(chatId, event, build) {
  for (const id of realMembers(chatId)) {
    if (!online.has(id)) continue;
    const viewer = getUser(id);
    io.to(`u:${id}`).emit(event, build(viewer));
  }
}
const broadcastMessage = (m, event = 'message:new') => broadcast(m.chat_id, event, (v) => messageView(m, v));
const getMessage = (id) => q('SELECT * FROM messages WHERE id=?').get(Number(id) || 0);

function insertMessage(fields) {
  const keys = Object.keys(fields);
  const info = q(`INSERT INTO messages(${keys.join(',')},created_at) VALUES(${keys.map(() => '?').join(',')},?)`).run(...Object.values(fields), Date.now());
  const m = getMessage(info.lastInsertRowid);
  q('UPDATE members SET last_read=? WHERE chat_id=? AND user_id=?').run(m.id, m.chat_id, m.sender_id);
  broadcastMessage(m);
  return m;
}

function sendMessage(user, data) {
  limit(`msg:${user.id}`, 30, 10000);
  const chat = memberChat(data.chatId, user.id);
  assertCanPost(chat, user);
  const type = ['text', 'image', 'video', 'voice', 'file', 'sticker'].includes(data.type) ? data.type : 'text';
  const fields = { chat_id: chat.id, sender_id: user.id, type, text: str(data.text, 4000) };
  if (type === 'text' && !fields.text) throw new AppError('empty');
  if (type === 'sticker') {
    proOnly(user);
    const n = Number(data.sticker);
    if (!Number.isInteger(n) || n < 1 || n > 60) throw new AppError('bad_sticker');
    fields.sticker = n;
    fields.text = '';
  }
  if (['image', 'video', 'voice', 'file'].includes(type)) {
    const up = q('SELECT * FROM uploads WHERE url=? AND user_id=?').get(String(data.fileUrl || ''), user.id);
    if (!up) throw new AppError('bad_file');
    const family = { image: /^image\//, video: /^video\//, voice: /^(audio|video)\//, file: /./ }[type];
    if (!family.test(up.mime)) throw new AppError('bad_file');
    fields.file_url = up.url;
    fields.file_name = str(data.fileName, 120) || 'file';
    if (type === 'voice' && Array.isArray(data.wave)) {
      fields.wave = JSON.stringify(data.wave.slice(0, 40).map((x) => Math.max(0, Math.min(1, Number(x) || 0))));
    }
  }
  if (data.colored && type === 'text') {
    proOnly(user);
    fields.colored = 1;
  }
  if (data.replyTo) {
    const r = getMessage(data.replyTo);
    if (r && r.chat_id === chat.id) fields.reply_to = r.id;
  }
  return insertMessage(fields);
}

/* ---------- auth routes ---------- */
const ownerExists = () => !!q("SELECT 1 FROM users WHERE role='owner'").get();

app.get('/healthz', (req, res) => res.json({ ok: true }));
app.get('/api/config', (req, res) => res.json({
  ownerSetup: !ownerExists(), textStickers: config.TEXT_STICKERS, shapeStickers: config.SHAPE_STICKERS,
  reactions: config.REACTIONS, botName: bot.username(),
}));

app.post('/api/auth/owner-setup', (req, res) => {
  limit(`code:${req.ip}`, 10, 600000);
  if (ownerExists()) throw new AppError('setup_closed', 403);
  const phone = store.normalizePhone(req.body.phone);
  if (phone !== config.OWNER_PHONE) throw new AppError('bad_phone');
  const row = store.consumeCode(str(req.body.code, 10), phone);
  if (!row || row.telegram_id !== config.OWNER_TELEGRAM_ID) throw new AppError('bad_code', 401);
  const user = store.createUser({ phone, name: 'Owner', role: 'owner', verified: 1, telegram_id: row.telegram_id });
  res.json(startSession(user, req.ip, 30 * 864e5));
});

app.post('/api/auth/login', (req, res) => {
  limit(`code:${req.ip}`, 10, 600000);
  const phone = store.normalizePhone(req.body.phone);
  if (phone !== config.OWNER_PHONE && !/^0\d{10}$/.test(phone)) throw new AppError('bad_phone');
  const row = store.consumeCode(str(req.body.code, 10), phone);
  if (!row) throw new AppError('bad_code', 401);
  let user = q('SELECT * FROM users WHERE phone=?').get(phone);
  if (phone === config.OWNER_PHONE && (!user || row.telegram_id !== config.OWNER_TELEGRAM_ID)) throw new AppError('bad_code', 401);
  if (!user) user = store.createUser({ phone, name: str(req.body.name, 40) || `کاربر ${phone.slice(-4)}`, telegram_id: row.telegram_id });
  else q('UPDATE users SET telegram_id=? WHERE id=?').run(row.telegram_id, user.id);
  res.json(startSession(getUser(user.id), req.ip, 30 * 864e5));
});

app.post('/api/auth/guest', (req, res) => {
  limit(`guest:${req.ip}`, 5, 3600000);
  const user = store.createUser({ name: `مهمان ${crypto.randomInt(1000, 9999)}`, role: 'guest' });
  res.json(startSession(user, req.ip, config.GUEST_TTL_MS));
});

app.post('/api/auth/premium', (req, res) => {
  limit(`pro:${req.ip}`, 10, 600000);
  const user = q('SELECT * FROM users WHERE username=?').get(str(req.body.username, 24));
  if (!user || !store.checkPassword(String(req.body.password || '').slice(0, 100), user.pass_hash)) throw new AppError('bad_credentials', 401);
  if (user.role !== 'owner' && roleOf(user) !== 'premium') throw new AppError('premium_expired', 403);
  res.json(startSession(user, req.ip, 30 * 864e5));
});

app.post('/api/auth/logout', auth, (req, res) => {
  q('DELETE FROM sessions WHERE id=?').run(req.session.id);
  store.log(req.user.id, 'logout', req.ip);
  io.in(`s:${req.session.id}`).disconnectSockets(true);
  res.json({ ok: true });
});

/* ---------- profile ---------- */
app.get('/api/me', auth, (req, res) => res.json({ user: selfUser(req.user), expiresAt: req.session.expires_at }));

const ownUpload = (url, userId) => {
  const up = q('SELECT * FROM uploads WHERE url=? AND user_id=?').get(String(url || ''), userId);
  if (!up || !up.mime.startsWith('image/')) throw new AppError('bad_file');
  return up.url;
};
app.patch('/api/me', auth, (req, res) => {
  const b = req.body;
  const set = {};
  if (b.name !== undefined) set.name = str(b.name, 40) || req.user.name;
  if (b.bio !== undefined) set.bio = str(b.bio, 140);
  if (b.hidePhone !== undefined) set.hide_phone = b.hidePhone ? 1 : 0;
  if (b.hideSeen !== undefined) set.hide_seen = b.hideSeen ? 1 : 0;
  if (b.avatar !== undefined) set.avatar = ownUpload(b.avatar, req.user.id);
  if (b.username !== undefined && b.username !== (req.user.username || '')) {
    if (!/^[A-Za-z0-9_]{3,24}$/.test(b.username)) throw new AppError('bad_username');
    if (q('SELECT 1 FROM users WHERE username=? AND id<>?').get(b.username, req.user.id)) throw new AppError('username_taken');
    set.username = b.username;
  }
  if (b.password) {
    if (!isPro(req.user)) throw new AppError('pro_only', 403);
    if (String(b.password).length < 6) throw new AppError('bad_password');
    set.pass_hash = store.hashPassword(String(b.password).slice(0, 100));
  }
  const keys = Object.keys(set);
  if (keys.length) q(`UPDATE users SET ${keys.map((k) => `${k}=?`).join(',')} WHERE id=?`).run(...Object.values(set), req.user.id);
  res.json({ user: selfUser(getUser(req.user.id)) });
});

app.post('/api/premium-request', auth, (req, res) => {
  if (req.user.role === 'guest' || req.user.role === 'owner') throw new AppError('not_allowed', 403);
  limit(`preq:${req.user.id}`, 3, 3600000);
  store.requestPremium(req.user, str(req.body.username, 24), String(req.body.password || ''), Number(req.body.months));
  res.json({ ok: true });
});

/* ---------- users, contacts, blocks ---------- */
app.get('/api/users', auth, (req, res) => {
  const term = str(req.query.q, 40).replace(/^@/, '');
  let rows;
  if (term) {
    limit(`search:${req.user.id}`, 60, 60000);
    const like = `%${term.replace(/[\\%_]/g, '\\$&')}%`;
    const byPhone = req.user.role === 'owner' ? like : store.normalizePhone(term);
    rows = q(`SELECT * FROM users WHERE is_fake=0 AND banned=0 AND id<>? AND role<>'guest' AND (name LIKE ? ESCAPE '\\' OR username LIKE ? ESCAPE '\\'
      OR ${req.user.role === 'owner' ? "phone LIKE ? ESCAPE '\\'" : '(phone=? AND hide_phone=0)'}) LIMIT 30`).all(req.user.id, like, like, byPhone);
  } else {
    rows = q(`SELECT DISTINCT u.* FROM members a JOIN chats c ON c.id=a.chat_id AND c.type='pv' JOIN members b ON b.chat_id=c.id
      JOIN users u ON u.id=b.user_id WHERE a.user_id=? AND u.id<>?`).all(req.user.id, req.user.id);
  }
  res.json(rows.map((u) => publicUser(u, req.user)));
});
app.get('/api/blocks', auth, (req, res) => {
  res.json(q('SELECT u.* FROM blocks b JOIN users u ON u.id=b.blocked_id WHERE b.blocker_id=?').all(req.user.id).map((u) => publicUser(u, req.user)));
});
app.post('/api/blocks/:id', auth, (req, res) => {
  proOnly(req.user);
  const target = getUser(Number(req.params.id));
  if (!target || target.id === req.user.id || target.role === 'owner') throw new AppError('not_allowed', 403);
  q('INSERT OR IGNORE INTO blocks VALUES(?,?)').run(req.user.id, target.id);
  res.json({ ok: true });
});
app.delete('/api/blocks/:id', auth, (req, res) => {
  q('DELETE FROM blocks WHERE blocker_id=? AND blocked_id=?').run(req.user.id, Number(req.params.id));
  res.json({ ok: true });
});

/* ---------- chats ---------- */
app.get('/api/chats', auth, (req, res) => {
  const chats = q('SELECT c.* FROM chats c JOIN members m ON m.chat_id=c.id WHERE m.user_id=?').all(req.user.id);
  res.json(chats.map((c) => chatView(c, req.user)).sort((a, b) => b.updatedAt - a.updatedAt));
});
function joined(chatId, userId) {
  io.to(`u:${userId}`).emit('chats:refresh', { chatId });
}
app.post('/api/chats/pv', auth, (req, res) => {
  const peer = getUser(Number(req.body.userId));
  if (!peer || peer.is_fake || peer.banned || peer.id === req.user.id) throw new AppError('not_found', 404);
  const key = `pv:${[req.user.id, peer.id].sort((a, b) => a - b).join(':')}`;
  let chat = q('SELECT * FROM chats WHERE pv_key=?').get(key);
  if (!chat) {
    if (blockedEither(req.user.id, peer.id)) throw new AppError('blocked', 403);
    if (peer.role === 'owner' && !isPro(req.user)) throw new AppError('owner_private', 403);
    q("INSERT INTO chats(type,pv_key,creator_id,created_at) VALUES('pv',?,?,?)").run(key, req.user.id, Date.now());
    chat = q('SELECT * FROM chats WHERE pv_key=?').get(key);
    for (const id of [req.user.id, peer.id]) q('INSERT INTO members(chat_id,user_id) VALUES(?,?)').run(chat.id, id);
    joined(chat.id, peer.id);
  }
  res.json(chatView(chat, req.user));
});
app.post('/api/chats', auth, (req, res) => {
  if (req.user.role === 'guest') throw new AppError('not_allowed', 403);
  limit(`newchat:${req.user.id}`, 10, 3600000);
  const type = req.body.type === 'channel' ? 'channel' : 'group';
  const title = str(req.body.title, 60);
  if (!title) throw new AppError('empty');
  const invite = crypto.randomBytes(9).toString('base64url');
  const id = q('INSERT INTO chats(type,title,creator_id,invite,created_at) VALUES(?,?,?,?,?)').run(type, title, req.user.id, invite, Date.now()).lastInsertRowid;
  q('INSERT INTO members(chat_id,user_id) VALUES(?,?)').run(id, req.user.id);
  res.json(chatView(q('SELECT * FROM chats WHERE id=?').get(id), req.user));
});
app.post('/api/join', auth, (req, res) => {
  limit(`join:${req.user.id}`, 20, 600000);
  const chat = q('SELECT * FROM chats WHERE invite=?').get(str(req.body.invite, 40));
  if (!chat) throw new AppError('not_found', 404);
  q('INSERT OR IGNORE INTO members(chat_id,user_id) VALUES(?,?)').run(chat.id, req.user.id);
  res.json(chatView(chat, req.user));
});
app.post('/api/chats/:id/leave', auth, (req, res) => {
  const chat = memberChat(req.params.id, req.user.id);
  if (!['group', 'channel'].includes(chat.type)) throw new AppError('not_allowed', 403);
  q('DELETE FROM members WHERE chat_id=? AND user_id=?').run(chat.id, req.user.id);
  res.json({ ok: true });
});
app.get('/api/chats/:id/messages', auth, (req, res) => {
  const chat = memberChat(req.params.id, req.user.id);
  const before = Number(req.query.before) || Number.MAX_SAFE_INTEGER;
  const rows = q('SELECT * FROM messages WHERE chat_id=? AND id<? ORDER BY id DESC LIMIT 50').all(chat.id, before).reverse();
  if (rows.length && !req.query.before) {
    const top = rows[rows.length - 1].id;
    const changed = q('UPDATE members SET last_read=? WHERE chat_id=? AND user_id=? AND last_read<?').run(top, chat.id, req.user.id, top).changes;
    if (changed) broadcast(chat.id, 'chat:read', () => ({ chatId: chat.id, userId: req.user.id, lastRead: top }));
  }
  res.json(rows.map((m) => messageView(m, req.user)));
});

/* ---------- uploads ---------- */
const MIME_EXT = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/gif': '.gif', 'image/webp': '.webp',
  'video/mp4': '.mp4', 'video/webm': '.webm', 'video/quicktime': '.mov',
  'audio/webm': '.weba', 'audio/ogg': '.ogg', 'audio/mp4': '.m4a', 'audio/mpeg': '.mp3', 'audio/wav': '.wav',
};
const upload = multer({
  storage: multer.diskStorage({
    destination: config.UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, crypto.randomBytes(18).toString('hex') + (MIME_EXT[file.mimetype.split(';')[0]] || '.bin')),
  }),
  limits: { fileSize: config.MAX_UPLOAD, files: 1 },
});
app.post('/api/upload', auth, (req, res, next) => {
  limit(`up:${req.user.id}`, req.user.role === 'guest' ? 10 : 60, 600000);
  next();
}, upload.single('file'), (req, res) => {
  if (!req.file) throw new AppError('bad_file');
  const raw = req.file.mimetype.split(';')[0];
  const mime = MIME_EXT[raw] ? raw : 'application/octet-stream';
  const url = `/uploads/${req.file.filename}`;
  q('INSERT INTO uploads VALUES(?,?,?)').run(url, req.user.id, mime);
  res.json({ url, mime });
});
app.use('/uploads', express.static(config.UPLOAD_DIR, {
  setHeaders: (res, file) => { if (file.endsWith('.bin')) res.set('Content-Disposition', 'attachment'); },
}));

/* ---------- owner panel ---------- */
const admin = express.Router();
admin.use(auth, ownerOnly);
admin.get('/users', (req, res) => res.json(store.listUsers(500).map((u) => ({
  id: u.id, name: u.name, username: u.username, phone: u.phone, telegramId: u.telegram_id, role: roleOf(u),
  verified: !!u.verified, banned: !!u.banned, bgUrl: u.bg_url,
}))));
admin.get('/logs', (req, res) => res.json(store.listLogs(100)));
admin.get('/requests', (req, res) => res.json(store.pendingRequests()));
admin.get('/chats', (req, res) => res.json(store.listPublicChats()));
admin.post('/requests/:id', (req, res) => { store.decideRequest(Number(req.params.id), !!req.body.approve); res.json({ ok: true }); });
admin.post('/premium', (req, res) => {
  const u = store.createPremium(str(req.body.username, 24), String(req.body.password || ''), Number(req.body.months));
  res.json({ id: u.id });
});
admin.post('/verify', (req, res) => { store.setVerified(req.body.kind, Number(req.body.id), !!req.body.on); res.json({ ok: true }); });
admin.post('/ban', (req, res) => { store.setBanned(Number(req.body.id), !!req.body.on); res.json({ ok: true }); });
admin.post('/background', (req, res) => {
  store.setBackground(Number(req.body.id), req.body.url ? ownUpload(req.body.url, req.user.id) : null);
  res.json({ ok: true });
});
admin.post('/fake', (req, res) => {
  const chatId = Number(req.body.chatId);
  if (req.body.remove) return res.json({ removed: store.removeFakeUsers(chatId) });
  store.addFakeUsers(chatId, Number(req.body.count));
  res.json({ ok: true });
});
app.use('/api/admin', admin);

app.get('/font.woff2', (req, res) => res.sendFile(require.resolve('vazirmatn/fonts/webfonts/Vazirmatn[wght].woff2')));
app.use(express.static(path.join(__dirname, 'public')));
app.use((req, res) => res.status(404).json({ error: 'not_found' }));
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err instanceof AppError) return res.status(err.status).json({ error: err.code });
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'file_too_big' });
  if (err.status && err.status < 500) return res.status(err.status).json({ error: 'bad_request' });
  console.error(err);
  res.status(500).json({ error: 'server_error' });
});

/* ---------- realtime ---------- */
io.use((socket, next) => {
  try {
    const { user, session } = authenticate(socket.handshake.auth?.token);
    socket.data = { userId: user.id, token: socket.handshake.auth.token, sessionId: session.id, expires: session.expires_at };
    next();
  } catch (e) { next(new Error('unauthorized')); }
});
io.on('connection', (socket) => {
  const { userId, sessionId, expires, token } = socket.data;
  socket.join([`u:${userId}`, `s:${sessionId}`]);
  online.set(userId, (online.get(userId) || 0) + 1);
  // guest sessions are cut off exactly when they expire
  const expiry = setTimeout(() => {
    socket.emit('session:expired');
    socket.disconnect(true);
  }, Math.min(expires - Date.now(), 2147483647));

  const on = (event, handler) => socket.on(event, (data, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    try {
      const { user } = authenticate(token);
      reply({ ok: true, ...handler(user, data || {}) });
    } catch (e) {
      if (!(e instanceof AppError)) console.error(e);
      reply({ ok: false, error: e instanceof AppError ? e.code : 'server_error' });
    }
  });

  on('message:send', (user, data) => ({ id: sendMessage(user, data).id }));
  on('message:forward', (user, data) => {
    const src = getMessage(data.messageId);
    if (!src) throw new AppError('not_found', 404);
    memberChat(src.chat_id, user.id);
    const chat = memberChat(data.chatId, user.id);
    assertCanPost(chat, user);
    if (src.type === 'sticker' || src.colored) proOnly(user);
    limit(`msg:${user.id}`, 30, 10000);
    const from = src.fwd_from || getUser(src.sender_id)?.name || '';
    return { id: insertMessage({
      chat_id: chat.id, sender_id: user.id, type: src.type, text: src.text, file_url: src.file_url,
      file_name: src.file_name, wave: src.wave, sticker: src.sticker, colored: src.colored, fwd_from: from,
    }).id };
  });
  on('message:delete', (user, data) => {
    const m = getMessage(data.messageId);
    if (!m) throw new AppError('not_found', 404);
    const chat = memberChat(m.chat_id, user.id);
    if (!canDelete(m, chat, user)) throw new AppError('not_allowed', 403);
    q('DELETE FROM messages WHERE id=?').run(m.id);
    broadcast(chat.id, 'message:deleted', () => ({ chatId: chat.id, id: m.id }));
    return {};
  });
  on('message:react', (user, data) => {
    const m = getMessage(data.messageId);
    if (!m) throw new AppError('not_found', 404);
    const chat = memberChat(m.chat_id, user.id);
    if (chat.type === 'pv' && blockedEither(user.id, peerOf(chat, user.id)?.id)) throw new AppError('blocked', 403);
    if (!config.REACTIONS.includes(data.emoji)) throw new AppError('bad_reaction');
    limit(`react:${user.id}`, 40, 10000);
    const old = q('SELECT emoji FROM reactions WHERE message_id=? AND user_id=?').get(m.id, user.id);
    if (old?.emoji === data.emoji) q('DELETE FROM reactions WHERE message_id=? AND user_id=?').run(m.id, user.id);
    else q('INSERT OR REPLACE INTO reactions VALUES(?,?,?)').run(m.id, user.id, data.emoji);
    broadcastMessage(m, 'message:updated');
    return {};
  });
  on('typing', (user, data) => {
    const chat = memberChat(data.chatId, user.id);
    assertCanPost(chat, user);
    limit(`typing:${user.id}`, 20, 10000);
    for (const id of realMembers(chat.id)) if (id !== user.id) io.to(`u:${id}`).emit('typing', { chatId: chat.id, name: user.name });
    return {};
  });
  on('call:signal', (user, data) => {
    const chat = memberChat(data.chatId, user.id);
    if (chat.type !== 'pv') throw new AppError('not_allowed', 403);
    assertCanPost(chat, user);
    limit(`call:${user.id}`, 200, 10000);
    const peer = peerOf(chat, user.id);
    const kind = ['offer', 'answer', 'ice', 'end'].includes(data.kind) ? data.kind : null;
    if (!kind) throw new AppError('bad_request');
    if (kind === 'offer' && !online.has(peer.id)) throw new AppError('user_offline');
    io.to(`u:${peer.id}`).emit('call:signal', { chatId: chat.id, kind, video: !!data.video, payload: data.payload || null, name: user.name });
    return {};
  });

  socket.on('disconnect', () => {
    clearTimeout(expiry);
    const n = online.get(userId) - 1;
    if (n > 0) return online.set(userId, n);
    online.delete(userId);
    q('UPDATE users SET last_seen=? WHERE id=?').run(Date.now(), userId);
  });
});

store.events.on('kick', (userId, reason) => {
  io.to(`u:${userId}`).emit('session:expired', { reason });
  io.in(`u:${userId}`).disconnectSockets(true);
});
store.events.on('user-changed', (id) => io.to(`u:${id}`).emit('me:refresh'));
store.events.on('refresh', () => io.emit('chats:refresh', {}));

setInterval(() => {
  q('DELETE FROM sessions WHERE expires_at<?').run(Date.now());
  const t = Date.now();
  for (const [k, list] of hits) if (!list.some((x) => t - x < 3600000)) hits.delete(k);
}, 600000).unref();

server.listen(config.PORT, () => {
  console.log(`Nova Chat listening on ${config.PORT}`);
  bot.start();
});

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => {
    bot.stop();
    io.close();
    server.close();
    store.db.close();
    process.exit(0);
  });
}
