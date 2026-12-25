'use strict';
const path = require('path');

const dbUrl = (process.env.DATABASE_URL || './data/nova.db').replace(/^(sqlite:|file:)(\/\/)?/, '');
const DB_PATH = path.resolve(dbUrl);

const TEXT_STICKERS = [
  'ایول کارت درسته!', 'مشتی گلی', 'دمت گرم', 'پرچم بالاست', 'حرف نداری', 'سلطان', 'عالی بود', 'بفرست بیاد', 'حق گفتی', 'نوکرتم',
  'بوم!💣', 'چاکریم', 'تایید شد', 'کارت بیسته', 'بنازم', 'عشقی', 'فدایی داری', 'گل کاشتی', 'فوق‌العاده', 'درستش می‌کنیم',
  'در جریانی که؟', 'حلش کن', 'منتظرم', 'مخلصیم', 'خبر بده', 'زنده باشی', 'برو جلو', 'خیالت راحت', 'ادامه بده', 'خسته نباشی',
];
const SHAPE_STICKERS = [
  ['👑', 'سلطان'], ['⚡', 'طوفانی'], ['🔥', 'بمب انرژی'], ['💖', 'عشقی داداش'], ['🚀', 'برو بالا'], ['💎', 'گرانبها'],
  ['🛡️', 'پشتتم'], ['⭐', 'درخشان'], ['🎤', 'گوش میدم'], ['🪐', 'فضایی شدی'], ['👍', 'اوکیه'], ['⏳', 'صبر کن'],
  ['🔦', 'دقیق'], ['🎯', 'زدیم به هدف'], ['😉', 'حله'], ['🔑', 'راهش همینه'], ['🦁', 'پرچمدار'], ['🕊️', 'آزاد'],
  ['💰', 'طلایی'], ['🌍', 'جهانی'], ['💡', 'ناب'], ['☕', 'بزن بریم'], ['😎', 'باحال'], ['🏆', 'قهرمان'],
  ['🎵', 'بشنو'], ['🪂', 'رسیدم'], ['🧩', 'تکمیل شد'], ['🏍️', 'سرعتی'], ['🎩', 'عجیبه'], ['👑', 'پریمیوم'],
];

module.exports = {
  PORT: Number(process.env.PORT) || 3000,
  BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN || '',
  TELEGRAM_API: process.env.TELEGRAM_API_BASE || 'https://api.telegram.org',
  OWNER_TELEGRAM_ID: String(process.env.OWNER_TELEGRAM_ID || '').trim(),
  JWT_SECRET: process.env.JWT_SECRET || '',
  DB_PATH,
  UPLOAD_DIR: path.join(path.dirname(DB_PATH), 'uploads'),
  OWNER_PHONE: '+2480975',
  GUEST_TTL_MS: Number(process.env.GUEST_TTL_MS) || 60 * 60 * 1000,
  CODE_TTL_MS: 5 * 60 * 1000,
  MAX_UPLOAD: 25 * 1024 * 1024,
  REACTIONS: ['❤️', '👍', '🔥', '😂', '😮', '😢'],
  TEXT_STICKERS,
  SHAPE_STICKERS,
};
