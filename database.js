'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { EventEmitter } = require('events');
const Database = require('better-sqlite3');
const config = require('./config');

fs.mkdirSync(path.dirname(config.DB_PATH), { recursive: true });
fs.mkdirSync(config.UPLOAD_DIR, { recursive: true });

const db = new Database(config.DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT, phone TEXT UNIQUE, username TEXT UNIQUE COLLATE NOCASE, pass_hash TEXT,
  name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user', premium_until INTEGER, verified INTEGER NOT NULL DEFAULT 0,
  banned INTEGER NOT NULL DEFAULT 0, telegram_id TEXT, bio TEXT NOT NULL DEFAULT '', avatar TEXT, bg_url TEXT,
  hide_phone INTEGER NOT NULL DEFAULT 1, hide_seen INTEGER NOT NULL DEFAULT 0, last_seen INTEGER, is_fake INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tg(telegram_id TEXT PRIMARY KEY, phone TEXT, username TEXT, first_name TEXT);
CREATE TABLE IF NOT EXISTS codes(code TEXT PRIMARY KEY, telegram_id TEXT NOT NULL, phone TEXT NOT NULL, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS chats(
  id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL, title TEXT NOT NULL DEFAULT '', creator_id INTEGER,
  invite TEXT UNIQUE, pv_key TEXT UNIQUE, verified INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS members(
  chat_id INTEGER NOT NULL REFERENCES chats(id) ON DELETE CASCADE, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  last_read INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(chat_id,user_id));
CREATE TABLE IF NOT EXISTS messages(
  id INTEGER PRIMARY KEY AUTOINCREMENT, chat_id INTEGER NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
  sender_id INTEGER NOT NULL, type TEXT NOT NULL, text TEXT NOT NULL DEFAULT '', file_url TEXT, file_name TEXT,
  wave TEXT, sticker INTEGER, reply_to INTEGER, fwd_from TEXT, colored INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS messages_chat ON messages(chat_id,id);
CREATE TABLE IF NOT EXISTS reactions(message_id INTEGER NOT NULL REFERENCES messages(id) ON DELETE CASCADE, user_id INTEGER NOT NULL, emoji TEXT NOT NULL, PRIMARY KEY(message_id,user_id));
CREATE TABLE IF NOT EXISTS blocks(blocker_id INTEGER NOT NULL, blocked_id INTEGER NOT NULL, PRIMARY KEY(blocker_id,blocked_id));
CREATE TABLE IF NOT EXISTS uploads(url TEXT PRIMARY KEY, user_id INTEGER NOT NULL, mime TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, username TEXT NOT NULL, pass_hash TEXT NOT NULL, months INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS logs(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, action TEXT NOT NULL, ip TEXT, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
`);

const events = new EventEmitter();
const q = (sql) => db.prepare(sql);
const now = () => Date.now();

class AppError extends Error {
  constructor(code, status = 400) { super(code); this.code = code; this.status = status; }
}

function jwtSecret() {
  if (config.JWT_SECRET) return config.JWT_SECRET;
  q('INSERT OR IGNORE INTO settings VALUES(?,?)').run('jwt_secret', crypto.randomBytes(48).toString('hex'));
  return q("SELECT value FROM settings WHERE key='jwt_secret'").get().value;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  return `${salt.toString('hex')}:${crypto.scryptSync(password, salt, 64).toString('hex')}`;
}
function checkPassword(password, stored) {
  if (!stored) return false;
  const [salt, hash] = stored.split(':');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), crypto.scryptSync(password, Buffer.from(salt, 'hex'), 64));
}

const getUser = (id) => q('SELECT * FROM users WHERE id=?').get(id);
const roleOf = (u) => (u.role === 'premium' && u.premium_until && u.premium_until < now() ? 'user' : u.role);
const isPro = (u) => ['owner', 'premium'].includes(roleOf(u));
const log = (userId, action, ip = '') => q('INSERT INTO logs(user_id,action,ip,created_at) VALUES(?,?,?,?)').run(userId, action, ip, now());

function createUser(fields) {
  const keys = Object.keys(fields);
  const info = q(`INSERT INTO users(${keys.join(',')},created_at) VALUES(${keys.map(() => '?').join(',')},?)`).run(...Object.values(fields), now());
  const id = Number(info.lastInsertRowid);
  savedChat(id);
  return getUser(id);
}

function savedChat(userId) {
  const key = `saved:${userId}`;
  q("INSERT OR IGNORE INTO chats(type,pv_key,created_at) VALUES('saved',?,?)").run(key, now());
  const chat = q('SELECT * FROM chats WHERE pv_key=?').get(key);
  q('INSERT OR IGNORE INTO members(chat_id,user_id) VALUES(?,?)').run(chat.id, userId);
  return chat;
}

function normalizePhone(raw) {
  let p = String(raw || '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[\s\-()]/g, '');
  if (p === config.OWNER_PHONE || p === config.OWNER_PHONE.slice(1)) return config.OWNER_PHONE;
  p = p.replace(/^(\+98|0098|98)(?=9\d{9}$)/, '0');
  return p;
}

function issueCode(telegramId, phone) {
  q('DELETE FROM codes WHERE telegram_id=? OR expires_at<?').run(telegramId, now());
  const code = String(crypto.randomInt(1000000000, 10000000000));
  q('INSERT INTO codes VALUES(?,?,?,?)').run(code, telegramId, phone, now() + config.CODE_TTL_MS);
  return code;
}
function consumeCode(code, phone) {
  const row = q('SELECT * FROM codes WHERE code=? AND phone=? AND expires_at>?').get(code, phone, now());
  if (!row) return null;
  q('DELETE FROM codes WHERE code=?').run(code);
  return row;
}

/* ---------- owner actions (used by the bot and the web panel) ---------- */
function validCredentials(username, password) {
  if (!/^[A-Za-z0-9_]{3,24}$/.test(username || '')) throw new AppError('bad_username');
  if (typeof password !== 'string' || password.length < 6 || password.length > 100) throw new AppError('bad_password');
}
const untilFor = (months) => {
  if (![0, 1, 2, 3].includes(months)) throw new AppError('bad_duration');
  return months ? now() + months * 30 * 864e5 : null;
};
function createPremium(username, password, months) {
  validCredentials(username, password);
  const until = untilFor(months);
  if (q('SELECT 1 FROM users WHERE username=?').get(username)) throw new AppError('username_taken');
  return createUser({ username, name: username, role: 'premium', premium_until: until, pass_hash: hashPassword(password) });
}
function requestPremium(user, username, password, months) {
  validCredentials(username, password);
  untilFor(months);
  if (q('SELECT 1 FROM users WHERE username=? AND id<>?').get(username, user.id)) throw new AppError('username_taken');
  q("DELETE FROM requests WHERE user_id=? AND status='pending'").run(user.id);
  const id = Number(q('INSERT INTO requests(user_id,username,pass_hash,months,created_at) VALUES(?,?,?,?,?)')
    .run(user.id, username, hashPassword(password), months, now()).lastInsertRowid);
  events.emit('premium-request', id);
  return id;
}
function decideRequest(id, approve) {
  const r = q("SELECT * FROM requests WHERE id=? AND status='pending'").get(id);
  if (!r) throw new AppError('not_found', 404);
  if (approve) {
    if (q('SELECT 1 FROM users WHERE username=? AND id<>?').get(r.username, r.user_id)) throw new AppError('username_taken');
    q("UPDATE users SET role='premium', username=?, pass_hash=?, premium_until=? WHERE id=? AND role<>'owner'")
      .run(r.username, r.pass_hash, untilFor(r.months), r.user_id);
    events.emit('user-changed', r.user_id);
  }
  q('UPDATE requests SET status=? WHERE id=?').run(approve ? 'approved' : 'rejected', id);
  return r;
}
const pendingRequests = () => q("SELECT r.id,r.user_id,r.username,r.months,u.name,u.phone,u.telegram_id FROM requests r JOIN users u ON u.id=r.user_id WHERE r.status='pending' ORDER BY r.id").all();

function setVerified(kind, id, on) {
  const table = kind === 'chat' ? 'chats' : 'users';
  if (!q(`UPDATE ${table} SET verified=? WHERE id=?`).run(on ? 1 : 0, id).changes) throw new AppError('not_found', 404);
  if (kind !== 'chat') events.emit('user-changed', id);
  events.emit('refresh');
}
function setBanned(id, on) {
  const u = getUser(id);
  if (!u || u.role === 'owner') throw new AppError('not_allowed', 403);
  q('UPDATE users SET banned=? WHERE id=?').run(on ? 1 : 0, id);
  if (on) {
    q('DELETE FROM sessions WHERE user_id=?').run(id);
    events.emit('kick', id, 'banned');
  }
}
function setBackground(id, url) {
  if (!q('UPDATE users SET bg_url=? WHERE id=?').run(url || null, id).changes) throw new AppError('not_found', 404);
  events.emit('user-changed', id);
}
function addFakeUsers(chatId, count) {
  const chat = q("SELECT * FROM chats WHERE id=? AND type IN ('group','channel')").get(chatId);
  if (!chat) throw new AppError('not_found', 404);
  if (!Number.isInteger(count) || count < 1 || count > 5000) throw new AppError('bad_count');
  db.transaction(() => {
    const addUser = q("INSERT INTO users(name,role,is_fake,created_at) VALUES(?,'user',1,?)");
    const addMember = q('INSERT INTO members(chat_id,user_id) VALUES(?,?)');
    for (let i = 0; i < count; i++) addMember.run(chatId, addUser.run(`کاربر آزمایشی ${i + 1}`, now()).lastInsertRowid);
  })();
  events.emit('refresh');
  return chat;
}
function removeFakeUsers(chatId) {
  const n = q('DELETE FROM users WHERE is_fake=1 AND id IN (SELECT user_id FROM members WHERE chat_id=?)').run(chatId).changes;
  events.emit('refresh');
  return n;
}
const listUsers = (limit = 100, offset = 0) => q('SELECT * FROM users WHERE is_fake=0 ORDER BY id LIMIT ? OFFSET ?').all(limit, offset);
const listLogs = (limit = 50) => q('SELECT l.*,u.name FROM logs l LEFT JOIN users u ON u.id=l.user_id ORDER BY l.id DESC LIMIT ?').all(limit);
const listPublicChats = () => q("SELECT c.id,c.title,c.type,c.verified,(SELECT COUNT(*) FROM members m WHERE m.chat_id=c.id) AS members FROM chats c WHERE type IN ('group','channel') ORDER BY id").all();

module.exports = {
  db, q, events, AppError, jwtSecret, hashPassword, checkPassword, getUser, roleOf, isPro, log, createUser, savedChat,
  normalizePhone, issueCode, consumeCode, createPremium, requestPremium, decideRequest, pendingRequests, setVerified,
  setBanned, setBackground, addFakeUsers, removeFakeUsers, listUsers, listLogs, listPublicChats,
};
