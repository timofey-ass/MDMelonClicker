// Форум tmfqprojects: Cloudflare Worker + SQLite в Durable Object. Переменная ADMIN: ник модератора.
import { DurableObject } from 'cloudflare:workers';
const ORIGINS = ['https://tmfqprojects.surge.sh'];
const NAME = /^(?:[A-Za-z0-9_-]{3,20}|[А-Яа-яЁёІіЇїЄєҐґ0-9_-]{3,20})$/;
const SESSION = 30 * 24 * 3600e3;

const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
async function pbkdf(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256));
}
class Fail extends Error { constructor(status, message) { super(message); this.status = status; } }

function init(db) {
  return db.batch([
    'CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, key TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, hash TEXT NOT NULL, created INTEGER NOT NULL)',
    'CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL)',
    'CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, text TEXT NOT NULL, created INTEGER NOT NULL)',
    'CREATE TABLE IF NOT EXISTS hits(k TEXT NOT NULL, at INTEGER NOT NULL)',
    'CREATE INDEX IF NOT EXISTS hits_k ON hits(k, at)',
  ].map(q => db.prepare(q)));
}

async function limit(db, req, kind, max, windowMs) {
  const k = kind + ':' + (req.headers.get('CF-Connecting-IP') || 'local'), now = Date.now();
  await db.prepare('DELETE FROM hits WHERE k=? AND at<?').bind(k, now - windowMs).run();
  const { n } = await db.prepare('SELECT COUNT(*) n FROM hits WHERE k=?').bind(k).first();
  if (n >= max) throw new Fail(429, 'Слишком часто, подожди немного');
  await db.prepare('INSERT INTO hits VALUES(?,?)').bind(k, now).run();
}

async function body(req) {
  const raw = await req.text();
  if (raw.length > 4000) throw new Fail(413, 'Слишком длинно');
  try { return JSON.parse(raw) || {}; } catch { throw new Fail(400, 'Неверный запрос'); }
}

async function session(db, user) {
  const token = random(32);
  await db.prepare('INSERT INTO sessions VALUES(?,?,?)').bind(await sha(token), user, Date.now() + SESSION).run();
  return token;
}

async function route(req, env, db) {
  const path = new URL(req.url).pathname, m = req.method;
  const isAdmin = name => !!env.ADMIN && name.toLowerCase() === env.ADMIN.toLowerCase();
  const me = async () => {
    const t = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
    const u = t && await db.prepare('SELECT u.id, u.name, s.token FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?').bind(await sha(t), Date.now()).first();
    if (!u) throw new Fail(401, 'Сначала войди');
    return u;
  };

  if (m === 'GET' && path === '/posts') {
    const { results } = await db.prepare('SELECT p.id, u.name, p.text, p.created FROM posts p JOIN users u ON u.id=p.user_id ORDER BY p.id DESC LIMIT 100').all();
    return { posts: results };
  }
  if (m === 'POST' && (path === '/register' || path === '/login')) {
    const { name, password } = await body(req);
    if (typeof name !== 'string' || !NAME.test(name)) throw new Fail(400, 'Ник: 3–20 букв или цифр, без пробелов, одним алфавитом');
    if (typeof password !== 'string' || password.length < 6 || password.length > 72) throw new Fail(400, 'Пароль: от 6 до 72 символов');
    const key = name.toLowerCase();
    if (path === '/register') {
      await limit(db, req, 'register', 5, 3600e3);
      const salt = random(16);
      const r = await db.prepare('INSERT OR IGNORE INTO users(name,key,salt,hash,created) VALUES(?,?,?,?,?)').bind(name, key, salt, await pbkdf(password, salt), Date.now()).run();
      if (!r.meta.changes) throw new Fail(409, 'Такой ник уже занят');
      return { token: await session(db, r.meta.last_row_id), name, admin: isAdmin(name) };
    }
    await limit(db, req, 'login', 10, 600e3);
    const u = await db.prepare('SELECT * FROM users WHERE key=?').bind(key).first();
    const hash = await pbkdf(password, u ? u.salt : 'none');
    if (!u || hash !== u.hash) throw new Fail(401, 'Неверный ник или пароль');
    return { token: await session(db, u.id), name: u.name, admin: isAdmin(u.name) };
  }
  if (m === 'GET' && path === '/me') { const u = await me(); return { name: u.name, admin: isAdmin(u.name) }; }
  if (m === 'POST' && path === '/logout') { const u = await me(); await db.prepare('DELETE FROM sessions WHERE token=?').bind(u.token).run(); return {}; }
  if (m === 'POST' && path === '/post') {
    const u = await me();
    const { text } = await body(req);
    const clean = typeof text === 'string' ? text.trim() : '';
    if (!clean || clean.length > 1000) throw new Fail(400, 'Сообщение: от 1 до 1000 символов');
    await limit(db, req, 'post', 10, 60e3);
    await db.prepare('INSERT INTO posts(user_id,text,created) VALUES(?,?,?)').bind(u.id, clean, Date.now()).run();
    return {};
  }
  const del = m === 'DELETE' && path.match(/^\/post\/(\d+)$/);
  if (del) {
    const u = await me();
    const r = await db.prepare('DELETE FROM posts WHERE id=? AND (user_id=? OR ?=1)').bind(+del[1], u.id, isAdmin(u.name) ? 1 : 0).run();
    if (!r.meta.changes) throw new Fail(403, 'Это не твоё сообщение');
    return {};
  }
  throw new Fail(404, 'Нет такой страницы');
}

// даёт хранилищу объекта тот же набор вызовов, что и D1
function adapter(sql) {
  const prepare = q => {
    let args = [];
    const rows = () => sql.exec(q, ...args).toArray();
    return {
      bind(...a) { args = a; return this; },
      async first() { return rows()[0] || null; },
      async all() { return { results: rows() }; },
      async run() {
        rows();
        const r = sql.exec('SELECT changes() c, last_insert_rowid() id').one();
        return { meta: { changes: r.c, last_row_id: r.id } };
      },
    };
  };
  return { prepare, batch: async list => { for (const s of list) await s.run(); } };
}

export class Forum extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.db = adapter(ctx.storage.sql);
    ctx.blockConcurrencyWhile(() => init(this.db));
  }

  async fetch(req) {
    const env = this.env;
    const origin = req.headers.get('Origin') || '';
    // вход идёт по токену, без cookie, поэтому пускаем любой адрес на surge
    const allowed = ORIGINS.includes(origin) || /^https:\/\/[a-z0-9-]+\.surge\.sh$/.test(origin) || origin === env.EXTRA_ORIGIN;
    const headers = {
      'Access-Control-Allow-Origin': allowed ? origin : ORIGINS[0],
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Cache-Control': 'no-store', Vary: 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    try {
      return Response.json(await route(req, env, this.db), { headers });
    } catch (e) {
      if (!e.status) console.error(e);
      return Response.json({ error: e.status ? e.message : 'Ошибка сервера' }, { status: e.status || 500, headers });
    }
  }
}

export default {
  fetch(req, env) {
    return env.FORUM.get(env.FORUM.idFromName('main')).fetch(req);
  },
};
