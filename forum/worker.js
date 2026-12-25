// Форум tmfqprojects: Cloudflare Worker + SQLite в Durable Object. Переменная ADMIN: ник админа.
import { DurableObject } from 'cloudflare:workers';

const ORIGINS = ['https://tmfqprojects.surge.sh'];
const NAME = /^(?:[A-Za-z0-9_-]{3,20}|[А-Яа-яЁёІіЇїЄєҐґ0-9_-]{3,20})$/;
const SESSION = 30 * 24 * 3600e3;
const CATS = [
  { id: 'ann', icon: 'shout', name: 'Объявления', desc: 'Новости сайта и проектов. Темы создаёт админ.', adminOnly: true },
  { id: 'projects', icon: 'wizard', name: 'Проекты', desc: 'MDMelonClicker, void!carnage, RimeGram' },
  { id: 'talk', icon: 'haha', name: 'Общение', desc: 'Разговоры обо всём' },
  { id: 'ideas', icon: 'umnik', name: 'Идеи и баги', desc: 'Что добавить и что сломалось' },
];
const DEFAULTS = {
  status: 'у меня полетели масса',
  now: { mood: '', playing: '', listening: '' },
  badges: [],
  about: 'делаю игры и проекты',
  news: [{ date: '23.12.2026', text: 'Пупупу', embed: '' }],
  changes: [{ date: '23.12.2026', text: 'Открылся форум: регистрация, темы, аватарки и страны.', embed: '' }],
  projects: [
    { title: 'MDMelonClicker', desc: 'Кликер с арбузом и котом: Mini App в Telegram и приложение для Android.', image: 'melons', cover: true, embed: '',
      links: [{ label: ':yahoo: Играть в Telegram', url: 'https://t.me/mdmelonbot' }, { label: ':download: Скачать на Android', url: 'https://raspy-term-3ab3.timofea71.workers.dev/download.html' }] },
    { title: 'void!carnage', desc: 'Игра в Roblox', image: '', cover: false, embed: '', links: [] },
    { title: 'RimeGram', desc: 'Телеграм клиент: RimeGram', image: 'rime', cover: false, embed: '', links: [] },
  ],
};

class Fail extends Error { constructor(status, message) { super(message); this.status = status; } }
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
async function pbkdf(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256));
}

// принимаем только настоящие растровые картинки (не SVG), проверяя первые байты
function picture(value, maxChars) {
  const m = typeof value === 'string' && value.length <= maxChars && value.match(/^data:image\/(?:jpeg|png|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!m) throw new Fail(400, 'Картинка не подходит или слишком большая');
  let bytes;
  try { bytes = Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)); } catch { throw new Fail(400, 'Картинка повреждена'); }
  const head = hex(bytes.slice(0, 12));
  const type = head.startsWith('ffd8ff') ? 'image/jpeg' : head.startsWith('89504e47') ? 'image/png'
    : head.startsWith('47494638') ? 'image/gif' : head.startsWith('52494646') && head.slice(16) === '57454250' ? 'image/webp' : null;
  if (!type) throw new Fail(400, 'Это не картинка');
  return { bytes, type };
}

const str = (v, max, min = 0) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (s.length < min || s.length > max) throw new Fail(400, `Текст: от ${min} до ${max} символов`);
  return s;
};
const list = (v, max) => { if (!Array.isArray(v) || v.length > max) throw new Fail(400, 'Слишком много записей'); return v; };
// вставку храним как есть (ссылка или код), безопасно показывает ее страница: только внутри iframe
const insert = x => str(x?.embed || (x?.youtube ? 'https://youtu.be/' + x.youtube : ''), 5000);
const entry = e => ({ date: str(e?.date, 20), text: str(e?.text, 1000, insert(e) ? 0 : 1), embed: insert(e), folded: !!e?.folded });
// раньше здесь было только поле youtube, переводим такие записи на вставки
function upgrade(doc) {
  doc.now ||= { mood: '', playing: '', listening: '' };
  doc.badges ||= [];
  for (const x of [...doc.news, ...doc.changes, ...doc.projects]) { x.embed = insert(x); delete x.youtube; }
  return doc;
}

// всё, что админ сохраняет на страницу «Обо мне», проходит через эту проверку
function content(doc) {
  return {
    status: str(doc?.status, 200), about: str(doc?.about, 500), updated: Date.now(),
    now: { mood: str(doc?.now?.mood, 80), playing: str(doc?.now?.playing, 80), listening: str(doc?.now?.listening, 80) },
    // чужие кнопки 88x31 и штампы: только картинка по https и необязательная ссылка
    badges: list(doc?.badges ?? [], 30).map(b => {
      const img = str(b?.img, 300, 1), url = str(b?.url, 300);
      if (!/^https:\/\/\S+$/i.test(img)) throw new Fail(400, 'Адрес картинки должен начинаться с https://');
      if (url && !/^https?:\/\/\S+$/i.test(url)) throw new Fail(400, 'Ссылка должна начинаться с https://');
      return { img, url };
    }),
    news: list(doc?.news, 50).map(entry), changes: list(doc?.changes, 50).map(entry),
    projects: list(doc?.projects, 20).map(p => {
      const image = p?.image;
      if (!(image === '' || image === 'melons' || image === 'rime' || Number.isInteger(image))) throw new Fail(400, 'Неверная картинка проекта');
      return {
        title: str(p.title, 60, 1), desc: str(p.desc, 600), image, cover: !!p.cover, embed: insert(p), folded: !!p.folded,
        links: list(p.links, 4).map(l => {
          const url = str(l?.url, 300, 1);
          if (!/^https?:\/\/\S+$/i.test(url)) throw new Fail(400, 'Ссылка должна начинаться с https://');
          return { label: str(l.label, 40, 1), url };
        }),
      };
    }),
  };
}

export class Forum extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.online = new Map(); // кто сейчас на сайте: только в памяти, на диск не пишется
    this.migrate();
  }

  all(q, ...a) { return this.sql.exec(q, ...a).toArray(); }
  one(q, ...a) { return this.all(q, ...a)[0] || null; }

  // база уже может содержать пользователей и сообщения первой версии, их сохраняем
  migrate() {
    for (const q of [
      'CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, key TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, hash TEXT NOT NULL, created INTEGER NOT NULL)',
      'CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL)',
      'CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, text TEXT NOT NULL, created INTEGER NOT NULL)',
      'CREATE TABLE IF NOT EXISTS topics(id INTEGER PRIMARY KEY AUTOINCREMENT, cat TEXT NOT NULL, title TEXT NOT NULL, user_id INTEGER NOT NULL, created INTEGER NOT NULL, last_at INTEGER NOT NULL)',
      'CREATE TABLE IF NOT EXISTS hits(k TEXT NOT NULL, at INTEGER NOT NULL)',
      'CREATE INDEX IF NOT EXISTS hits_k ON hits(k, at)',
      'CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT NOT NULL)',
      'CREATE TABLE IF NOT EXISTS images(id INTEGER PRIMARY KEY AUTOINCREMENT, data TEXT NOT NULL)',
    ]) this.sql.exec(q);
    const add = (table, column, def) => {
      if (!this.all(`SELECT name FROM pragma_table_info('${table}')`).some(c => c.name === column)) this.sql.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${def}`);
    };
    add('users', 'country', "TEXT NOT NULL DEFAULT ''");
    add('users', 'avatar', 'TEXT');
    add('users', 'avatar_v', 'INTEGER NOT NULL DEFAULT 0');
    add('posts', 'topic_id', 'INTEGER NOT NULL DEFAULT 0');
    const old = this.one('SELECT user_id, MIN(created) a, MAX(created) b FROM posts WHERE topic_id=0');
    if (old.a) {
      const t = this.one('INSERT INTO topics(cat,title,user_id,created,last_at) VALUES(?,?,?,?,?) RETURNING id', 'talk', 'Общий чат', old.user_id, old.a, old.b);
      this.sql.exec('UPDATE posts SET topic_id=? WHERE topic_id=0', t.id);
    }
  }

  isAdmin(name) { return !!this.env.ADMIN && name.toLowerCase() === this.env.ADMIN.toLowerCase(); }

  person(u) {
    return { id: u.id, name: u.name, country: u.country, av: u.avatar ? u.avatar_v : 0, created: u.created, admin: this.isAdmin(u.name),
      posts: this.one('SELECT COUNT(*) n FROM posts WHERE user_id=?', u.id).n };
  }
  userById(id) { const u = this.one('SELECT * FROM users WHERE id=?', id); return u && this.person(u); }

  limit(req, kind, max, windowMs) {
    const k = kind + ':' + (req.headers.get('CF-Connecting-IP') || 'local'), now = Date.now();
    this.sql.exec('DELETE FROM hits WHERE k=? AND at<?', k, now - windowMs);
    if (this.one('SELECT COUNT(*) n FROM hits WHERE k=?', k).n >= max) throw new Fail(429, 'Слишком часто, подожди немного');
    this.sql.exec('INSERT INTO hits VALUES(?,?)', k, now);
  }

  async body(req, max = 6000) {
    if (+req.headers.get('Content-Length') > max) throw new Fail(413, 'Слишком большой запрос');
    const raw = await req.text();
    if (raw.length > max) throw new Fail(413, 'Слишком большой запрос');
    try { return JSON.parse(raw) || {}; } catch { throw new Fail(400, 'Неверный запрос'); }
  }

  async me(req) {
    const t = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
    const u = t && this.one('SELECT u.*, s.token FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.expires>?', await sha(t), Date.now());
    if (!u) throw new Fail(401, 'Сначала войди или зарегистрируйся');
    return u;
  }
  async admin(req) { const u = await this.me(req); if (!this.isAdmin(u.name)) throw new Fail(403, 'Это может только админ'); return u; }

  async session(user) {
    const token = random(32);
    this.sql.exec('INSERT INTO sessions VALUES(?,?,?)', await sha(token), user, Date.now() + SESSION);
    return token;
  }

  lastPost(where, ...a) {
    return this.one(`SELECT p.created, u.id uid, u.name, t.id tid, t.title FROM posts p JOIN users u ON u.id=p.user_id JOIN topics t ON t.id=p.topic_id ${where} ORDER BY p.id DESC LIMIT 1`, ...a);
  }

  // общий счетчик: прибавляет n и возвращает новое значение
  count(k, n) {
    return +this.one('INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=CAST(v AS INTEGER)+CAST(excluded.v AS INTEGER) RETURNING v', k, String(n)).v;
  }

  async route(req) {
    const url = new URL(req.url), path = url.pathname, m = req.method;
    let match;
    const is = (method, re) => m === method && (match = path.match(re));

    if (is('GET', /^\/forum$/)) {
      return {
        cats: CATS.map(c => ({ ...c,
          topics: this.one('SELECT COUNT(*) n FROM topics WHERE cat=?', c.id).n,
          posts: this.one('SELECT COUNT(*) n FROM posts p JOIN topics t ON t.id=p.topic_id WHERE t.cat=?', c.id).n,
          last: this.lastPost('WHERE t.cat=?', c.id) })),
        stats: {
          users: this.one('SELECT COUNT(*) n FROM users').n,
          posts: this.one('SELECT COUNT(*) n FROM posts').n,
          newest: this.one('SELECT id, name FROM users ORDER BY id DESC LIMIT 1'),
        },
      };
    }
    if (is('GET', /^\/topics\/([a-z]+)$/)) {
      const cat = CATS.find(c => c.id === match[1]);
      if (!cat) throw new Fail(404, 'Нет такого раздела');
      const topics = this.all('SELECT t.*, u.name, u.country, u.avatar IS NOT NULL has, u.avatar_v, (SELECT COUNT(*) FROM posts WHERE topic_id=t.id) n FROM topics t JOIN users u ON u.id=t.user_id WHERE t.cat=? ORDER BY t.last_at DESC LIMIT 100', cat.id)
        .map(t => ({ id: t.id, title: t.title, created: t.created, replies: t.n - 1, author: { id: t.user_id, name: t.name, country: t.country, av: t.has ? t.avatar_v : 0 }, last: this.lastPost('WHERE t.id=?', t.id) }));
      return { cat, topics };
    }
    if (is('GET', /^\/topic\/(\d+)$/)) {
      const t = this.one('SELECT * FROM topics WHERE id=?', +match[1]);
      if (!t) throw new Fail(404, 'Тема не найдена');
      const posts = this.all('SELECT * FROM posts WHERE topic_id=? ORDER BY id LIMIT 500', t.id);
      const users = {};
      for (const p of posts) users[p.user_id] ||= this.userById(p.user_id);
      return { topic: { id: t.id, title: t.title, user: t.user_id }, cat: CATS.find(c => c.id === t.cat),
        posts: posts.map(p => ({ id: p.id, text: p.text, created: p.created, user: users[p.user_id] })) };
    }
    if (is('GET', /^\/users$/)) return { users: this.all('SELECT * FROM users ORDER BY id DESC LIMIT 200').map(u => this.person(u)) };
    if (is('GET', /^\/users\/(\d+)$/)) {
      const user = this.userById(+match[1]);
      if (!user) throw new Fail(404, 'Нет такого участника');
      return { user };
    }
    // страница раз в минуту сообщает, что открыта; в ответ получает счетчики
    if (is('POST', /^\/pulse$/)) {
      const b = await this.body(req, 200);
      this.limit(req, 'pulse', 120, 600e3);
      const now = Date.now();
      let user = null;
      if (req.headers.get('Authorization')) user = await this.me(req).catch(() => null);
      if (typeof b.id === 'string' && /^[a-z0-9]{8,32}$/.test(b.id) && (this.online.has(b.id) || this.online.size < 1000)) this.online.set(b.id, { at: now, user: user && { id: user.id, name: user.name } });
      const users = new Map();
      let guests = 0;
      for (const [id, x] of this.online) {
        if (now - x.at > 150e3) this.online.delete(id);
        else if (x.user) users.set(x.user.id, x.user);
        else guests++;
      }
      let visit = 0;
      if (b.visit === true) try { this.limit(req, 'visit', 10, 3600e3); visit = 1; } catch {}
      const pets = Math.min(Math.max(b.pets | 0, 0), 30);
      return { visits: this.count('visits', visit), pets: this.count('pets', pets), guests, users: [...users.values()].slice(0, 30) };
    }
    if (is('GET', /^\/content$/)) {
      const row = this.one("SELECT v FROM kv WHERE k='content'");
      return upgrade(row ? JSON.parse(row.v) : structuredClone(DEFAULTS));
    }

    if (is('POST', /^\/(register|login)$/)) {
      const { name, password, country } = await this.body(req);
      if (typeof name !== 'string' || !NAME.test(name)) throw new Fail(400, 'Ник: 3–20 букв или цифр, без пробелов, одним алфавитом');
      if (typeof password !== 'string' || password.length < 6 || password.length > 72) throw new Fail(400, 'Пароль: от 6 до 72 символов');
      const key = name.toLowerCase();
      if (match[1] === 'register') {
        this.limit(req, 'register', 5, 3600e3);
        const salt = random(16), hash = await pbkdf(password, salt);
        const r = this.one('INSERT OR IGNORE INTO users(name,key,salt,hash,created,country) VALUES(?,?,?,?,?,?) RETURNING *', name, key, salt, hash, Date.now(), /^[A-Z]{2}$/.test(country) ? country : '');
        if (!r) throw new Fail(409, 'Такой ник уже занят');
        return { token: await this.session(r.id), user: this.person(r) };
      }
      this.limit(req, 'login', 10, 600e3);
      const u = this.one('SELECT * FROM users WHERE key=?', key);
      const hash = await pbkdf(password, u ? u.salt : 'none');
      if (!u || hash !== u.hash) throw new Fail(401, 'Неверный ник или пароль');
      return { token: await this.session(u.id), user: this.person(u) };
    }
    if (is('GET', /^\/me$/)) return { user: this.person(await this.me(req)) };
    if (is('POST', /^\/logout$/)) { const u = await this.me(req); this.sql.exec('DELETE FROM sessions WHERE token=?', u.token); return {}; }

    if (is('POST', /^\/profile$/)) {
      const u = await this.me(req);
      const { country, avatar } = await this.body(req, 90000);
      this.limit(req, 'profile', 20, 600e3);
      if (country !== undefined) this.sql.exec('UPDATE users SET country=? WHERE id=?', /^[A-Z]{2}$/.test(country) ? country : '', u.id);
      if (avatar === null) this.sql.exec('UPDATE users SET avatar=NULL WHERE id=?', u.id);
      else if (avatar !== undefined) { picture(avatar, 85000); this.sql.exec('UPDATE users SET avatar=?, avatar_v=? WHERE id=?', avatar, Date.now(), u.id); }
      return { user: this.userById(u.id) };
    }

    if (is('POST', /^\/topics$/)) {
      const u = await this.me(req);
      const b = await this.body(req);
      const cat = CATS.find(c => c.id === b.cat);
      if (!cat) throw new Fail(404, 'Нет такого раздела');
      if (cat.adminOnly && !this.isAdmin(u.name)) throw new Fail(403, 'Здесь темы создаёт только админ');
      const title = str(b.title, 80, 3), text = str(b.text, 3000, 1), now = Date.now();
      this.limit(req, 'topic', 5, 600e3);
      const t = this.one('INSERT INTO topics(cat,title,user_id,created,last_at) VALUES(?,?,?,?,?) RETURNING id', cat.id, title, u.id, now, now);
      this.sql.exec('INSERT INTO posts(user_id,text,created,topic_id) VALUES(?,?,?,?)', u.id, text, now, t.id);
      return { id: t.id };
    }
    if (is('POST', /^\/post$/)) {
      const u = await this.me(req);
      const b = await this.body(req);
      const text = str(b.text, 3000, 1);
      if (!this.one('SELECT id FROM topics WHERE id=?', b.topic | 0)) throw new Fail(404, 'Тема не найдена');
      this.limit(req, 'post', 10, 60e3);
      const now = Date.now();
      this.sql.exec('INSERT INTO posts(user_id,text,created,topic_id) VALUES(?,?,?,?)', u.id, text, now, b.topic | 0);
      this.sql.exec('UPDATE topics SET last_at=? WHERE id=?', now, b.topic | 0);
      return {};
    }
    if (is('DELETE', /^\/post\/(\d+)$/)) {
      const u = await this.me(req);
      const p = this.one('SELECT * FROM posts WHERE id=?', +match[1]);
      if (!p) throw new Fail(404, 'Сообщение уже удалено');
      if (p.user_id !== u.id && !this.isAdmin(u.name)) throw new Fail(403, 'Это не твоё сообщение');
      const first = this.one('SELECT MIN(id) id FROM posts WHERE topic_id=?', p.topic_id).id === p.id;
      // первое сообщение держит тему; удалить тему с чужими ответами может только админ
      if (first) {
        if (!this.isAdmin(u.name) && this.one('SELECT COUNT(*) n FROM posts WHERE topic_id=? AND user_id<>?', p.topic_id, u.id).n) throw new Fail(403, 'В теме уже есть чужие ответы, удалить её может только админ');
        this.sql.exec('DELETE FROM posts WHERE topic_id=?', p.topic_id);
        this.sql.exec('DELETE FROM topics WHERE id=?', p.topic_id);
        return { topicGone: true };
      }
      this.sql.exec('DELETE FROM posts WHERE id=?', p.id);
      return {};
    }

    if (is('POST', /^\/image$/)) {
      await this.admin(req);
      const { data } = await this.body(req, 710000);
      picture(data, 700000);
      if (this.one('SELECT COUNT(*) n FROM images').n >= 60) throw new Fail(400, 'Слишком много картинок, сначала сохрани страницу');
      return { id: this.one('INSERT INTO images(data) VALUES(?) RETURNING id', data).id };
    }
    if (is('PUT', /^\/content$/)) {
      await this.admin(req);
      const doc = content(await this.body(req, 400000));
      this.sql.exec("INSERT INTO kv(k,v) VALUES('content',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", JSON.stringify(doc));
      const used = new Set(doc.projects.map(p => p.image));
      for (const { id } of this.all('SELECT id FROM images')) if (!used.has(id)) this.sql.exec('DELETE FROM images WHERE id=?', id);
      return doc;
    }
    throw new Fail(404, 'Нет такой страницы');
  }

  async fetch(req) {
    const origin = req.headers.get('Origin') || '';
    // вход идёт по токену, без cookie, поэтому пускаем любой адрес на surge
    const allowed = ORIGINS.includes(origin) || /^https:\/\/[a-z0-9-]+\.surge\.sh$/.test(origin) || origin === this.env.EXTRA_ORIGIN;
    const headers = {
      'Access-Control-Allow-Origin': allowed ? origin : ORIGINS[0],
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Cache-Control': 'no-store', Vary: 'Origin', 'X-Content-Type-Options': 'nosniff',
    };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    try {
      const pic = req.method === 'GET' && new URL(req.url).pathname.match(/^\/(avatar|image)\/(\d+)$/);
      if (pic) {
        const row = pic[1] === 'avatar' ? this.one('SELECT avatar data FROM users WHERE id=?', +pic[2]) : this.one('SELECT data FROM images WHERE id=?', +pic[2]);
        if (!row?.data) return new Response('', { status: 404, headers });
        const { bytes, type } = picture(row.data, 1e6);
        return new Response(bytes, { headers: { ...headers, 'Content-Type': type, 'Cache-Control': 'public, max-age=86400' } });
      }
      return Response.json(await this.route(req), { headers });
    } catch (e) {
      if (!e.status) console.error(e);
      if (req.body && !req.bodyUsed) await req.arrayBuffer().catch(() => {});
      return Response.json({ error: e.status ? e.message : 'Ошибка сервера' }, { status: e.status || 500, headers });
    }
  }
}

export default {
  fetch(req, env) {
    return env.FORUM.get(env.FORUM.idFromName('main')).fetch(req);
  },
};
