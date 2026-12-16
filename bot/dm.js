// ===== ДУМ: Душа и Портал — тайная игра на двоих (вид от первого лица, портальная пушка)
const DMAP = [
  "################", "#..............#", "#..##......##..#", "#..#........#..#", "#......##......#", "#..#...##...#..#", "#..#........#..#", "#......##......#",
  "#......##......#", "#..#........#..#", "#..#...##...#..#", "#......##......#", "#..#........#..#", "#..##......##..#", "#..............#", "################"];
const DMN = 16;
let DM = null;
const dmHap = k => hap(k);
const dmSolid = (x, y) => { const mx = Math.floor(x), my = Math.floor(y); return mx < 0 || my < 0 || mx >= DMN || my >= DMN || DMAP[my][mx] === "#"; };
function dmCast(px, py, dx, dy) {
  let mx = Math.floor(px), my = Math.floor(py);
  const ddx = Math.abs(1 / (dx || 1e-9)), ddy = Math.abs(1 / (dy || 1e-9)); let sx, sy, sdx, sdy;
  if (dx < 0) { sx = -1; sdx = (px - mx) * ddx; } else { sx = 1; sdx = (mx + 1 - px) * ddx; }
  if (dy < 0) { sy = -1; sdy = (py - my) * ddy; } else { sy = 1; sdy = (my + 1 - py) * ddy; }
  let side = 0;
  for (let i = 0; i < 48; i++) {
    if (sdx < sdy) { sdx += ddx; mx += sx; side = 0; } else { sdy += ddy; my += sy; side = 1; }
    if (dmSolid(mx, my)) {
      const d = side === 0 ? sdx - ddx : sdy - ddy, hx = px + dx * d, hy = py + dy * d, u = side === 0 ? hy - Math.floor(hy) : hx - Math.floor(hx);
      return {d, side, mx, my, u, nx: side === 0 ? -sx : 0, ny: side === 1 ? -sy : 0};
    }
  }
  return {d: 48, side: 0, mx: 0, my: 0, u: 0, nx: 0, ny: 0};
}
function dmMove(o, dx, dy) { const r = .24; if (!dmSolid(o.x + dx + Math.sign(dx) * r, o.y - r) && !dmSolid(o.x + dx + Math.sign(dx) * r, o.y + r)) o.x += dx; if (!dmSolid(o.x - r, o.y + dy + Math.sign(dy) * r) && !dmSolid(o.x + r, o.y + dy + Math.sign(dy) * r)) o.y += dy; }

function dmCard() {
  gdemoKick(); return `<div class="card col dmc" data-nt="1"><div class="gdemo"><canvas data-demo="dm" width="300" height="120"></canvas><span>ДЕМО</span></div><div style="display:flex;align-items:center;gap:12px"><img src="/soul.png" alt="" class="dmci"><div class="grow"><div class="t1" style="color:var(--pri);letter-spacing:.06em">DOOMSEEK</div><div class="t2" style="font-size:12px;margin:0">Тайная игра на двоих</div></div></div><button class="dmred" data-a="dmplay">Играть</button></div>`;
}
A.dmplay = function () { dmOpen(); };

function dmOpen() {
  if (document.getElementById("dm")) return;
  const o = document.createElement("div"); o.id = "dm"; o.setAttribute("data-nt", "1");
  o.innerHTML = `<div id="dml"></div><div id="dmg" style="display:none"><canvas id="dmc"></canvas>
    <div class="dmtop"><button class="dmx" data-a="dmexit">${ic("close", 20)}</button><div class="dmopp"><span id="dmon">Кот</span><div class="dmob"><i id="dmoh"></i></div></div></div>
    <div class="dmcr"></div><div class="dmdmg" id="dmdmg"></div>
    <div class="dmhud l"><div class="dmsoul"><img id="dmsi" src="/soul.png" alt=""></div><div class="dmhp"><b id="dmhp">100</b><small>HP</small></div></div>
    <div class="dmhud r"><div class="dmam"><b id="dmam">30</b><small id="dmwn">ПЛАЗМА</small></div></div>
    <button class="dmfire" id="dmfire"></button><button class="dmswap" id="dmswap">СМЕНА</button><div class="dmmsg" id="dmmsg"></div><div class="dmres" id="dmres"></div></div>`;
  document.body.appendChild(o);
  DM = {ls: "menu", code: "", role: "", mode: 0, pls: [], po: {}, dd: {}, dl: [], cur: 0, top: null, meId: 0, hostId: 0, host: false, poll: 0, busy: false, game: false, bot: false, img: new Image(), over: false, keys: {}, raf: 0};
  DM.img.src = "/cat.png"; DM.mel = new Image(); DM.mel.src = "/melon.png"; dmLobby(); dmTopLoad(); dmTopLoad();
  document.addEventListener("keydown", dmKey); document.addEventListener("keyup", dmKey);
}
const dmKey = e => { if (!DM) return; DM.keys[e.code] = e.type === "keydown"; if (e.type === "keydown" && e.code === "KeyQ") dmSwap(); };

const DMMODE = ["Дуэль 1×1", "Вдвоём на волны", "Втроём друг на друга"], DMSP = [[1.5, 1.5, Math.PI / 4], [14.5, 14.5, Math.PI * 5 / 4], [14.5, 1.5, Math.PI * 3 / 4], [1.5, 14.5, -Math.PI / 4]];
function dmTopLoad() { api("dm_top", {}).then(r => { if (DM && r && !r.error) { DM.top = r; if (DM.ls === "menu" || DM.ls === "top") dmLobby(); } }); }
function dmLobby() {
  const L = document.getElementById("dml"); if (!L) return; const s = DM.ls; let b = "";
  if (s === "menu") {
    const t = DM.top && DM.top.me, v = x => t ? x : "…";
    b = `<div class="dmmd">${[0, 1, 2].map(i => `<button class="${DM.mode === i ? "on" : ""}" data-a="dmm${i}">${DMMODE[i]}</button>`).join("")}</div><button class="dmb pri" data-a="dmmake">Создать комнату</button><div class="dmjr"><input id="dmcode" inputmode="numeric" maxlength="4" placeholder="Код комнаты"><button class="dmb" data-a="dmjoin">Войти</button></div><button class="dmb ghost" data-a="dmbot">Волны котов · один</button>
    <div class="dmelo"><div><small>РЕЙТИНГ ЭЛО</small><b>${v(t && t.elo)}</b></div><div><small>МЕСТО</small><b>${v(t && "#" + t.rank)}</b></div><div><small>ПОБЕД / ПОРАЖЕНИЙ</small><b>${v(t && t.w + " / " + t.l)}</b></div><div><small>РЕКОРД ВОЛН (ВДВОЁМ)</small><b>${v(t && t.cw)}</b></div></div><button class="dmb ghost" data-a="dmtop">Таблица лидеров</button><div class="dmerr" id="dmerr"></div>`;
  } else if (s === "top") {
    const tp = (DM.top && DM.top.top) || []; b = `<div class="dmtl">${tp.length ? tp.map((r, i) => `<div class="${r.id === DM.meId ? "me" : ""}"><span>${i + 1}</span><b>${esc(r.n || "Игрок")}</b><em>${r.elo}</em><small>${r.w}/${r.l}</small></div>`).join("") : `<div class="dmsub">Пока никто не сыграл рейтинговый бой</div>`}</div><button class="dmb ghost" data-a="dmtopb">Назад</button>`;
  } else {
    const need = DM.mode === 2 ? 3 : 2, pl = DM.pls || [], slots = [];
    for (let i = 0; i < need; i++) { const p = pl[i]; slots.push(`<div class="dmp ${p ? "" : "wait"}"><img src="${p && p.id === DM.meId ? "/soul.png" : "/cat.png"}" alt=""><span>${p ? esc(p.n) + (p.id === DM.hostId ? " ★" : "") : "Ждём игрока…"}</span>${p ? `<small>ЭЛО ${p.elo}</small>` : ""}</div>`); }
    b = `<div class="dmmn">${DMMODE[DM.mode]}</div><div class="dmcd">${DM.code}</div><div class="dmsub">Код комнаты — скажи его друзьям</div><div class="dmpl">${slots.join("")}</div>` +
      (DM.host ? `<button class="dmb pri" data-a="dmstart" ${pl.length >= need ? "" : "disabled"}>Начать бой</button>` : `<div class="dmsub">Ждём, пока хост начнёт…</div>`) + `<button class="dmb ghost" data-a="dmleave">Выйти из комнаты</button><div class="dmerr" id="dmerr"></div>`;
  }
  L.innerHTML = `<div class="dmbg"><img src="/cat.png" alt=""></div><button class="dmx top" data-a="dmexit">${ic("close", 20)}</button><div class="dmlb"><img class="dmlogo" src="/soul.png" alt=""><div class="dmttl">DOOMSEEK</div><div class="dmst">Душа и Портал</div>${b}</div>`;
}
const dmErr = t => { const e = document.getElementById("dmerr"); if (e) e.textContent = t; };
[0, 1, 2].forEach(i => { A["dmm" + i] = function () { DM.mode = i; dmLobby(); }; });
A.dmtop = function () { DM.ls = "top"; dmLobby(); dmTopLoad(); }; A.dmtopb = function () { DM.ls = "menu"; dmLobby(); };
A.dmmake = async function () { const r = await api("dm_make", {mode: DM.mode}); if (r.error) return dmErr(r.error); DM.code = r.code; DM.mode = r.mode; DM.host = true; DM.pls = []; DM.cur = 0; DM.ls = "room"; dmLobby(); dmPollStart(); };
A.dmjoin = async function () { const c = (document.getElementById("dmcode") || {}).value || ""; if (c.length < 4) return dmErr("Введи 4 цифры"); const r = await api("dm_join", {code: c}); if (r.error) return dmErr(r.error); DM.code = c; DM.mode = r.mode; DM.host = false; DM.pls = []; DM.cur = 0; DM.ls = "room"; dmLobby(); dmPollStart(); };
A.dmstart = async function () { const r = await api("dm_start", {code: DM.code}); if (r.error) dmErr(r.error); };
A.dmleave = async function () { dmPollStop(); if (DM.code) api("dm_leave", {code: DM.code}); DM.code = ""; DM.pls = []; DM.po = {}; DM.ls = "menu"; dmLobby(); dmTopLoad(); };
A.dmbot = function () { DM.bot = true; DM.coop = false; DM.pvp = false; dmBegin(); };
A.dmexit = function () { dmClose(); };
A.dmback = function () { dmEndGame(); DM.nr = true; DM.ls = DM.code ? "room" : "menu"; if (DM.code) { if (DM.host) api("dm_end", {code: DM.code}); dmPollStart(); } dmLobby(); dmTopLoad(); };
function dmClose() {
  if (!DM) return; dmPollStop(); cancelAnimationFrame(DM.raf); if (DM.code) api("dm_leave", {code: DM.code});
  document.removeEventListener("keydown", dmKey); document.removeEventListener("keyup", dmKey); const o = document.getElementById("dm"); if (o) o.remove(); DM = null;
}

// ---- сеть
function dmPollStart() { dmPollStop(); const ms = DM.game ? 160 : 900; DM.poll = setInterval(dmPoll, ms); dmPoll(); }
function dmPollStop() { if (DM) { clearInterval(DM.poll); DM.poll = 0; } }
function dmOut(to, d) { (DM.out || (DM.out = [])).push({to, d}); }
function dmFlush() {
  for (const u in DM.pacc) if (DM.pacc[u] >= 3) { dmOut(+u, {t: "d", d: Math.round(DM.pacc[u]), k: DM.meId}); DM.pacc[u] = 0; }
  for (const i in DM.eacc) { const a = DM.eacc[i]; if (a.d >= 1 || a.g || a.b) { dmOut(DM.hostId, {t: "e", i: +i, d: Math.round(a.d), g: a.g, b: a.b}); delete DM.eacc[i]; } }
  const o = (DM.out || []).slice(0, 16); DM.out = (DM.out || []).slice(16); return o;
}
async function dmPoll() {
  if (!DM || DM.busy || DM.bot || !DM.code) return; DM.busy = true; const code = DM.code, g = DM.game ? DM.g : null; let s = null;
  if (g) {
    s = {x: +g.x.toFixed(2), y: +g.y.toFixed(2), a: +g.a.toFixed(2), hp: Math.round(g.hp), w: g.w, f: g.fired, fx: g.fx > 0 ? 1 : 0, d: g.dead ? 1 : 0, pp: g.P.map(p => p ? [p.cx, p.cy, p.nx, p.ny] : 0)};
    if (DM.coop && DM.host) { s.en = DM.en.map(e => [+e.x.toFixed(2), +e.y.toFixed(2), Math.round(e.hp), e.gas > 0 ? 1 : 0, e.burn > 0 ? 1 : 0, e.dead ? 1 : 0]); s.mh = DM.en[0] ? DM.en[0].mh : 1; s.wv = [DM.wv.n, DM.wv.st === "pre" ? 0 : 1]; }
  }
  const ev = g ? dmFlush() : [];
  const r = await api("dm_poll", {code, s, ev, c: DM.cur}); if (!DM) return; DM.busy = false;
  if (r.gone) { dmPollStop(); DM.code = ""; DM.pls = []; if (DM.game) dmEndGame(); DM.ls = "menu"; dmLobby(); dmErr("Комната закрыта"); return; }
  if (r.error) return;
  DM.cur = r.c; DM.meId = r.me; DM.hostId = r.host; DM.host = r.host === r.me; DM.mode = r.mode; const sig = r.pl.map(p => p.id).join(",") + r.pl.map(p => p.elo).join(","), changed = sig !== DM.sig; DM.sig = sig; DM.pls = r.pl;
  if (r.st === 0) DM.nr = false;
  if (!DM.game) { if (r.st === 1 && !DM.nr) { dmBegin(); return; } if (changed && DM.ls === "room") dmLobby(); return; }
  if (r.st === 0) DM.seen0 = true; else if (r.st === 1) { DM.seen1 = true; if (DM.seen0 && DM.g.over) { dmBegin(); return; } }
  const g2 = DM.g;
  for (const p of r.pl) {
    if (p.id === DM.meId) continue; let o = DM.po[p.id]; if (!o) { const q = DMSP[Math.min(3, r.pl.indexOf(p))]; o = DM.po[p.id] = {pvp: 1, uid: p.id, x: q[0], y: q[1], hp: 100, mh: 100, w: 0, fl: 0, gas: 0, burn: 0, hit: 0}; }
    o.n = p.n; const q = p.s; if (!q) continue; o.tx = q.x; o.ty = q.y; o.a = q.a; o.w = q.w | 0; o.pp = q.pp; if (q.f !== o.lf) { o.lf = q.f; o.fl = .3; } if (q.fx) o.fl = .15; o.hp = q.d ? 0 : q.hp; o.dead2 = q.d;
    if (!DM.coop && (q.d || q.hp <= 0)) dmMark(p.id);
    if (DM.coop && !DM.host && p.id === DM.hostId && q.en) {
      const en = q.en; while (DM.en.length < en.length) DM.en.push({i: DM.en.length, x: 0, y: 0, hp: 0, mh: 1, gas: 0, burn: 0, hit: 0, dead: 1, init: 0}); DM.en.length = en.length;
      en.forEach((a, i) => { const e = DM.en[i]; e.i = i; if (!e.init) { e.init = 1; e.x = a[0]; e.y = a[1]; } e.tx = a[0]; e.ty = a[1]; e.mh = q.mh; e.hp = a[2]; if (a[3]) e.gas = Math.max(e.gas, 1); else e.gas = 0; if (a[4]) e.burn = 1; else e.burn = 0; e.dead = a[5]; });
      const w = q.wv; if (w && w[0] !== DM.wv.n) { DM.wv.n = w[0]; dmMsg("ВОЛНА " + w[0], 1800); dmHap("rigid"); } if (w) DM.wv.st = w[1] ? "fight" : "pre";
    }
  }
  for (const id of Object.keys(DM.po)) if (!r.pl.some(p => p.id === +id)) { if (!DM.coop) dmMark(+id); delete DM.po[id]; }
  for (const e of r.ev || []) {
    const d = e.d; if (!d) continue;
    if (d.t === "d") dmHurt(d.d, d.k || e.f);
    else if (d.t === "x") { if (!DM.coop) dmMark(e.f); }
    else if (d.t === "e" && DM.coop && DM.host) { const en = DM.en[d.i]; if (en && !en.dead) { if (d.g) en.gas = 4; if (d.b) en.burn = 3; dmDmg(en, d.d); } }
    else if (d.t === "h") { dmHeal(d.v, d.rv); }
    else if (d.t === "go" && !g2.over) { DM.ended = true; dmFinish(false, 0, {w: d.w, k: d.k}); }
  }
  if (r.st === 0 && DM.seen1 && !g2.over && !DM.ended) { dmCheckEnd(); if (!DM.ended && !DM.coop) { dmMsg("Бой завершён хостом", 1500); A.dmback(); } else if (DM.coop && !DM.ended) { A.dmback(); } }
}
function dmMark(id) { if (!DM.dd[id]) { DM.dd[id] = 1; DM.dl.push(id); } }
function dmHeal(v, rv) { const g = DM.g; if (!g || g.over) return; if (g.dead) { g.dead = 0; g.hp = rv || 50; dmMsg("Тебя подняли!", 1500); } else g.hp = Math.min(100, g.hp + v); g.ammo = 30; g.fuel = 60; g.gas = 100; dmHud(); }
function dmCheckEnd() {
  if (!DM || !DM.pvp || DM.ended || !DM.game || DM.g.over) return; const ids = DM.pls.map(p => p.id); if (ids.length < 2) { if (DM.t0 && performance.now() - DM.t0 > 3000) { /* все вышли */ } }
  const alive = ids.filter(id => !DM.dd[id]); if (alive.length > 1) return; DM.ended = true;
  const w = alive[0]; let rank = w ? [w] : []; for (const id of DM.dl.slice().reverse()) if (ids.includes(id) && !rank.includes(id)) rank.push(id); for (const id of ids) if (!rank.includes(id)) rank.push(id);
  const place = rank.indexOf(DM.meId) + 1; if (rank[0] === DM.meId || (!w && rank[0] === DM.meId)) api("dm_result", {code: DM.code, rank});
  dmFinish(place === 1, place);
}
function dmCoopCheck() {
  if (!DM.coop || !DM.host || DM.ended || DM.g.over) return; if (!DM.g.dead) return; for (const id in DM.po) { const p = DM.po[id]; if (p.hp > 0 && !p.dead2) return; }
  DM.ended = true; const w = DM.wv.n, k = DM.g.kills; dmOut(0, {t: "go", w, k}); api("dm_result", {code: DM.code, wave: w}); dmPoll(); dmFinish(false, 0, {w, k});
}

const DMWN = ["ПЛАЗМА", "ПОРТАЛ", "ЗАЖИГАЛКА", "ГАЗ. БАЛОНЧИК"];
const dmBest = () => { try { return +localStorage.getItem("md_dm_best") || 0; } catch (e) { return 0; } };


function dmEn() { if (DM.bot || DM.coop) return DM.en; const o = []; for (const id in DM.po) { const p = DM.po[id]; if (!DM.dd[id] && p.hp > 0) o.push(p); } return o; }
function dmAllies() { if (!DM.coop) return []; const o = []; for (const id in DM.po) { const p = DM.po[id]; if (p.hp > 0 && !p.dead2) o.push(p); } return o; }
function dmBegin() {
  const L = document.getElementById("dml"), G = document.getElementById("dmg"); L.style.display = "none"; G.style.display = "block"; DM.game = true;
  const solo = DM.bot, pls = solo ? [{id: 0, elo: 0}] : DM.pls, idx = Math.max(0, pls.findIndex(p => p.id === DM.meId)), sp = DMSP[idx % 4];
  DM.coop = !solo && DM.mode === 1; DM.pvp = !solo && DM.mode !== 1;
  DM.g = {x: sp[0], y: sp[1], a: sp[2], hp: 100, w: 0, ammo: 30, fuel: 60, gas: 100, cd: 0, fired: 0, P: [null, null], pk: 0, tp: 0, over: false, dead: 0, rec: 0, flash: 0, hit: 0, joy: null, look: null, jx: 0, jy: 0, fire: false, t: 0, bob: 0, kills: 0, fx: 0, fxk: 0, hapt: 0};
  DM.po = {}; if (!solo) pls.forEach((p, i) => { if (p.id !== DM.meId) { const q = DMSP[i % 4]; DM.po[p.id] = {pvp: 1, uid: p.id, n: p.n, x: q[0], y: q[1], hp: 100, mh: 100, w: 0, fl: 0, gas: 0, burn: 0, hit: 0}; } });
  DM.dd = {}; DM.dl = []; DM.ended = false; DM.pacc = {}; DM.eacc = {}; DM.out = []; DM.en = []; DM.boom = []; DM.seen0 = false; DM.seen1 = false; DM.lastN = -1; DM.lastTx = ""; DM.t0 = performance.now(); DM.eloB = (pls[idx] && pls[idx].elo) || 0;
  DM.wv = {n: 0, st: "pre", t: 1.8};
  const cv = document.getElementById("dmc"), W = 280, H = Math.min(640, Math.round(W * innerHeight / innerWidth)); cv.width = W; cv.height = H; DM.W = W; DM.H = H; DM.ctx = cv.getContext("2d"); DM.z = new Float32Array(W);
  document.getElementById("dmres").classList.remove("on");
  dmBind(); dmHud(); dmMsg(solo || DM.coop ? "ВОЛНА 1" : "Бой! " + (DM.mode === 2 ? "Каждый сам за себя" : "Убей противника"), 1800);
  if (!solo) dmPollStart();
  DM.last = performance.now(); cancelAnimationFrame(DM.raf); DM.raf = requestAnimationFrame(dmLoop);
}
function dmHud() {
  const g = DM.g, w = g.w; document.getElementById("dmhp").textContent = Math.max(0, Math.ceil(g.hp));
  const si = document.getElementById("dmsi"); si.style.animationDuration = (0.35 + Math.max(0, g.hp) / 100 * 0.95).toFixed(2) + "s"; si.style.filter = g.hp < 35 ? "hue-rotate(150deg) saturate(2)" : "";
  document.getElementById("dmam").textContent = w === 0 ? Math.floor(g.ammo) : w === 2 ? Math.floor(g.fuel) : w === 3 ? Math.floor(g.gas) : "∞";
  document.getElementById("dmwn").textContent = w === 1 ? (g.pk ? "ПОРТАЛ · ОРАНЖ" : "ПОРТАЛ · СИНИЙ") : DMWN[w];
  let fr, tx;
  if (DM.bot || DM.coop) { let hp = 0, mh = 0, n = 0; for (const e of DM.en) { mh += e.mh; if (!e.dead) { hp += Math.max(0, e.hp); n++; } } fr = mh ? hp / mh : 0; tx = DM.wv.st === "pre" ? "Волна " + (DM.wv.n + 1) : "Волна " + DM.wv.n + " · врагов " + n; if (DM.coop) { const al = Object.values(DM.po).filter(p => p.hp > 0 && !p.dead2).length; tx += " · напарник " + (al ? "жив" : "упал"); } }
  else { const o = Object.values(DM.po).filter(p => !DM.dd[p.uid]); fr = o.length ? o.reduce((a, p) => a + Math.max(0, p.hp), 0) / (o.length * 100) : 0; tx = o.length ? o.map(p => (p.n || "Игрок") + " " + Math.max(0, Math.ceil(p.hp))).join(" · ") : "Все повержены"; }
  document.getElementById("dmoh").style.width = fr * 100 + "%"; if (tx && DM.lastTx !== tx) { DM.lastTx = tx; document.getElementById("dmon").textContent = tx; }
}
function dmDmg(e, d, fx) {
  if (e.pvp) { e.hp = Math.max(0, e.hp - d); e.hit = .15; DM.pacc[e.uid] = (DM.pacc[e.uid] || 0) + d; return; }
  if (e.dead) return; e.hp -= d; e.hit = .12;
  if (DM.coop && !DM.host) { const a = DM.eacc[e.i] || (DM.eacc[e.i] = {d: 0, g: 0, b: 0}); a.d += d; if (fx === "g") a.g = 1; if (fx === "b") a.b = 1; }
  if (e.hp <= 0) { e.dead = 1; if (!DM.coop || DM.host) DM.g.kills++; DM.boom.push({x: e.x, y: e.y, t: .5}); dmHap("medium"); }
}

function dmEndGame() { if (!DM) return; DM.game = false; cancelAnimationFrame(DM.raf); document.getElementById("dml").style.display = ""; document.getElementById("dmg").style.display = "none"; DM.bot = false; }
function dmMsg(t, ms) { const m = document.getElementById("dmmsg"); if (!m) return; m.textContent = t; m.classList.add("on"); clearTimeout(DM.mt); DM.mt = setTimeout(() => m.classList.remove("on"), ms || 1200); }
function dmSwap() { if (!DM || !DM.game || DM.g.over) return; DM.g.w = (DM.g.w + 1) % 4; DM.g.rec = 0; dmHap("light"); dmHud(); }
function dmFire() {
  const g = DM.g; if (g.over || g.cd > 0) return; const dx = Math.cos(g.a), dy = Math.sin(g.a);
  if (g.w === 0) {
    if (g.ammo < 1) { g.cd = .2; dmMsg("Нет патронов", 500); dmHap("soft"); return; }
    g.ammo -= 1; g.cd = .22; g.rec = 1; g.fired++; g.flash = .08; dmHap("light");
    const wall = dmCast(g.x, g.y, dx, dy).d; let best = null, bt = 1e9;
    for (const e of dmEn()) { if (e.dead) continue; const ex = e.x - g.x, ey = e.y - g.y, t = ex * dx + ey * dy, pe = Math.abs(ex * dy - ey * dx); if (t > 0 && t < wall && pe < .34 && t < bt) { bt = t; best = e; } }
    if (best) { dmDmg(best, 14); dmHap("medium"); }
  } else if (g.w === 1) {
    const h = dmCast(g.x, g.y, dx, dy); g.cd = .35; g.rec = 1; g.fired++;
    if (h.d < 47) { const k = g.pk; if (g.P[1 - k] && g.P[1 - k].cx === h.mx && g.P[1 - k].cy === h.my && g.P[1 - k].nx === h.nx && g.P[1 - k].ny === h.ny) g.P[1 - k] = null; g.P[k] = {k, cx: h.mx, cy: h.my, nx: h.nx, ny: h.ny}; g.pk ^= 1; dmHap("medium"); dmHud(); }
  }
}
// огнемётное: зажигалка (w2) и газовый баллончик (w3)
function dmCone(dt) {
  const g = DM.g, w = g.w, key = w === 2 ? "fuel" : "gas";
  if (g[key] <= 0) { if (!g.mt || g.t - g.mt > 1) { g.mt = g.t; dmMsg(w === 2 ? "Нет топлива" : "Баллончик пуст", 600); } g.fx = 0; return; }
  g[key] = Math.max(0, g[key] - dt * (w === 2 ? 20 : 25)); g.fx = .12; g.fxk = w; g.rec = .3; g.hapt -= dt; if (g.hapt <= 0) { g.hapt = .16; dmHap("soft"); }
  const R = w === 2 ? 2.7 : 3.7, half = w === 2 ? .32 : .4;
  for (const e of dmEn()) {
    if (e.dead) continue; const ex = e.x - g.x, ey = e.y - g.y, d = Math.hypot(ex, ey); if (d > R || d < .01) continue;
    const da = Math.atan2(Math.sin(Math.atan2(ey, ex) - g.a), Math.cos(Math.atan2(ey, ex) - g.a)); if (Math.abs(da) > half + .25 / d) continue; if (dmCast(g.x, g.y, ex / d, ey / d).d < d - .2) continue;
    if (w === 3) { e.gas = 4; dmDmg(e, 9 * dt, "g"); }
    else {
      if (e.gas > 0 && !e.pvp && e.mh) { e.gas = 0; dmDmg(e, 38); DM.boom.push({x: e.x, y: e.y, t: .5, big: 1}); dmMsg("ВЗРЫВ!", 700); dmHap("heavy"); for (const o of (DM.bot || DM.coop ? DM.en : [])) if (o !== e && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 2) { dmDmg(o, 20); o.burn = 3; } }
            e.burn = 3; dmDmg(e, 26 * dt, "b");
    }
  }
}

function dmTargets() { const g = DM.g, t = []; if (!g.dead) t.push({x: g.x, y: g.y, me: 1}); if (DM.coop) for (const id in DM.po) { const p = DM.po[id]; if (p.hp > 0 && !p.dead2) t.push({x: p.x, y: p.y, uid: p.uid}); } return t; }
function dmWaveStart(n) {
  const g = DM.g, cnt = Math.min(18, 2 + n + (DM.coop ? Math.ceil(n / 2) : 0)), hp = Math.min(170, 24 + n * 7), sp = Math.min(2.6, 1.15 + n * .08), ps = [{x: g.x, y: g.y}].concat(Object.values(DM.po)); DM.en = []; let tries = 0;
  while (DM.en.length < cnt && tries++ < 800) {
    const x = 1 + Math.random() * 14, y = 1 + Math.random() * 14; if (dmSolid(x, y) || ps.some(p => Math.hypot(x - p.x, y - p.y) < 6)) continue; if (DM.en.some(o => Math.hypot(o.x - x, o.y - y) < 1.1)) continue;
    DM.en.push({i: DM.en.length, x, y, hp, mh: hp, sp: sp * (.85 + Math.random() * .3), cd: 1 + Math.random() * 2, gas: 0, burn: 0, hit: 0, dead: 0});
  }
  DM.wv.n = n; DM.wv.st = "fight"; dmMsg("ВОЛНА " + n + " · " + DM.en.length + " котов", 1800); dmHap("rigid"); dmHud();
}
function dmBot(dt) {
  const g = DM.g, W = DM.wv; if (g.over) return;
  if (W.st === "pre") { W.t -= dt; if (W.t <= 0) dmWaveStart(W.n + 1); return; }
  let alive = 0; const dmgp = Math.min(10, 4 + (W.n >> 1)), tg = dmTargets(); if (!tg.length) { dmCoopCheck(); return; }
  for (const e of DM.en) {
    if (e.dead) continue; alive++;
    if (e.hit > 0) e.hit -= dt;
    if (e.burn > 0) { e.burn -= dt; dmDmg(e, 6 * dt); } if (e.gas > 0) { e.gas -= dt; dmDmg(e, 1.5 * dt); } if (e.dead) { alive--; continue; }
    let t = tg[0], bd = 1e9; for (const q of tg) { const dd = Math.hypot(q.x - e.x, q.y - e.y); if (dd < bd) { bd = dd; t = q; } }
    const dx = t.x - e.x, dy = t.y - e.y, d = Math.hypot(dx, dy) || 1, sl = e.gas > 0 ? .5 : 1, st = Math.sin(performance.now() / 700 + e.sp * 9) * .5;
    if (d > 2.6) dmMove(e, (dx / d - dy / d * st) * e.sp * sl * dt, (dy / d + dx / d * st) * e.sp * sl * dt); else if (d < 1.5) dmMove(e, -dx / d * 1.1 * dt, -dy / d * 1.1 * dt);
    for (const o of DM.en) if (o !== e && !o.dead) { const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy); if (od < .55 && od > .001) dmMove(e, ox / od * .8 * dt, oy / od * .8 * dt); }
    e.cd -= dt * sl; if (e.cd <= 0) { const w = dmCast(e.x, e.y, dx / d, dy / d).d; if (w > d - .3 && d < 8) { e.cd = 1.3 + Math.random() * .9; if (Math.random() < .5) { if (t.me) dmHurt(dmgp); else dmOut(t.uid, {t: "d", d: dmgp}); } } else e.cd = .35; }
  }
  if (!alive && !g.over) {
    W.st = "pre"; W.t = 3.2; const msg = "Волна " + W.n + " пройдена! +25 HP";
    if (DM.coop) { dmOut(0, {t: "h", v: 25, rv: 50}); } dmHeal(25, 50); dmMsg(msg, 2200); dmHap("ok");
  }
}
function dmHurt(d, from) {
  const g = DM.g; if (!g || g.over || g.dead) return; if (from) DM.lastK = from; g.hp -= d; g.hit = .3; dmHap("heavy"); const e = document.getElementById("dmdmg"); e.classList.remove("on"); void e.offsetWidth; e.classList.add("on"); dmHud();
  if (g.hp <= 0) {
    g.hp = 0; dmHud(); if (DM.bot) { dmFinish(false); return; }
    g.dead = 1; g.fire = false; if (!DM.coop) dmMark(DM.meId); dmOut(0, {t: "x", k: DM.lastK || 0}); dmMsg(DM.coop ? "Ты упал — жди следующую волну" : "Ты выбыл", 3000); dmPoll(); if (DM.coop) dmCoopCheck(); else dmCheckEnd();
  }
}
function dmFinish(win, place, info) {
  const g = DM.g; if (g.over) return; g.over = true; g.fire = false; dmHap(win ? "ok" : "err"); let sub, tt = win ? "ПОБЕДА" : "ТЫ ПРОИГРАЛ", btn;
  if (DM.bot) { const b = Math.max(dmBest(), DM.wv.n - (DM.wv.st === "fight" ? 1 : 0)); try { localStorage.setItem("md_dm_best", b); } catch (e) {} sub = `Волна ${DM.wv.n} · убито котов: ${g.kills}<br>Рекорд: волна ${b}`; tt = "КОНЕЦ"; btn = [["dmbot", "Ещё раз"], ["dmback", "В меню"]]; }
  else if (DM.coop) { tt = "КОНЕЦ"; sub = `Волна ${(info && info.w) || DM.wv.n}${info && info.k != null ? " · убито котов (хост): " + info.k : ""}<br>Вы продержались вдвоём`; btn = [["dmback", "В лобби"], ["dmexit", "Выйти"]]; }
  else { tt = place === 1 ? "ПОБЕДА" : (DM.mode === 2 ? place + " МЕСТО" : "ПОРАЖЕНИЕ"); sub = `<span id="dmeloo">Считаем рейтинг ЭЛО…</span>`; btn = [["dmback", "В лобби"], ["dmexit", "Выйти"]]; dmEloShow(0); }
  const r = document.getElementById("dmres"); r.innerHTML = `<div class="dmrc"><div class="dmrt ${win ? "w" : "l"}">${tt}</div><div class="dmsub">${sub}</div><button class="dmb pri" data-a="${btn[0][0]}">${btn[0][1]}</button><button class="dmb ghost" data-a="${btn[1][0]}">${btn[1][1]}</button></div>`; r.classList.add("on");
}
function dmEloShow(n) { setTimeout(async () => { if (!DM) return; const r = await api("dm_top", {}); const e = document.getElementById("dmeloo"); if (!e || !r || r.error) return; const d = r.me.elo - DM.eloB; if (d !== 0 || n >= 3) { DM.top = r; e.textContent = d === 0 ? "ЭЛО " + r.me.elo + " (без изменений)" : "ЭЛО " + r.me.elo + " (" + (d > 0 ? "+" : "") + d + ")"; } else dmEloShow(n + 1); }, 1600); }
function dmLoop(now) {
  if (!DM || !DM.game) return; DM.raf = requestAnimationFrame(dmLoop); const dt = Math.min(.05, (now - DM.last) / 1000); DM.last = now; if (document.hidden) return;
  const g = DM.g, k = DM.keys;
  if (!g.over) {
    g.t += dt;
    if (!g.dead) {
      let fx = g.jy * -1, sx = g.jx; if (k.KeyW) fx += 1; if (k.KeyS) fx -= 1; if (k.KeyD) sx += 1; if (k.KeyA) sx -= 1; if (k.ArrowLeft) g.a -= 2.2 * dt; if (k.ArrowRight) g.a += 2.2 * dt;
      const m = Math.hypot(fx, sx); if (m > 1) { fx /= m; sx /= m; }
      const sp = 3.1 * dt, cx = Math.cos(g.a), cy = Math.sin(g.a), mvx = (cx * fx - cy * sx) * sp, mvy = (cy * fx + cx * sx) * sp;
      dmMove(g, mvx, mvy); g.bob += Math.hypot(mvx, mvy) * 9;
      g.tp -= dt; if (g.tp <= 0) for (let i = 0; i < 2; i++) {
        const p = g.P[i], q = g.P[1 - i]; if (!p || !q) continue; const wx = p.cx + .5 + p.nx * .5, wy = p.cy + .5 + p.ny * .5, dx = g.x - wx, dy = g.y - wy, al = dx * p.nx + dy * p.ny, lat = Math.abs(dx * -p.ny + dy * p.nx);
        if (al < .36 && al > -.2 && lat < .46 && (mvx * -p.nx + mvy * -p.ny) > 0) { g.a += Math.atan2(q.ny, q.nx) - Math.atan2(-p.ny, -p.nx); g.x = q.cx + .5 + q.nx * .62; g.y = q.cy + .5 + q.ny * .62; g.tp = .5; dmHap("rigid"); break; }
      }
      g.cd -= dt; if (g.rec > 0) g.rec -= dt * 6; if (g.flash > 0) g.flash -= dt; if (g.fx > 0) g.fx -= dt;
      g.ammo = Math.min(30, g.ammo + dt * 1.2); if (g.w !== 2 || !g.fx) g.fuel = Math.min(60, g.fuel + dt * 6); if (g.w !== 3 || !g.fx) g.gas = Math.min(100, g.gas + dt * 5);
      const fire = g.fire || k.Space;
      if (fire && g.w >= 2) dmCone(dt); else { if (fire && g.cd <= 0) dmFire(); if (g.fx <= 0) g.hapt = 0; }
      const sig = Math.floor(g.ammo) + "," + Math.floor(g.fuel) + "," + Math.floor(g.gas); if (sig !== g.sig) { g.sig = sig; dmHud(); }
    }
    if (g.hit > 0) g.hit -= dt;
    if (DM.bot || (DM.coop && DM.host)) dmBot(dt);
    for (const id in DM.po) { const o = DM.po[id]; if (o.tx !== undefined) { o.x += (o.tx - o.x) * Math.min(1, dt * 12); o.y += (o.ty - o.y) * Math.min(1, dt * 12); } if (o.hit > 0) o.hit -= dt; if (!DM.coop && o.hp <= 0 && !DM.dd[id]) { o.z = (o.z || 0) + dt; if (o.z > .6) dmMark(+id); } }
    if (DM.coop && !DM.host) for (const e of DM.en) { if (e.tx !== undefined) { e.x += (e.tx - e.x) * Math.min(1, dt * 10); e.y += (e.ty - e.y) * Math.min(1, dt * 10); } if (e.hit > 0) e.hit -= dt; }
    if (DM.pvp) dmCheckEnd(); else if (DM.coop && DM.host) dmCoopCheck();
    const n = DM.en.length ? DM.en.filter(e => !e.dead).length : -1; if (n !== DM.lastN) { DM.lastN = n; dmHud(); }
    if (DM.pvp && ((g.t * 4) | 0) !== DM.hq) { DM.hq = (g.t * 4) | 0; dmHud(); }
  }
  for (const b of DM.boom) b.t -= dt; DM.boom = DM.boom.filter(b => b.t > 0);
  dmDraw();
}

function dmBind() {
  const G = document.getElementById("dmg"); if (G.__b) return; G.__b = 1;
  G.addEventListener("pointerdown", e => {
    if (!DM || !DM.game || e.target.closest("button")) return; const g = DM.g;
    if (e.clientX < innerWidth * .45 && !g.joy) g.joy = {id: e.pointerId, x: e.clientX, y: e.clientY}; else if (!g.look) g.look = {id: e.pointerId, x: e.clientX};
  });
  G.addEventListener("pointermove", e => {
    if (!DM || !DM.game) return; const g = DM.g;
    if (g.joy && g.joy.id === e.pointerId) { const dx = e.clientX - g.joy.x, dy = e.clientY - g.joy.y, m = Math.hypot(dx, dy) || 1, k = Math.min(1, m / 50); g.jx = dx / m * k; g.jy = dy / m * k; }
    else if (g.look && g.look.id === e.pointerId) { g.a += (e.clientX - g.look.x) * .0065; g.look.x = e.clientX; }
  });
  const up = e => { if (!DM || !DM.game) return; const g = DM.g; if (g.joy && g.joy.id === e.pointerId) { g.joy = null; g.jx = g.jy = 0; } if (g.look && g.look.id === e.pointerId) g.look = null; };
  G.addEventListener("pointerup", up); G.addEventListener("pointercancel", up);
  const f = document.getElementById("dmfire"); f.addEventListener("pointerdown", e => { e.stopPropagation(); if (DM && DM.game) DM.g.fire = true; }); ["pointerup", "pointercancel", "pointerleave"].forEach(n => f.addEventListener(n, () => { if (DM && DM.game) DM.g.fire = false; }));
  document.getElementById("dmswap").addEventListener("pointerdown", e => { e.stopPropagation(); dmSwap(); });
}
// ---- рендер
function dmDraw() {
  const c = DM.ctx, W = DM.W, H = DM.H, g = DM.g, hh = H / 2 + Math.sin(g.bob) * 2.2, proj = W * .78;
  let gr = DM.gr; if (!gr || DM.grH !== H) { gr = DM.gr = {c: c.createLinearGradient(0, 0, 0, H / 2), f: c.createLinearGradient(0, H / 2, 0, H)}; gr.c.addColorStop(0, "#0d0606"); gr.c.addColorStop(1, "#2a1410"); gr.f.addColorStop(0, "#1a1512"); gr.f.addColorStop(1, "#3a2c22"); DM.grH = H; }
  c.fillStyle = gr.c; c.fillRect(0, 0, W, H / 2); c.fillStyle = gr.f; c.fillRect(0, H / 2, W, H / 2);
  const dx = Math.cos(g.a), dy = Math.sin(g.a), px = -dy * .66, py = dx * .66, pul = .6 + .4 * Math.sin(performance.now() / 160);
  const pts = []; for (let i = 0; i < 2; i++) if (g.P[i]) pts.push({k: i, p: g.P[i], me: 1});
  if (DM.netP) for (let i = 0; i < 2; i++) if (DM.netP[i]) pts.push({k: i, p: {cx: DM.netP[i][0], cy: DM.netP[i][1], nx: DM.netP[i][2], ny: DM.netP[i][3]}, me: 0});
  const COL = [["#22a6ff", "#bfe6ff"], ["#ff8a1f", "#ffe0b0"]];
  for (let i = 0; i < W; i++) {
    const cx = 2 * i / W - 1, rx = dx + px * cx, ry = dy + py * cx, h = dmCast(g.x, g.y, rx, ry); DM.z[i] = h.d;
    const lh = proj / Math.max(.05, h.d), y0 = hh - lh / 2, f = 1 / (1 + h.d * h.d * .05) * (h.side ? .72 : 1);
    c.fillStyle = `rgb(${150 * f | 0},${108 * f | 0},${92 * f | 0})`; c.fillRect(i, y0, 1, lh);
    c.fillStyle = `rgba(0,0,0,.35)`; for (let r = 1; r < 4; r++) c.fillRect(i, y0 + lh * r / 4, 1, Math.max(1, lh / 60));
    for (let r = 0; r < 4; r++) { const j = (h.u * 3 + (r & 1) * .5) % 1; if (j < .045) c.fillRect(i, y0 + lh * r / 4, 1, lh / 4); }
    for (const q of pts) if (q.p.cx === h.mx && q.p.cy === h.my && q.p.nx === h.nx && q.p.ny === h.ny) {
      const du = (h.u - .5) / .3; if (Math.abs(du) < 1) {
        const e = Math.sqrt(1 - du * du), a = lh * .46 * e; c.fillStyle = COL[q.k][1]; c.globalAlpha = .65 + .35 * pul; c.fillRect(i, hh - a, 1, a * 2);
        if (Math.abs(du) < .8) { const b = lh * .38 * Math.sqrt(1 - (du / .8) * (du / .8)); c.globalAlpha = 1; c.fillStyle = COL[q.k][0]; c.fillRect(i, hh - b, 1, b * 2); }
        c.globalAlpha = 1;
      }
    }
  }
  // враги и вспышки (от дальних к ближним)
  const inv = 1 / (px * dy - dx * py), spr = [], tf = (x, y) => { const ox = x - g.x, oy = y - g.y; return {tx: inv * (dy * ox - dx * oy), ty: inv * (-py * ox + px * oy)}; };
  for (const e of dmEn()) if (!e.dead) spr.push({e, ...tf(e.x, e.y)}); for (const e of dmAllies()) spr.push({e, al: 1, ...tf(e.x, e.y)});
  for (const b of DM.boom) spr.push({b, ...tf(b.x, b.y)});
  spr.sort((a, b) => b.ty - a.ty);
  const img = DM.img, iw = img.naturalWidth || 1, ih = img.naturalHeight || 1;
  for (const s of spr) {
    if (s.ty <= .15) continue; const sxm = W / 2 * (1 + s.tx / s.ty), lh = proj / s.ty;
    if (s.b) { const r = lh * (s.b.big ? .8 : .45) * (1.2 - s.b.t), cy = hh + lh * .1; c.globalAlpha = Math.min(1, s.b.t * 2.2); const gg = c.createRadialGradient(sxm, cy, 0, sxm, cy, r); gg.addColorStop(0, "#fff7c0"); gg.addColorStop(.5, "#ff9a2a"); gg.addColorStop(1, "rgba(255,60,0,0)"); c.fillStyle = gg; c.beginPath(); c.arc(sxm, cy, r, 0, 6.3); c.fill(); c.globalAlpha = 1; continue; }
    const e = s.e, mel = e.pvp && DM.mel && DM.mel.complete && DM.mel.naturalWidth > 1, im = mel ? DM.mel : img, fw = mel ? im.naturalWidth / 4 : iw, fh = mel ? im.naturalHeight : ih, fr = mel ? (e.hit > 0 ? 0 : (e.fl > 0 ? 1 : (e.hp < 35 ? 3 : 2))) : 0;
    if (e.fl > 0) e.fl -= 1 / 60;
    const sh = lh * (mel ? .8 : .85), sw = sh * (fw / fh), yb = hh + lh / 2, y = yb - sh, x0 = Math.floor(sxm - sw / 2), hit = e.hit > 0;
    if (im.complete && im.naturalWidth > 1) for (let i = Math.max(0, x0); i < Math.min(W, x0 + sw); i++) if (DM.z[i] > s.ty) { c.drawImage(im, fr * fw + (i - x0) / sw * fw, 0, Math.max(1, fw / sw), fh, i, y, 1, sh); if (hit) { c.fillStyle = "rgba(255,40,40,.35)"; c.fillRect(i, y, 1, sh); } }
    if (e.gas > 0) { c.fillStyle = "rgba(120,255,140,.28)"; c.beginPath(); c.ellipse(sxm, y + sh * .55, sw * .42, sh * .5, 0, 0, 6.3); c.fill(); }
    if (e.burn > 0) { const t = performance.now() / 90; for (let j = 0; j < 4; j++) { c.fillStyle = j & 1 ? "rgba(255,210,60,.8)" : "rgba(255,110,20,.8)"; c.beginPath(); c.arc(sxm + Math.sin(t + j * 2) * sw * .25, y + sh * (.25 + .2 * j / 4) - Math.abs(Math.sin(t * .7 + j)) * sh * .15, Math.max(1.5, sh * .09), 0, 6.3); c.fill(); } }
    if (e.pvp && s.ty < 14 && DM.z[Math.max(0, Math.min(W - 1, Math.round(sxm)))] > s.ty) { const u = sh / 90, wx = sxm + sw * .2, wy = y + sh * .66, w = e.w | 0; c.save(); c.translate(wx, wy); c.scale(u, u); dmWeaponIcon(c, w, e.fl > 0); c.restore(); }
    if (e.pvp && e.n && s.ty < 12) { c.fillStyle = s.al ? "#7ce0ff" : "#fff"; c.font = "bold 8px sans-serif"; c.textAlign = "center"; c.fillText(e.n, sxm, y - 9); }
    if (s.ty < 12) { const bw = Math.max(10, sw * .6); c.fillStyle = "rgba(0,0,0,.55)"; c.fillRect(sxm - bw / 2, y - 5, bw, 3); c.fillStyle = s.al ? "#4aa8ff" : e.hp / e.mh > .4 ? "#4cd964" : "#ff453a"; c.fillRect(sxm - bw / 2, y - 5, bw * Math.max(0, e.hp / e.mh), 3); }
  }
  // мини-карта
  { const cs = 3, mx0 = W - 52, my0 = 24; c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(mx0 - 2, my0 - 2, DMN * cs + 4, DMN * cs + 4); c.fillStyle = "rgba(190,140,120,.7)"; for (let y = 0; y < DMN; y++) for (let x = 0; x < DMN; x++) if (DMAP[y][x] === "#") c.fillRect(mx0 + x * cs, my0 + y * cs, cs, cs);
    c.fillStyle = "#ff453a"; for (const e of dmEn()) if (!e.dead) c.fillRect(mx0 + e.x * cs - 1, my0 + e.y * cs - 1, 3, 3); c.fillStyle = "#4cd964"; for (const e of dmAllies()) c.fillRect(mx0 + e.x * cs - 1, my0 + e.y * cs - 1, 3, 3);
    c.fillStyle = "#5ac8fa"; c.fillRect(mx0 + g.x * cs - 1.5, my0 + g.y * cs - 1.5, 3, 3); c.strokeStyle = "#5ac8fa"; c.beginPath(); c.moveTo(mx0 + g.x * cs, my0 + g.y * cs); c.lineTo(mx0 + (g.x + dx * 1.6) * cs, my0 + (g.y + dy * 1.6) * cs); c.stroke(); }
  // эффекты струи
  if (g.fx > 0 && g.w >= 2) { const gas = g.w === 3, bx = W / 2, by = H - 60; for (let j = 0; j < 22; j++) { const t = Math.random(), r = 4 + t * (gas ? 26 : 20), xx = bx + (Math.random() - .5) * t * (gas ? 150 : 110), yy = by - t * (H * .45); c.globalAlpha = (1 - t) * .75; c.fillStyle = gas ? (j & 1 ? "#cfe9d6" : "#7ee08f") : (j % 3 ? "#ff8a1f" : "#ffe27a"); c.beginPath(); c.arc(xx, yy, r, 0, 6.3); c.fill(); } c.globalAlpha = 1; }
  // оружие
  const bx = W / 2 + Math.cos(g.bob * .5) * 4, by = H - 6 + g.rec * 10 + Math.abs(Math.sin(g.bob)) * 3;
  if (g.w === 0) { c.fillStyle = "#2a2d34"; c.beginPath(); c.moveTo(bx - 26, by); c.lineTo(bx - 10, by - 60); c.lineTo(bx + 10, by - 60); c.lineTo(bx + 26, by); c.fill(); c.fillStyle = "#c63030"; c.fillRect(bx - 5, by - 66, 10, 12); c.fillStyle = "#555b66"; c.fillRect(bx - 14, by - 30, 28, 8); if (g.flash > 0) { c.fillStyle = "#ffd36a"; c.beginPath(); c.arc(bx, by - 74, 14, 0, 6.3); c.fill(); } }
  else if (g.w === 1) { const cc = COL[g.pk][0]; c.fillStyle = "#e7ecf2"; c.beginPath(); c.moveTo(bx - 30, by); c.lineTo(bx - 14, by - 54); c.lineTo(bx + 14, by - 54); c.lineTo(bx + 30, by); c.fill(); c.fillStyle = "#9aa3ad"; c.fillRect(bx - 18, by - 28, 36, 10); c.fillStyle = cc; c.shadowColor = cc; c.shadowBlur = 14; c.beginPath(); c.arc(bx, by - 58, 9, 0, 6.3); c.fill(); c.shadowBlur = 0; }
  else if (g.w === 2) { c.fillStyle = "#b9c0c9"; c.fillRect(bx - 16, by - 52, 32, 52); c.fillStyle = "#8d96a1"; c.fillRect(bx - 16, by - 52, 32, 6); c.fillRect(bx - 16, by - 26, 32, 3); c.fillStyle = "#6f7782"; c.fillRect(bx - 7, by - 60, 14, 10); c.fillStyle = "#3c4048"; c.fillRect(bx - 3, by - 66, 6, 8); c.fillStyle = g.fx > 0 ? "#ffcf4a" : "rgba(255,160,40,.0)"; if (g.fx > 0) { c.beginPath(); c.ellipse(bx, by - 78, 6, 14, 0, 0, 6.3); c.fill(); } }
  else { c.fillStyle = "#d83a3a"; c.fillRect(bx - 18, by - 60, 36, 60); c.fillStyle = "#f2f2f2"; c.fillRect(bx - 18, by - 38, 36, 12); c.fillStyle = "#9aa3ad"; c.fillRect(bx - 18, by - 66, 36, 8); c.fillStyle = "#2a2d34"; c.fillRect(bx - 5, by - 76, 10, 12); c.fillStyle = "#888"; c.fillRect(bx - 2, by - 82, 4, 8); }
  if (g.hit > 0) { c.fillStyle = `rgba(200,0,0,${g.hit})`; c.fillRect(0, 0, W, H); }
  if (g.dead) { c.fillStyle = "rgba(0,0,0,.4)"; c.fillRect(0, 0, W, H); }
}

function dmWeaponIcon(c, w, fire) {
  if (w === 0) { c.fillStyle = "#2a2d34"; c.fillRect(-4, -8, 38, 14); c.fillStyle = "#555b66"; c.fillRect(-4, 4, 12, 14); c.fillStyle = "#c63030"; c.fillRect(30, -6, 8, 10); if (fire) { c.fillStyle = "#ffd36a"; c.beginPath(); c.arc(42, -1, 8, 0, 6.3); c.fill(); } }
  else if (w === 1) { c.fillStyle = "#e7ecf2"; c.fillRect(-4, -8, 36, 14); c.fillStyle = "#9aa3ad"; c.fillRect(-4, 4, 12, 12); c.fillStyle = "#22a6ff"; c.beginPath(); c.arc(34, -1, 7, 0, 6.3); c.fill(); }
  else if (w === 2) { c.fillStyle = "#b9c0c9"; c.fillRect(0, -8, 16, 24); c.fillStyle = "#8d96a1"; c.fillRect(0, -8, 16, 4); c.fillStyle = "#3c4048"; c.fillRect(5, -14, 6, 7); if (fire) { c.fillStyle = "#ff8a1f"; c.beginPath(); c.ellipse(8, -26, 8, 16, 0, 0, 6.3); c.fill(); c.fillStyle = "#ffe27a"; c.beginPath(); c.ellipse(8, -22, 4, 9, 0, 0, 6.3); c.fill(); } }
  else { c.fillStyle = "#d83a3a"; c.fillRect(0, -10, 16, 28); c.fillStyle = "#f2f2f2"; c.fillRect(0, 0, 16, 6); c.fillStyle = "#9aa3ad"; c.fillRect(0, -12, 16, 4); c.fillStyle = "#2a2d34"; c.fillRect(5, -18, 6, 7); if (fire) { c.fillStyle = "rgba(160,255,170,.7)"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(8 + i * 8, -22 - i * 6, 6 + i * 3, 0, 6.3); c.fill(); } } }
}
