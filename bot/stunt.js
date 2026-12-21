// ===== STUNT GARAGE =====
let SG = null;
const sgHap = k => hap(k), sgFmt = n => Math.round(n).toLocaleString("ru-RU").replace(/ /g, " ") + " ₽", sgRnd = (a, b) => a + Math.random() * (b - a), sgPick = a => a[Math.floor(Math.random() * a.length)];
const SGB = [
  {id: "bmx", n: "BMX Street Pro", pr: 0, acc: 330, vm: 380, br: 1, col: "#ffb300", br4: "Пеги", moto: 0, st: [2, 5, 5]},
  {id: "mtb", n: "MTB Dirt Jump 26\"", pr: 6000, acc: 360, vm: 430, br: 1.1, col: "#26c281", br4: "Бугель", moto: 0, st: [3, 6, 5]},
  {id: "kayo", n: "Kayo 125cc", pr: 22000, acc: 420, vm: 520, br: 1.2, col: "#2f80ff", br4: "Бугель", moto: 1, st: [6, 6, 6]},
  {id: "bse", n: "BSE PH10 140cc", pr: 52000, acc: 520, vm: 620, br: 1.3, col: "#ff5a36", br4: "Клетка", moto: 1, st: [8, 7, 7]},
  {id: "ycf", n: "YCF Daytona 190cc", pr: 110000, acc: 650, vm: 760, br: 1.4, col: "#b44cff", br4: "Клетка", moto: 1, st: [10, 8, 8]}
];
const SGT = ["Тяга", "Подвеска", "Тормоза", "Защита"];
const SGLOC = [
  {n: "Улица и рампы", sky: ["#070b24", "#2a2058"], gr: "#262a36", gt: "#505670", k: 0},
  {n: "Грунтовка и трамплины", sky: ["#ff9a5a", "#5b3d78"], gr: "#6b4a2e", gt: "#a2763f", k: 1},
  {n: "Промзона", sky: ["#2b3842", "#76848c"], gr: "#34373a", gt: "#6e7378", k: 2}
];
const SGRAR = [{n: "Обычный", b: .05, c: "#9aa3ad", pr: 300, w: [70, 20]}, {n: "Редкий", b: .15, c: "#3aa0ff", pr: 2200}, {n: "Эпический", b: .3, c: "#b44cff", pr: 9500}, {n: "Блатной", b: .55, c: "#ffc400", pr: 42000}];
const SGLT = "АВЕКМНОРСТУХ", SGBL = ["А 777 АА", "В 001 ОР", "О 001 ОО", "М 777 МР", "К 007 КК", "Х 777 ХХ", "Е 555 КХ", "С 001 СС"];
const sgSave = () => { try { localStorage.setItem("md_sg", JSON.stringify(SG.d)); } catch (e) {} };
function sgLoad() {
  let d = null; try { d = JSON.parse(localStorage.getItem("md_sg")); } catch (e) {}
  if (!d || !d.bikes) d = {auto: ('ontouchstart' in window), money: 1500, rep: 0, bike: "bmx", bikes: {bmx: {t: [0, 0, 0, 0], pl: null}}, plates: [], uid: 1, best: 0};
  return d;
}
const sgBike = () => SGB.find(b => b.id === SG.d.bike), sgBS = () => SG.d.bikes[SG.d.bike];
const sgPlate = id => id == null ? null : SG.d.plates.find(p => p.id === id) || null;
const sgPBonus = () => { const p = sgPlate(sgBS().pl); return p ? SGRAR[p.r].b : 0; };
function sgGenPlate(r) {
  const L = () => SGLT[Math.floor(Math.random() * SGLT.length)], D = () => Math.floor(Math.random() * 10); let t;
  if (r === 0) { let a, b, c; do { a = D(); b = D(); c = D(); } while (a === b && b === c); t = `${L()} ${a}${b}${c} ${L()}${L()}`; }
  else if (r === 1) { const x = sgPick([1, 2, 3, 4, 5, 6, 8, 9]); t = `${L()} ${x}${x}${x} ${L()}${L()}`; }
  else if (r === 2) t = sgPick([`${L()} 777 ${L()}${L()}`, `${L()} 007 ${L()}${L()}`, `${L()} 123 ${L()}${L()}`, `${L()} 999 ${L()}${L()}`]);
  else t = sgPick(SGBL);
  return {id: SG.d.uid++, t, r};
}
function sgRoll(sp) { const w = sp ? [10, 38, 38, 14] : [70, 22, 7, 1]; let x = Math.random() * 100, r = 0; while (r < 3 && x >= w[r]) { x -= w[r]; r++; } return r; }
const sgBikeVal = (id) => { const b = SGB.find(x => x.id === id), s = SG.d.bikes[id], pl = sgPlate(s.pl); return Math.round(b.pr * .6 + s.t.reduce((a, v) => a + v, 0) * (b.pr * .07 + 200) + (pl ? SGRAR[pl.r].pr * .6 : 0) + 400); };
const sgPlVal = p => Math.round(SGRAR[p.r].pr * (.85 + p.id % 7 * .05));

// ---- звук
const sgSnd = {
  c: null, mute: false,
  init() { if (this.c) return; try { const C = window.AudioContext || window.webkitAudioContext; this.c = new C(); this.g = this.c.createGain(); this.g.gain.value = .5; this.g.connect(this.c.destination); this.eo = this.c.createOscillator(); this.eo.type = "sawtooth"; this.eg = this.c.createGain(); this.eg.gain.value = 0; this.ef = this.c.createBiquadFilter(); this.ef.type = "lowpass"; this.ef.frequency.value = 600; this.eo.connect(this.ef); this.ef.connect(this.eg); this.eg.connect(this.g); this.eo.start(); } catch (e) { this.c = null; } },
  tone(f, d, ty, v, f2) { if (!this.c || this.mute) return; const o = this.c.createOscillator(), g = this.c.createGain(), t = this.c.currentTime; o.type = ty || "square"; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v || .2, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(this.g); o.start(t); o.stop(t + d + .02); },
  noise(d, v) { if (!this.c || this.mute) return; const n = this.c.sampleRate * d | 0, b = this.c.createBuffer(1, n, this.c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; g.gain.value = v || .3; s.connect(g); g.connect(this.g); s.start(); },
  eng(r, th, moto) { if (!this.c) return; const t = this.c.currentTime; this.eo.frequency.setTargetAtTime(moto ? 38 + r * 150 : 30 + r * 40, t, .05); this.ef.frequency.setTargetAtTime(300 + r * 900, t, .05); this.eg.gain.setTargetAtTime(this.mute || !SG || !SG.run ? 0 : (moto ? .05 + th * .08 : .015 + th * .02), t, .06); },
  click() { this.tone(180, .05, "square", .15); }, coin() { this.tone(880, .08, "square", .12); setTimeout(() => this.tone(1320, .12, "square", .12), 70); },
  jump() { this.tone(200, .18, "triangle", .2, 520); }, fall() { this.noise(.4, .5); this.tone(120, .35, "sawtooth", .2, 40); }, stamp() { this.noise(.12, .5); this.tone(90, .15, "square", .3, 50); }
};

// ---- местность
const sgHash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function sgH(L, x) {
  let y = 300; const k = L.k; if (k === 1) y += Math.sin(x / 260) * 14 + Math.sin(x / 97) * 4; else if (k === 2) y += Math.sin(x / 400) * 5;
  const P = 560, i = Math.floor(x / P); if (i < 1) return y; const lx = x - i * P, r = sgHash(i + k * 31), s = 240, w = (k === 1 ? 110 : 80) + r * 70, hg = (k === 0 ? 42 : k === 1 ? 44 : 50) * (.75 + r * .5);
  if (k === 1) { if (lx > s && lx < s + w * 2) y -= hg * Math.sin(Math.PI * (lx - s) / (w * 2)); }
  else if (lx > s && lx < s + w) y -= (lx - s) / w * hg;
  return y;
}
const sgSlope = (L, x) => (sgH(L, x + 3) - sgH(L, x - 3)) / 6;

// ---- заезд
function sgNewRun() {
  const B = sgBike(), s = sgBS(), t = s.t;
  SG.P = {B, L: SGLOC[SG.loc], x: 120, y: 200, vx: 0, vy: 0, a: 0, av: 0, air: 0, rot: 0, cg: [0, 0], was: false, wt: 0, acc: B.acc * (1 + .12 * t[0]), vm: B.vm * (1 + .04 * t[0]), k: 100 * (1 + .14 * t[1]), c: 12 + t[1] * 1.2, brk: 1.4 * B.br * (1 + .18 * t[2]), cr: 1.3 + .09 * t[3], lean: 0, dead: 0, dtm: 0, spark: [], combo: 0, ct: 0, dist: 0, earn: 0, scr: 0, wp: 0, pit: 0, rd: null, fl: [], fans: 0, slots: [], nit: 0, shield: 0, inv: 0, orb: {}};
  SG.crates = {}; SG.toasts = []; SG.P.y = sgH(SG.P.L, SG.P.x) - 40; SG.cy = SG.P.y - 150; SG.cache = {}; sgDlg(null); sgSlots();
}
function sgToast(t, c) { SG.toasts.push({t, c: c || "#fff", ttl: 2.2}); if (SG.toasts.length > 3) SG.toasts.shift(); }
function sgFloat(txt, c) { const P = SG.P; P.fl.push({x: P.x, y: P.y - 50, t: 1.4, txt, c: c || "#7dffb0"}); }
function sgPay(base, name) {
  const P = SG.P; P.combo++; P.ct = 5; const m = 1 + (P.combo - 1) * .25, v = Math.round(base * m * (1 + sgPBonus()) * (1 + .03 * sgLvl())); sgFans(Math.max(3, Math.round(base * m / 14))); SG.d.money += v; P.earn += v; SG.d.rep += (P.combo > 3 ? 2 : 1);
  sgToast(`${name}${P.combo > 1 ? " ×" + m.toFixed(2).replace(/\.?0+$/, "") : ""}`, "#ffd84a"); sgFloat("+" + v + " ₽"); sgSnd.coin(); sgTop(); sgSave();
}
const SGPU = {nit: {n: "Нитро", ic: "bolt", c: "#ff9a2e"}, shd: {n: "Щит", ic: "star", c: "#3aa0ff"}, rep: {n: "Ремонт", ic: "tune", c: "#3ddc84"}};
const sgLvl = () => Math.floor(Math.sqrt((SG.d.fans || 0) / 40));
function sgFans(n) { const D = SG.d, l0 = sgLvl(); D.fans = (D.fans || 0) + n; SG.P.fans += n; const l1 = sgLvl(); if (l1 > l0) { const b = l1 * 200; D.money += b; SG.P.earn += b; sgToast("Фанаты: уровень " + l1 + "! +" + b + " ₽", "#ff7ad9"); sgSnd.coin(); sgHap("ok"); sgTop(); } }
function sgSlots() { const e = document.getElementById("sgsl"); if (!e || !SG.P) return; const S = SG.P.slots; e.innerHTML = [0, 1, 2].map(i => { const u = SGPU[S[i]]; return u ? `<button data-s="pu:${i}" style="--c:${u.c}">${ic(u.ic, 20)}<small>${u.n}</small></button>` : `<button class="em" disabled><small>пусто</small></button>`; }).join(""); }
function sgGive(id) { const P = SG.P; if (P.slots.length >= 3) { sgFans(5); sgFloat("+фанаты", "#ff7ad9"); return; } P.slots.push(id); sgToast(SGPU[id].n + " подобран", SGPU[id].c); sgSnd.coin(); sgHap("light"); sgSlots(); }
function sgFix() { const P = SG.P; P.a = Math.atan(sgSlope(P.L, P.x)); P.av = 0; P.rot = 0; P.was = false; P.air = 0; P.inv = .9; }
function sgUse(i) {
  const P = SG && SG.P; if (!P || P.dead) return; const id = P.slots[i]; if (!id) return; P.slots.splice(i, 1); sgSlots(); sgHap("medium");
  if (id === "nit") { P.nit = 2.6; sgToast("НИТРО!", SGPU.nit.c); } else if (id === "shd") { P.shield = 12; sgToast("Щит на 12 с", SGPU.shd.c); } else { sgFix(); sgToast("Починил и выровнял", SGPU.rep.c); }
  sgSnd.coin();
}
function sgDlg(h) { const e = document.getElementById("sgdlg"); if (!e) return; e.className = "sgdlg" + (h ? " on" : ""); e.innerHTML = h || ""; }
function sgCrash(why) {
  const P = SG.P; if (P.dead || P.inv > 0) return; if (P.shield > 0) { P.shield = 0; sgFix(); sgToast("Щит спас!", SGPU.shd.c); sgFloat("ЩИТ", "#3aa0ff"); sgHap("ok"); return; } P.dead = 1; P.dtm = 0; P.why = why || "Авария!"; P.combo = 0; P.ct = 0; sgSnd.fall(); sgHap("err"); sgToast("Падение!", "#ff5a4a");
  P.rd = {x: P.x, y: P.y - 30, vx: P.vx * .8 + 60, vy: -260 - Math.random() * 120, r: 0, vr: sgRnd(-9, 9)};
  for (let i = 0; i < 14; i++) P.spark.push({x: P.x, y: P.y, vx: sgRnd(-160, 160), vy: sgRnd(-220, -20), t: sgRnd(.3, .8), c: "#ffb347"});
}
function sgCrateDrop() {
  const D = SG.d; let h;
  if (Math.random() < .65) { const pl = sgGenPlate(sgRoll(0)); D.plates.push(pl); h = `<div class="sgph"><span>${ic("gem", 14)} НОМЕР С ЯЩИКА</span></div>${sgPlateEl(pl)}<div class="sgpsb" style="color:${SGRAR[pl.r].c}">${SGRAR[pl.r].n} · ${sgFmt(sgPlVal(pl))}</div>`; sgToast("Номер: " + pl.t, SGRAR[pl.r].c); }
  else { const v = Math.round(sgRnd(500, 2600) / 10) * 10; D.money += v; SG.P.earn += v; h = `<div class="sgph"><span>${ic("gem", 14)} ДЕНЬГИ С ЯЩИКА</span></div><div class="sgpm">+${sgFmt(v)}</div>`; sgToast("Ящик: +" + v + " ₽", "#7dffb0"); }
  sgSave(); sgTop(); sgSnd.coin(); sgHap("ok"); const e = document.getElementById("sgpop"); e.innerHTML = h; e.className = "sgpop on"; clearTimeout(SG.popT); SG.popT = setTimeout(() => { const q = document.getElementById("sgpop"); if (q) q.className = "sgpop"; }, 3600);
}
function sgStep(dt) {
  const P = SG.P, B = P.B, L = P.L, k = SG.keys, WB = 62, Lr = 22, g = 900, I = 1500, dead = P.dead;
  if (dead) { P.dtm += dt; if (P.dtm > .8 && !SG.dlgOn) { SG.dlgOn = 1; sgDlg(`<div class="sgdl2"><div class="ic">${ic("fire", 30)}</div><h3>ПАДЕНИЕ!</h3><p>${P.why}</p><div class="sgdr"><div><small>ЗАРАБОТАНО</small><b>+${sgFmt(P.earn)}</b></div><div><small>ДИСТАНЦИЯ</small><b>${Math.round(P.dist)} м</b></div></div><button data-s="again:0">Поехать снова</button></div>`); } if (P.dtm > .9 && (k.Space || SG.t.jmp)) { SG.dlgOn = 0; sgNewRun(); return; } }
  const th = dead ? 0 : (k.KeyW || k.ArrowUp || SG.t.gas || SG.d.auto || P.nit > 0) ? 1 : 0, br = dead ? 0 : (k.KeyS || k.ArrowDown || SG.t.brk) ? 1 : 0, ln = dead ? 0 : ((k.KeyD || k.ArrowRight || SG.t.fwd) ? 1 : 0) - ((k.KeyA || k.ArrowLeft || SG.t.back) ? 1 : 0);
  if (!dead && (k.Space || SG.t.jmp) && (P.cg[0] || P.cg[1]) && !(P.jl > 0)) { P.vy -= 430; P.jl = .35; sgSnd.jump(); sgHap("light"); }
  if (P.jl > 0) P.jl -= dt; if (P.nit > 0) P.nit -= dt; if (P.shield > 0) P.shield -= dt; if (P.inv > 0) P.inv -= dt;
  P.lean += (ln - P.lean) * Math.min(1, dt * 10);
  if (dead || !ln || P.vx < 50) { if (P.sd && P.vx < 50 && ln) { P.slow = (P.slow || 0) + dt; } P.sd = 0; if (!ln) P.slow = 0; } else if (!P.sd && (P.cg[0] || P.cg[1])) P.sd = ln < 0 ? -1 : 1; else if (P.sd && Math.sign(ln) !== -P.sd * -1 * (P.sd < 0 ? 1 : 1) && false) P.sd = 0;
  const sdv = P.sd, sub = 3, h = dt / sub, vx0 = P.vx; let contacts = [0, 0];
  for (let s = 0; s < sub; s++) {
    let fx = 0, fy = g, tq = 0; const ca = Math.cos(P.a), sa = Math.sin(P.a);
    for (let w = 0; w < 2; w++) {
      const sg = w ? 1 : -1, rx = ca * sg * WB / 2, ry = sa * sg * WB / 2, px = P.x + rx, py = P.y + ry, gy = sgH(L, px), comp = Lr - (gy - py);
      contacts[w] = 0; if (sdv < 0 && w === 1 && P.a < -.12) continue; if (sdv > 0 && w === 0 && P.a > .12) continue; if (comp <= 0) continue; contacts[w] = 1;
      const sl = sgSlope(L, px), nl = Math.hypot(sl, 1), nx = sl / nl, ny = -1 / nl, vpx = P.vx - P.av * ry, vpy = P.vy + P.av * rx, vn = vpx * nx + vpy * ny;
      let F = P.k * comp - P.c * vn + (comp > 15 ? 1800 * (comp - 15) : 0); if (F < 0) F = 0;
      fx += F * nx; fy += F * ny; tq += rx * F * ny - ry * F * nx;
      const tx = 1 / nl, ty = sl / nl;
      if (w === 0 && th) { const Ft = P.acc * (P.nit > 0 ? 2.4 : 1) * Math.max(0, 1 - Math.max(0, P.vx) / (P.vm * (P.nit > 0 ? 1.45 : 1))); fx += Ft * tx; fy += Ft * ty; tq += (rx * Ft * ty - (ry + 8) * Ft * tx) * .3; }
      if (br) { const vt = P.vx * tx + P.vy * ty; const Fb = Math.max(-vt * 4 * P.brk, -520 * P.brk * Math.sign(vt)); const f = Math.abs(vt) < 8 ? -vt * 8 : Fb; fx += f * tx; fy += f * ty; }
      if (dead) { fx -= P.vx * .6; }
      fx -= P.vx * .05 * (th ? 0 : 1);
    }
    if (ln && !P.sd) tq += ln * (contacts[0] || contacts[1] ? 10500 : 5200);
    if (!ln && !dead && SG.d.asst !== false) { const sl0 = sgSlope(L, P.x), tgt = Math.atan(sl0), dd = ((tgt - P.a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI, onG = contacts[0] || contacts[1]; const one = (contacts[0] !== contacts[1]) && Math.abs(P.a) > .25; if (one) { const c0 = contacts[0] ? -.55 : .55; tq += (c0 - P.a) * 1400 - P.av * 260; } else tq += onG ? dd * 7000 - P.av * 700 : dd * 1800 - P.av * 140; }
    const pit = -P.a; if (br && pit > .15 && (contacts[0] || contacts[1])) tq += 5200 * pit;
    if (br && contacts[1] && !contacts[0] && P.vx > 90) tq += 2800 * Math.min(1, P.vx / 260);
    P.vx += fx * h; P.vy += fy * h; P.av += tq / I * h; P.av *= 1 - (contacts[0] || contacts[1] ? 1.6 : .35) * h; P.x += P.vx * h; P.y += P.vy * h; P.a += P.av * h;
    if (sdv) { P.a += ((sdv < 0 ? -.58 : .58) - P.a) * Math.min(1, h * 9); P.av = 0; }
  }
  if (sdv > 0) P.vx = vx0 * (1 - .3 * dt);
  P.cg = contacts; if (P.vx < -150) P.vx = -150;
  for (const s of P.spark) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 500 * dt; } P.spark = P.spark.filter(s => s.t > 0);
  for (const f of P.fl) { f.t -= dt; f.y -= 40 * dt; } P.fl = P.fl.filter(f => f.t > 0);
  if (dead) { const r = P.rd; if (r) { r.vy += 900 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.r += r.vr * dt; const gy = sgH(L, r.x) - 7; if (r.y > gy) { r.y = gy; r.vy *= -.3; r.vx *= .65; r.vr *= .6; } } sgSnd.eng(0, 0, B.moto); return; }
  const gnd = contacts[0] || contacts[1];
  if (!gnd) { P.air += dt; P.rot += P.av * dt; P.was = true; }
  else if (P.was) {
    const rot = P.rot, flips = Math.round(Math.abs(rot) / (Math.PI * 2)); let a = P.a; a = ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    P.a = a; const air = P.air; P.was = false; P.rot = 0; P.air = 0;
    if (air > .18) { if (Math.abs(a) > .8) sgCrash("Неудачное приземление"); else { sgHap("medium"); const nm = flips ? (rot < 0 ? "Бэкфлип" : "Фронтфлип") + (flips > 1 ? " ×" + flips : "") : "Прыжок"; sgPay(60 + air * 110 + flips * 320 * (1 + .3 * (flips - 1)), nm); } }
  }
  if (P.dead) return;
  const pit = -P.a, cs = P.cr; P.pit = pit;
  if (gnd && (pit > cs || pit < -1.0)) sgCrash(pit > cs ? "Перевернул байк на спину! Держи баланс тормозом." : "Перелетел через руль!");
  const hx = P.x + Math.sin(P.a) * 36, hy = P.y - Math.cos(P.a) * 36; if (hy > sgH(L, hx) - 1) sgCrash("Переворот! Голова в асфальте.");
  const wh = contacts[0] && !contacts[1] && pit > .3 && pit < .85, st2 = contacts[1] && !contacts[0] && pit < -.3 && pit > -.85; P.wh = wh; P.st2 = st2;
  if (contacts[0] && !contacts[1] && pit > .8 && P.spark.length < 40 && Math.random() < .5) { P.scr += dt; for (let i = 0; i < 2; i++) P.spark.push({x: P.x - Math.cos(P.a) * 34 + Math.sin(P.a) * 10, y: P.y - Math.sin(P.a) * 34 + 14, vx: sgRnd(-90, 20), vy: sgRnd(-130, -20), t: sgRnd(.2, .5), c: "#ffd34a"}); if (P.scr > .35) { P.scr = 0; sgHap("soft"); } }
  if (wh || st2) { if (P.stk !== (wh ? 1 : 2)) { P.stk = wh ? 1 : 2; P.wt = 0; P.wp = 0; } P.wt += dt; P.wp += dt; if (P.wp > 1) { P.wp = 0; sgPay(70 + P.wt * 30, (wh ? "Стойка на заднем " : "Стойка на переднем ") + P.wt.toFixed(0) + " с"); } } else { P.wt = 0; P.wp = 0; P.stk = 0; }
  P.ct -= dt; if (P.ct <= 0 && P.combo) P.combo = 0;
  P.dist = Math.max(P.dist, (P.x - 120) / 40);
  const ci = Math.round((P.x - 900) / 1100); if (ci >= 0) { const cx = 900 + ci * 1100, key = ci + "_" + SG.loc; if (!SG.crates[key] && Math.hypot(P.x - cx, P.y - (sgH(L, cx) - 40)) < 42) { SG.crates[key] = 1; sgCrateDrop(); } }
  const oi = Math.round((P.x - 625) / 550); if (oi >= 0 && !P.orb[oi + "_" + SG.loc]) { const ox = 625 + oi * 550; if (Math.hypot(P.x - ox, P.y - (sgH(L, ox) - 46)) < 40) { P.orb[oi + "_" + SG.loc] = 1; sgGive(sgPick(["nit", "nit", "shd", "rep"])); } }
  if (P.dist > SG.d.best) SG.d.best = P.dist;
  sgSnd.eng(Math.min(1, Math.abs(P.vx) / P.vm), th, B.moto);
}
function sgDrawBike(c, P) {
  const B = P.B, L = P.L, R = 14, WB = 62, ca = Math.cos(P.a), sa = Math.sin(P.a), dn = [-sa, ca], t = P.t || 0;
  const W = (sg, comp) => { const px = P.x + ca * sg * WB / 2, py = P.y + sa * sg * WB / 2, gy = sgH(L, px), ext = Math.max(8, Math.min(22 - R, 22 - Math.max(0, 22 - (gy - py)))) ; return {ax: px, ay: py, x: px + dn[0] * (22 - R - Math.max(0, 22 - (gy - py))), y: py + dn[1] * (22 - R - Math.max(0, 22 - (gy - py)))}; };
  const wr = W(-1), wf = W(1);
  c.lineCap = "round"; c.lineJoin = "round";
  for (const w of [wr, wf]) { c.strokeStyle = "#111"; c.lineWidth = 5; c.beginPath(); c.arc(w.x, w.y, R - 2, 0, 6.3); c.stroke(); c.strokeStyle = "#9aa3ad"; c.lineWidth = 1; const rot = (P.x / R) * 1; for (let i = 0; i < 5; i++) { const an = rot + i * 1.2566; c.beginPath(); c.moveTo(w.x, w.y); c.lineTo(w.x + Math.cos(an) * (R - 3), w.y + Math.sin(an) * (R - 3)); c.stroke(); } }
  const pt = (u, v) => [P.x + ca * u - sa * v, P.y + sa * u + ca * v];
  c.strokeStyle = B.col; c.lineWidth = 4; const a1 = pt(-22, -2), a2 = pt(6, -4), a3 = pt(18, -14), a4 = pt(26, 6);
  c.beginPath(); c.moveTo(wr.x, wr.y); c.lineTo(a1[0], a1[1]); c.lineTo(a2[0], a2[1]); c.lineTo(wf.x, wf.y); c.moveTo(a2[0], a2[1]); c.lineTo(a3[0], a3[1]); c.stroke();
  c.strokeStyle = "#cfd5dc"; c.lineWidth = 3; c.beginPath(); c.moveTo(a3[0], a3[1]); c.lineTo(wf.x, wf.y); c.stroke();
  const fe = P.dead ? null : 1; if (B.moto) { c.fillStyle = "#222"; const e = pt(-4, 4); c.beginPath(); c.arc(e[0], e[1], 7, 0, 6.3); c.fill(); c.strokeStyle = "#888"; c.lineWidth = 3; const x1 = pt(-8, 8), x2 = pt(-34, 4); c.beginPath(); c.moveTo(x1[0], x1[1]); c.lineTo(x2[0], x2[1]); c.stroke(); }
  // номер на заднем крыле
  const pl = sgPlate(SG.d.bikes[B.id].pl); if (pl) { const q = pt(-34, -8); c.save(); c.translate(q[0], q[1]); c.rotate(P.a - .3); c.fillStyle = "#f5f5f0"; c.fillRect(-12, -5, 24, 9); c.strokeStyle = SGRAR[pl.r].c; c.lineWidth = 1; c.strokeRect(-12, -5, 24, 9); c.fillStyle = "#111"; c.font = "bold 5px sans-serif"; c.textAlign = "center"; c.fillText(pl.t, 0, 1.5); c.restore(); }
  if (P.dead) return;
  // гонщик
  const lean = P.lean, hip = pt(-4 - lean * 3, -14), sh = pt(2 + lean * 6, -34), hd = pt(5 + lean * 8, -44), hand = pt(17, -16), ft = pt(-2, -2);
  c.strokeStyle = "#2a3140"; c.lineWidth = 4; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(ft[0], ft[1]); c.stroke(); c.strokeStyle = "#e8e8e8"; c.lineWidth = 5; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(sh[0], sh[1]); c.stroke(); c.strokeStyle = "#e8e8e8"; c.lineWidth = 3; c.beginPath(); c.moveTo(sh[0], sh[1]); c.lineTo(hand[0], hand[1]); c.stroke();
  c.fillStyle = B.col; c.beginPath(); c.arc(hd[0], hd[1], 6.5, 0, 6.3); c.fill(); c.fillStyle = "#111"; c.beginPath(); c.arc(hd[0] + ca * 3, hd[1] + sa * 3, 3, 0, 6.3); c.fill();
}
function sgDraw() {
  const c = SG.ctx, P = SG.P, L = P.L, W = SG.W, H = SG.H, S = 1.3, VW = W / S, VH = H / S, k = L.k;
  const ty = P.y - VH * .56; SG.cy += (ty - SG.cy) * .12; const cx = P.x - VW * .3, cy = SG.cy, g0 = (300 - cy) * S;
  const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, L.sky[0]); gr.addColorStop(1, L.sky[1]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
  if (k === 0) { c.fillStyle = "rgba(200,205,225,.35)"; c.beginPath(); c.arc(W - 60, 60, 24, 0, 6.3); c.fill(); }
  for (let layer = 0; layer < 2; layer++) {
    const f = layer ? .5 : .25, off = cx * f * S, step = (layer ? 90 : 140) * S * .9, base = g0 - 6 + layer * 10; c.fillStyle = k === 0 ? (layer ? "#161a3a" : "#0f1230") : k === 1 ? (layer ? "#4a3260" : "#6a4a78") : (layer ? "#3a4650" : "#4a5862");
    for (let i = Math.floor(off / step) - 1; i < (off + W) / step + 2; i++) {
      const x = i * step - off, r = sgHash(i + layer * 17), hh = (30 + r * (k === 1 ? 90 : 90)) * S * (layer ? .9 : 1.15);
      if (k === 1) { c.beginPath(); c.moveTo(x - step, base); c.lineTo(x, base - hh); c.lineTo(x + step, base); c.fill(); if (layer) { c.fillStyle = "#1f3a2a"; for (let j = 0; j < 3; j++) { const tx = x + j * 24 - 22, ty2 = base; c.beginPath(); c.moveTo(tx, ty2); c.lineTo(tx + 8, ty2 - 30); c.lineTo(tx + 16, ty2); c.fill(); } c.fillStyle = "#4a3260"; } }
      else { c.fillRect(x, base - hh, step * .7, hh + 60); if (k === 2) { c.fillRect(x + 10, base - hh - 30, 10, 32); c.fillStyle = "#ff3b30"; if (Math.sin(performance.now() / 400 + i) > 0) { c.beginPath(); c.arc(x + 15, base - hh - 32, 3, 0, 6.3); c.fill(); } c.fillStyle = layer ? "#3a4650" : "#4a5862"; } else { c.fillStyle = "#ffd36a"; for (let j = 0; j < 3; j++) for (let q = 0; q < 3; q++) if (sgHash(i * 7 + j * 3 + q) > .5) c.fillRect(x + 8 + j * 16, base - hh + 10 + q * 22, 7, 9); c.fillStyle = layer ? "#161a3a" : "#0f1230"; } }
    }
  }
  { const hz = c.createLinearGradient(0, g0 - 90, 0, g0 + 10); hz.addColorStop(0, "rgba(255,255,255,0)"); hz.addColorStop(1, "rgba(200,210,255,.16)"); c.fillStyle = hz; c.fillRect(0, g0 - 90, W, 100); }
  c.save(); c.scale(S, S); c.translate(-cx, -cy);
  c.beginPath(); c.moveTo(cx - 5, cy + VH + 40); for (let x = cx - 5; x <= cx + VW + 8; x += 5) c.lineTo(x, sgH(L, x)); c.lineTo(cx + VW + 8, cy + VH + 40); c.closePath(); c.fillStyle = L.gr; c.fill(); c.strokeStyle = L.gt; c.lineWidth = 4; c.beginPath(); for (let x = cx - 5; x <= cx + VW + 8; x += 5) { const y = sgH(L, x); x === cx - 5 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  if (k === 0) { c.fillStyle = "#e8e8e8"; for (let x = Math.floor(cx / 60) * 60; x < cx + VW + 60; x += 60) c.fillRect(x, sgH(L, x) + 9, 26, 2); for (let x = Math.floor(cx / 400) * 400; x < cx + VW + 400; x += 400) { const y = sgH(L, x); c.strokeStyle = "#555"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 70); c.stroke(); c.fillStyle = "#ffe08a"; c.beginPath(); c.arc(x, y - 72, 4, 0, 6.3); c.fill(); c.fillStyle = "rgba(255,224,138,.12)"; c.beginPath(); c.arc(x, y - 72, 26, 0, 6.3); c.fill(); } }
  const tt = performance.now() / 300;
  for (let i = Math.max(0, Math.floor((cx - 900) / 1100)); i < Math.ceil((cx + VW - 900) / 1100) + 1; i++) { const x = 900 + i * 1100; if (SG.crates[i + "_" + SG.loc]) continue; const y = sgH(L, x) - 44 + Math.sin(tt + i) * 3; c.fillStyle = "rgba(255,210,31,.18)"; c.beginPath(); c.arc(x, y, 30, 0, 6.3); c.fill(); c.fillStyle = "#e0a516"; c.fillRect(x - 17, y - 17, 34, 34); c.strokeStyle = "#6a4a00"; c.lineWidth = 2; c.strokeRect(x - 17, y - 17, 34, 34); c.beginPath(); c.moveTo(x - 17, y - 17); c.lineTo(x + 17, y + 17); c.moveTo(x + 17, y - 17); c.lineTo(x - 17, y + 17); c.globalAlpha = .35; c.stroke(); c.globalAlpha = 1; c.fillStyle = "#fff6c8"; c.fillRect(x - 13, y - 6, 26, 12); c.fillStyle = "#3a2a00"; c.font = "bold 11px sans-serif"; c.textAlign = "center"; c.fillText("777", x, y + 4); }
  for (let i = Math.max(0, Math.floor((cx - 625) / 550)); i < Math.ceil((cx + VW - 625) / 550) + 1; i++) { if (P.orb[i + "_" + SG.loc]) continue; const x = 625 + i * 550, y = sgH(L, x) - 46 + Math.sin(tt * 1.3 + i) * 4; c.fillStyle = "rgba(90,200,255,.22)"; c.beginPath(); c.arc(x, y, 22, 0, 6.3); c.fill(); c.fillStyle = "#5ac8ff"; c.beginPath(); c.arc(x, y, 11, 0, 6.3); c.fill(); c.fillStyle = "#e8fbff"; c.beginPath(); c.arc(x - 3, y - 3, 4, 0, 6.3); c.fill(); }
  if (P.nit > 0 && !SG.lite) { const x0 = P.x; for (let i = 3; i >= 1; i--) { P.x = x0 - i * 15; c.globalAlpha = .16; sgDrawBike(c, P); } P.x = x0; c.globalAlpha = 1; }
  sgDrawBike(c, P);
  if (P.shield > 0 && !P.dead) { c.strokeStyle = "rgba(90,170,255," + (P.shield < 3 ? .3 + .3 * Math.sin(tt * 8) : .75) + ")"; c.lineWidth = 3; c.fillStyle = "rgba(90,170,255,.12)"; c.beginPath(); c.arc(P.x, P.y - 18, 52, 0, 6.3); c.fill(); c.stroke(); }
  if (P.rd) { const r = P.rd; c.save(); c.translate(r.x, r.y); c.rotate(r.r); c.strokeStyle = "#e8e8e8"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 16); c.stroke(); c.strokeStyle = "#2a3140"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 16); c.lineTo(-8, 28); c.moveTo(0, 16); c.lineTo(8, 27); c.stroke(); c.strokeStyle = "#e8e8e8"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 2); c.lineTo(-10, 10); c.moveTo(0, 2); c.lineTo(10, 8); c.stroke(); c.fillStyle = P.B.col; c.beginPath(); c.arc(0, -8, 7, 0, 6.3); c.fill(); c.restore(); }
  for (const s of P.spark) { c.fillStyle = s.c; c.globalAlpha = Math.min(1, s.t * 3); c.fillRect(s.x, s.y, 2.5, 2.5); } c.globalAlpha = 1;
  c.font = "900 15px sans-serif"; c.textAlign = "center"; for (const f of P.fl) { c.globalAlpha = Math.min(1, f.t * 2); c.fillStyle = "rgba(0,0,0,.5)"; c.fillText(f.txt, f.x + 1, f.y + 1); c.fillStyle = f.c; c.fillText(f.txt, f.x, f.y); } c.globalAlpha = 1;
  c.restore();
  if (!SG.lite && !P.dead) { const sp = Math.min(1.4, Math.abs(P.vx) / P.vm) + (P.nit > 0 ? .5 : 0); if (sp > .6) { const al = Math.min(.5, (sp - .6) * .9), tm = performance.now() / 1000; c.fillStyle = "rgba(255,255,255," + al + ")"; for (let i = 0; i < 12; i++) { const r = sgHash(i * 3.7), ln = 40 + r * 90 * sp, x = W - ((tm * (900 + r * 500) * sp + i * 97) % (W + 160)) + 40, y = (sgHash(i * 11.3 + 2) * .9 + .05) * H; c.fillRect(x, y, ln, 1.5); } const vg = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .85); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, P.nit > 0 ? "rgba(255,120,20," + al * .55 + ")" : "rgba(0,0,0," + al * .55 + ")"); c.fillStyle = vg; c.fillRect(0, 0, W, H); } }
  { const lv = sgLvl(), f0 = 40 * lv * lv, f1 = 40 * (lv + 1) * (lv + 1), pr = Math.max(0, Math.min(1, ((SG.d.fans || 0) - f0) / (f1 - f0))); c.fillStyle = "rgba(20,24,40,.55)"; c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = 1; c.beginPath(); if (c.roundRect) c.roundRect(W - 112, 8, 104, 24, 12); else c.rect(W - 112, 8, 104, 24); c.fill(); c.stroke(); c.fillStyle = "#ff7ad9"; c.font = "800 10px sans-serif"; c.textAlign = "left"; c.fillText("ФАНАТЫ  ур." + lv, W - 104, 18); c.fillStyle = "rgba(255,255,255,.2)"; c.fillRect(W - 104, 22, 88, 4); c.fillStyle = "#ff7ad9"; c.fillRect(W - 104, 22, 88 * pr, 4); }
  if (P.combo > 1) { const m = "Комбо ×" + (1 + (P.combo - 1) * .25).toFixed(2).replace(/\.?0+$/, ""); c.font = "800 12px sans-serif"; c.textAlign = "center"; const w = c.measureText(m).width + 18; c.fillStyle = "rgba(0,0,0,.6)"; c.fillRect(W / 2 - w / 2, 10, w, 22); c.fillStyle = "#ffd84a"; c.fillText(m, W / 2, 25); c.fillRect(W / 2 - w / 2, 33, w * Math.max(0, P.ct / 5), 2); }
  c.textAlign = "left"; c.font = "bold 11px sans-serif"; let y = 18; for (const t of SG.toasts) { c.globalAlpha = Math.min(1, t.ttl); c.fillStyle = "rgba(20,24,40,.6)"; const w = c.measureText(t.t).width + 12; c.beginPath(); if (c.roundRect) c.roundRect(8, y - 12, w, 17, 8); else c.rect(8, y - 12, w, 17); c.fill(); c.fillStyle = t.c; c.fillText(t.t, 14, y); y += 20; } c.globalAlpha = 1;
  if (P.dead) { c.fillStyle = "rgba(180,0,0,.18)"; c.fillRect(0, 0, W, H); }
}
function sgSet(id, v) { const c = SG.cache; if (c[id] !== v) { c[id] = v; const e = document.getElementById(id); if (e) e.textContent = v; } }
function sgHud() {
  const P = SG.P; sgSet("sgcb", "x" + (1 + Math.max(0, P.combo - 1) * .25).toFixed(1)); sgSet("sgem", Math.round(P.earn) + " ₽"); sgSet("sgstt", P.dead ? "АВАРИЯ" : P.was ? "ВОЗДУХ" : P.st2 ? "СТАНЬ ПЕРЕД." : P.wh ? "СТАНЬ ЗАД." : P.pit > P.cr - .25 ? "СТОПИ!" : P.scr > 0 ? "СКРЕЙП!" : "ЕДЕМ");
  sgSet("sgsp2", Math.round(Math.abs(P.vx) * .13)); sgSet("sgdist", Math.round(P.dist) + " м"); const bm = document.getElementById("sgbm"); if (bm) bm.style.left = Math.max(0, Math.min(100, ((P.pit || 0) + 1) / 2 * 100)) + "%";
}
function sgLoop(now) {
  if (!SG || SG.tab !== 0) { if (SG) SG.raf = 0; return; } SG.raf = requestAnimationFrame(sgLoop); const dt = Math.min(.04, (now - SG.last) / 1000); SG.last = now; if (document.hidden) return;
  SG.P.t = (SG.P.t || 0) + dt; SG.fa = (SG.fa || .017) * .96 + dt * .04; SG.fn = (SG.fn || 0) + 1; if (!SG.lite && SG.fn > 150 && SG.fa > .027) { SG.lite = 1; const o = document.getElementById("sg"); if (o) o.classList.add("lite"); } sgStep(dt); for (const t of SG.toasts) t.ttl -= dt; SG.toasts = SG.toasts.filter(t => t.ttl > 0); sgDraw(); sgHud();
}
// ---- интерфейс
function sgCard() {
  gdemoKick(); return `<div class="card col dmc" data-nt="1"><div class="gdemo"><canvas data-demo="sg" width="300" height="120"></canvas><span>ДЕМО</span></div><div style="display:flex;align-items:center;gap:12px"><div class="sgci">${ic("bolt", 26)}</div><div class="grow"><div class="t1" style="color:var(--pri);letter-spacing:.06em">STUNT GARAGE</div><div class="t2" style="font-size:12px;margin:0">Трюки, номера, гараж и барахолка</div></div></div><button class="dmred sgred" data-a="sgplay">Играть</button></div>`;
}
A.sgplay = function () { sgOpen(); };
function sgOpen() {
  if (document.getElementById("sg")) return; SG = {cache: {}, cy: 0, d: null, tab: 0, loc: 0, keys: {}, t: {}, toasts: [], crates: {}, raf: 0, run: 1, W: 360, H: 420, rl: null, deal: null};
  SG.d = sgLoad(); const o = document.createElement("div"); o.id = "sg"; o.setAttribute("data-nt", "1");
  o.innerHTML = `<div class="sgh"><div class="sgttl">STUNT GARAGE</div><div class="sgmo"><b id="sgmo"></b><span id="sgrp"></span></div><button class="sgib" data-s="mute" id="sgmu">${ic("bolt", 18)}</button><button class="sgib" data-s="close">${ic("close", 18)}</button></div><div class="sgnv">${["Заезд:bolt", "Номера:star", "Гараж:tune", "Барахолка:gem"].map((t, i) => `<button data-s="tab:${i}" class="${i ? "" : "on"}">${ic(t.split(":")[1], 20)}<span>${t.split(":")[0]}</span></button>`).join("")}</div>
  <div class="sgbd"><div id="sgt0" class="sgp"><div class="sgsp"><div class="sgsc"><small>КОМБО ТРЮКА</small><div class="sgrw"><b id="sgcb">x1.0</b><span id="sgem">0 ₽</span><em id="sgstt">ЕДЕМ</em></div></div><div class="sgsc"><small>БАЛАНС УГЛА / СКОРОСТЬ</small><div class="sgrw"><div class="sgbal"><i id="sgbm"></i></div><span><b id="sgsp2">0</b> км/ч</span><em id="sgdist">0 м</em></div></div></div><div class="sgch" id="sgch"></div><div class="sgcw"><canvas id="sgcv" width="360" height="420"></canvas><div class="sgpop" id="sgpop"></div><div class="sgsl" id="sgsl"></div><div class="sgdlg" id="sgdlg"></div></div>
    <div class="sgtc"><div class="sgtl"><button data-t="back">↺<small>назад</small></button><button data-t="fwd">↻<small>вперёд</small></button></div><div class="sgtr"><button data-t="brk" class="b">ТОРМОЗ</button><button data-t="jmp" class="j">ПРЫЖОК</button><button data-t="gas" class="g" id="sggas">ГАЗ</button></div></div>
    <div class="sgtip"><b>СТАНЬ = деньги.</b> Заднее колесо: ↺ назад на ходу. Переднее: ТОРМОЗ + ↻ вперёд. Держи маркер в зелёной зоне — каждую секунду платят. Перегнёшь — упадёшь.<br>Синие шары и ящики дают бонусы (слоты 1–3): Нитро, Щит, Ремонт. За трюки растут Фанаты — уровень даёт +3% к доплатам.<br>Клавиши: 1-2-3 бонусы · W газ · S тормоз · A/D наклон · Space прыжок · R рестарт</div></div>
  <div id="sgt1" class="sgp" hidden></div><div id="sgt2" class="sgp" hidden></div><div id="sgt3" class="sgp" hidden></div></div>`;
  document.body.appendChild(o); SG.ctx = document.getElementById("sgcv").getContext("2d");
  o.addEventListener("click", sgClick);
  const tt = (e, v) => { const b = e.target.closest("[data-t]"); if (!b) return; e.preventDefault(); SG.t[b.dataset.t] = v; if (v) sgHap("light"); sgSnd.init(); };
  o.addEventListener("pointerdown", e => { tt(e, 1); sgSnd.init(); }); ["pointerup", "pointercancel", "pointerout"].forEach(n => o.addEventListener(n, e => { const b = e.target.closest("[data-t]"); if (b) SG.t[b.dataset.t] = 0; }));
  document.addEventListener("keydown", sgKey); document.addEventListener("keyup", sgKey);
  sgTop(); sgChips(); sgNewRun(); sgTab(0);
}
function sgKey(e) { if (!SG) return; if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault(); const dn = e.type === "keydown"; SG.keys[e.code] = dn; if (dn) sgSnd.init(); if (dn && e.code === "KeyR" && SG.tab === 0) sgNewRun(); if (dn && /^Digit[123]$/.test(e.code)) sgUse(+e.code[5] - 1); }
function sgClose() { if (!SG) return; cancelAnimationFrame(SG.raf); sgSave(); if (sgSnd.eg) sgSnd.eg.gain.value = 0; document.removeEventListener("keydown", sgKey); document.removeEventListener("keyup", sgKey); clearInterval(SG.spinT); const o = document.getElementById("sg"); if (o) o.remove(); SG = null; }
function sgTop() { const m = document.getElementById("sgmo"); if (!m) return; m.textContent = sgFmt(SG.d.money); document.getElementById("sgrp").textContent = "★ " + SG.d.rep; document.getElementById("sgmu").style.opacity = sgSnd.mute ? .4 : 1; }
function sgAuto() { const q = document.getElementById("sgas"); if (q) { q.textContent = "Баланс-помощь: " + (SG.d.asst !== false ? "вкл" : "выкл"); q.className = SG.d.asst !== false ? "on" : ""; } const b = document.getElementById("sgau"); if (!b) return; b.textContent = "Авто-газ: " + (SG.d.auto ? "вкл" : "выкл"); b.className = SG.d.auto ? "on" : ""; document.getElementById("sggas").style.display = SG.d.auto ? "none" : ""; }
function sgChips() { document.getElementById("sgch").innerHTML = SGLOC.map((l, i) => `<button data-s="loc:${i}" class="${i === SG.loc ? "on" : ""}">${l.n}</button>`).join("") + `<button data-s="auto:0" id="sgau"></button><button data-s="asst:0" id="sgas"></button><button data-s="again:0">Заново (R)</button>`; sgAuto(); }
function sgTab(i) {
  SG.tab = i; for (let j = 0; j < 4; j++) document.getElementById("sgt" + j).hidden = j !== i; document.querySelectorAll("#sg .sgnv button").forEach((b, j) => b.classList.toggle("on", j === i));
  if (i === 0) { SG.last = performance.now(); sgNewRun(); cancelAnimationFrame(SG.raf); SG.raf = requestAnimationFrame(sgLoop); } else { cancelAnimationFrame(SG.raf); SG.raf = 0; if (sgSnd.eg) sgSnd.eg.gain.value = 0; }
  if (i === 1) sgR1(); if (i === 2) sgR2(); if (i === 3) sgR3();
}
function sgClick(e) {
  const b = e.target.closest("[data-s]"); if (!b) return; const [a, v] = b.dataset.s.split(":"); sgSnd.init(); sgSnd.click(); sgHap("light"); const D = SG.d;
  if (a === "close") return sgClose();
  if (a === "pu") return sgUse(+v);
  if (a === "mute") { sgSnd.mute = !sgSnd.mute; if (sgSnd.eg && sgSnd.mute) sgSnd.eg.gain.value = 0; return sgTop(); }
  if (a === "tab") return sgTab(+v);
  if (a === "again") { SG.dlgOn = 0; sgNewRun(); return; }
  if (a === "asst") { D.asst = D.asst === false; sgSave(); sgAuto(); return; }
  if (a === "auto") { D.auto = !D.auto; sgSave(); sgAuto(); return; }
  if (a === "loc") { SG.loc = +v; sgChips(); sgNewRun(); return; }
  if (a === "press") return sgPress(+v);
  if (a === "equip") { const s = sgBS(); s.pl = +v; sgSave(); sgR1(); return; }
  if (a === "unequip") { sgBS().pl = null; sgSave(); sgR1(); return; }
  if (a === "buy") { const B = SGB.find(x => x.id === v); if (D.money < B.pr) { sgHap("err"); return; } D.money -= B.pr; D.bikes[v] = {t: [0, 0, 0, 0], pl: null}; D.bike = v; sgSave(); sgTop(); sgHap("ok"); sgSnd.coin(); sgR2(); return; }
  if (a === "sel") { D.bike = v; sgSave(); sgR2(); return; }
  if (a === "tune") { const s = sgBS(), B = sgBike(), l = s.t[+v]; if (l >= 5) return; const cost = Math.round((400 + B.pr * .04) * (l + 1)); if (D.money < cost) { sgHap("err"); return; } D.money -= cost; s.t[+v]++; sgSave(); sgTop(); sgHap("medium"); sgSnd.coin(); sgR2(); return; }
  if (a === "sell") return sgDeal(v);
  if (a === "acc") { const d = SG.deal; if (!d || d.end) return; sgFinish(d.offer); return; }
  if (a === "p10" || a === "p25") return sgPush(a === "p10" ? .1 : .25);
  if (a === "leave") { SG.deal = null; sgR3(); return; }
}
// рулетка МРЭО
function sgPress(sp) {
  const D = SG.d, cost = sp ? 2500 : 500; if (SG.rl && SG.rl.on) return; if (D.money < cost) { sgHap("err"); sgMsgPl("Не хватает денег"); return; }
  D.money -= cost; sgTop(); SG.rl = {on: 1}; const el = document.getElementById("sgpl"), t0 = performance.now(); el.className = "sgplate spin"; sgSnd.stamp();
  clearInterval(SG.spinT); SG.spinT = setInterval(() => { if (!SG) return; el.textContent = sgGenPlate(sgRoll(sp)).t; sgSnd.tone(300 + Math.random() * 200, .03, "square", .05); if (performance.now() - t0 > 1500) { clearInterval(SG.spinT); const r = sgRoll(sp), pl = sgGenPlate(r); D.plates.push(pl); sgSave(); SG.rl = {on: 0, last: pl}; sgSnd.stamp(); sgHap(r >= 2 ? "ok" : "rigid"); if (r >= 2) sgSnd.coin(); sgR1(true); } }, 75);
}
function sgMsgPl(t) { const m = document.getElementById("sgrm"); if (m) m.textContent = t; }
function sgPlateEl(p, extra) { return `<div class="sgplate r${p.r}" style="--c:${SGRAR[p.r].c}">${p.t}</div>`; }
function sgR1(stamp) {
  const D = SG.d, el = document.getElementById("sgt1"), last = SG.rl && SG.rl.last, act = sgBS().pl;
  el.innerHTML = `<div class="sgpr"><div class="sgpt">МРЭО · штамп номеров</div><div id="sgpl" class="sgplate ${last ? "r" + last.r + (stamp ? " stamp" : "") : "idle"}" style="--c:${last ? SGRAR[last.r].c : "#777"}">${last ? last.t : "• • •"}</div><div class="sgrm" id="sgrm">${last ? SGRAR[last.r].n + " · +" + Math.round(SGRAR[last.r].b * 100) + "% к трюкам" : "Нажми, чтобы выбить номер"}</div>
  <div class="sgbr"><button class="sgb" data-s="press:0">Обычный пресс<small>500 ₽</small></button><button class="sgb hot" data-s="press:1">Спец. серия<small>2 500 ₽ · шансы выше</small></button></div></div>
  <div class="sgsec">Коллекция · ${D.plates.length}</div><div class="sgls">${D.plates.length ? D.plates.slice().reverse().map(p => `<div class="sgrow">${sgPlateEl(p)}<div class="sgrt"><b style="color:${SGRAR[p.r].c}">${SGRAR[p.r].n}</b><small>+${Math.round(SGRAR[p.r].b * 100)}% · ${sgFmt(sgPlVal(p))}</small></div>${act === p.id ? `<button class="sgs on" data-s="unequip:${p.id}">Снять</button>` : `<button class="sgs" data-s="equip:${p.id}">Поставить</button>`}</div>`).join("") : `<div class="sgem">Пока пусто. Выбей первый номер или найди ящик «777» на трассе.</div>`}</div>`;
  sgTop();
}
function sgStatBar(v) { return `<i style="width:${v * 10}%"></i>`; }
function sgR2() {
  const D = SG.d, el = document.getElementById("sgt2"), cur = sgBike(), s = sgBS(), pl = sgPlate(s.pl);
  el.innerHTML = SGB.map(B => { const own = D.bikes[B.id], sel = D.bike === B.id; return `<div class="sgbk ${sel ? "sel" : ""}" style="--c:${B.col}"><div class="sgbt"><div class="sgbi"></div><div class="grow"><b>${B.n}</b><div class="sgst"><span>Мощность</span><div>${sgStatBar(B.st[0])}</div><span>Подвеска</span><div>${sgStatBar(B.st[1])}</div><span>Устойчивость</span><div>${sgStatBar(B.st[2])}</div></div></div></div>
  ${own ? (sel ? `<div class="sgtn">${SGT.map((n, i) => { const nm = i === 0 ? (B.moto ? "Двигатель" : "Тяга") : i === 3 ? B.br4 : n, l = own.t[i], cost = Math.round((400 + B.pr * .04) * (l + 1)); return `<div class="sgtr2"><span>${nm}</span><div class="sgpp">${[0, 1, 2, 3, 4].map(j => `<i class="${j < l ? "on" : ""}"></i>`).join("")}</div>${l >= 5 ? `<em>MAX</em>` : `<button class="sgs" data-s="tune:${i}">${sgFmt(cost)}</button>`}</div>`; }).join("")}<div class="sgtp">Номер: ${pl ? `<b style="color:${SGRAR[pl.r].c}">${pl.t}</b> (+${Math.round(SGRAR[pl.r].b * 100)}%)` : "не установлен"} · цена байка ${sgFmt(sgBikeVal(B.id))}</div></div>` : `<button class="sgb" data-s="sel:${B.id}">Выбрать</button>`) : `<button class="sgb hot" data-s="buy:${B.id}">Купить · ${sgFmt(B.pr)}</button>`}</div>`; }).join(""); sgTop();
}
// барахолка
const SGBY = [{n: "Перекуп", ic: "gem", st: .55, mx: .82, pat: 4, hi: "Беру дёшево, сразу деньги."}, {n: "Стантер", ic: "bolt", st: .8, mx: 1.12, pat: 4, hi: "Крутой байк. Договоримся."}, {n: "Коллекционер", ic: "star", st: .9, mx: 1.3, pat: 5, hi: "Номера — моя страсть."}, {n: "Новичок", ic: "fire", st: .88, mx: 1.1, pat: 3, hi: "Первый раз покупаю, не торгуйся сильно…"}];
function sgR3() {
  const D = SG.d, el = document.getElementById("sgt3"), d = SG.deal;
  if (d) { const by = d.by; el.innerHTML = `<div class="sgdl"><div class="sgdi">Продаёшь: <b>${d.name}</b><small>Оценка рынка ~ ${sgFmt(d.val)}</small></div><div class="sgbyr"><div class="sgav">${ic(by.ic, 26)}</div><div><b>${by.n}</b><div class="sgsay" id="sgsay">${d.say}</div></div></div><div class="sgof"><small>Предложение</small><b id="sgof">${sgFmt(d.offer)}</b></div><div class="sgpat"><span>Терпение</span><div><i id="sgpat" style="width:${Math.max(0, d.pat / d.patMax) * 100}%"></i></div></div>
  ${d.end ? `<div class="sgsay">${d.endMsg}</div><button class="sgb hot" data-s="leave:0">Готово</button>` : `<button class="sgb hot" data-s="acc:0">Принять ${sgFmt(d.offer)}</button><div class="sgbr"><button class="sgb" data-s="p10:0">+10%</button><button class="sgb" data-s="p25:0">+25%</button></div><button class="sgb ghost" data-s="leave:0">Отказаться</button>`}</div>`; sgTop(); return; }
  const pls = D.plates.filter(p => !Object.values(D.bikes).some(b => b.pl === p.id)), bks = Object.keys(D.bikes).filter(id => Object.keys(D.bikes).length > 1);
  el.innerHTML = `<div class="sgsec">Номера на продажу</div><div class="sgls">${pls.length ? pls.map(p => `<div class="sgrow">${sgPlateEl(p)}<div class="sgrt"><b style="color:${SGRAR[p.r].c}">${SGRAR[p.r].n}</b><small>~ ${sgFmt(sgPlVal(p))}</small></div><button class="sgs" data-s="sell:p${p.id}">Продать</button></div>`).join("") : `<div class="sgem">Нет свободных номеров (установленные не продаются).</div>`}</div>
  <div class="sgsec">Байки на продажу</div><div class="sgls">${bks.length ? bks.map(id => { const B = SGB.find(x => x.id === id); return `<div class="sgrow"><div class="sgbi" style="--c:${B.col}"></div><div class="sgrt"><b>${B.n}</b><small>с тюнингом и номером ~ ${sgFmt(sgBikeVal(id))}</small></div><button class="sgs" data-s="sell:b${id}">Продать</button></div>`; }).join("") : `<div class="sgem">Единственный байк продать нельзя.</div>`}</div>`; sgTop();
}
function sgDeal(v) {
  const D = SG.d, k = v[0], id = v.slice(1); let name, val, it; if (k === "p") { const p = D.plates.find(x => x.id === +id); if (!p) return; name = p.t + " (" + SGRAR[p.r].n + ")"; val = sgPlVal(p); it = {k, id: +id}; } else { const B = SGB.find(x => x.id === id); name = B.n; val = sgBikeVal(id); it = {k, id}; }
  const by = sgPick(SGBY), bonus = (k === "p" && by.n === "Коллекционер") ? 1.15 : (k === "b" && by.n === "Стантер") ? 1.1 : 1;
  SG.deal = {it, name, val, by, offer: Math.round(val * by.st * bonus / 10) * 10, max: val * by.mx * bonus * sgRnd(.95, 1.05), pat: by.pat, patMax: by.pat, say: by.hi}; sgR3();
}
function sgPush(pc) {
  const d = SG.deal; if (!d || d.end) return; const ask = Math.round(d.offer * (1 + pc) / 10) * 10;
  if (ask <= d.max) { d.offer = ask; d.pat -= pc > .1 ? 1.5 : .7; d.say = sgPick(["Ладно, давай так.", "Хм… ну хорошо.", "Окей, подниму."]); sgSnd.coin(); sgHap("light"); }
  else { d.pat -= 2; d.say = sgPick(["Слишком дорого!", "Не, это перебор.", "Ты наглеешь…"]); sgHap("err"); }
  if (d.pat <= 0) { d.end = 1; d.endMsg = "Покупатель потерял терпение и ушёл."; d.offer = 0; sgHap("err"); }
  sgR3();
}
function sgFinish(sum) {
  const D = SG.d, d = SG.deal; if (d.it.k === "p") D.plates = D.plates.filter(p => p.id !== d.it.id); else { delete D.bikes[d.it.id]; if (D.bike === d.it.id) D.bike = Object.keys(D.bikes)[0]; }
  D.money += sum; sgSave(); sgTop(); sgSnd.coin(); sgHap("ok"); d.end = 1; d.endMsg = "Сделка! +" + sgFmt(sum); sgR3();
}

// ---- демо-ролики на кнопках игр
let gdRaf = 0, gdT0 = 0, gdLast = 0;
function gdemoKick() { setTimeout(() => { if (!gdRaf && document.querySelector("canvas[data-demo]")) { gdT0 = performance.now(); gdRaf = requestAnimationFrame(gdemoLoop); } }, 30); }
function gdemoLoop(now) {
  const cs = document.querySelectorAll("canvas[data-demo]"); if (!cs.length) { gdRaf = 0; return; } gdRaf = requestAnimationFrame(gdemoLoop);
  if (document.hidden || document.documentElement.classList.contains("hid") || now - gdLast < 40) return; gdLast = now; const t = (now - gdT0) / 1000;
  for (const cv of cs) { const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; try { cv.dataset.demo === "dm" ? gdemoDoom(cv, t) : gdemoStunt(cv, t); } catch (e) {} }
}
function gdemoDoom(cv, t) {
  if (!gdemoDoom.img) { gdemoDoom.img = new Image(); gdemoDoom.img.src = "/melon.png"; }
  const c = cv.getContext("2d"), W = cv.width, H = cv.height, hh = H / 2 + Math.sin(t * 6) * 1.5, ph = (t * .35) % 2, px = 2.2 + (ph < 1 ? ph : 2 - ph) * 2.6, py = 1.5, a = Math.sin(t * .7) * .18, proj = W * .78;
  const g1 = c.createLinearGradient(0, 0, 0, H / 2); g1.addColorStop(0, "#0d0606"); g1.addColorStop(1, "#2a1410"); c.fillStyle = g1; c.fillRect(0, 0, W, H / 2); const g2 = c.createLinearGradient(0, H / 2, 0, H); g2.addColorStop(0, "#1a1512"); g2.addColorStop(1, "#3a2c22"); c.fillStyle = g2; c.fillRect(0, H / 2, W, H / 2);
  const dx = Math.cos(a), dy = Math.sin(a), qx = -dy * .66, qy = dx * .66, z = [];
  for (let i = 0; i < W; i++) { const cx = 2 * i / W - 1, h = dmCast(px, py, dx + qx * cx, dy + qy * cx); z[i] = h.d; const lh = proj / Math.max(.05, h.d), y0 = hh - lh / 2, f = 1 / (1 + h.d * h.d * .05) * (h.side ? .72 : 1); c.fillStyle = `rgb(${150 * f | 0},${108 * f | 0},${92 * f | 0})`; c.fillRect(i, y0, 1, lh); c.fillStyle = "rgba(0,0,0,.35)"; for (let r = 1; r < 4; r++) c.fillRect(i, y0 + lh * r / 4, 1, Math.max(1, lh / 60)); }
  const ex = 7.4 + Math.sin(t * .9) * .4, ey = 1.5 + Math.sin(t * 1.3) * .15, ox = ex - px, oy = ey - py, inv = 1 / (qx * dy - dx * qy), tx = inv * (dy * ox - dx * oy), ty = inv * (-qy * ox + qx * oy), im = gdemoDoom.img;
  if (ty > .2 && im.complete && im.naturalWidth > 1) { const lh = proj / ty, sh = lh * .8, fw = im.naturalWidth / 4, sw = sh * fw / im.naturalHeight, sx = W / 2 * (1 + tx / ty), fr = Math.sin(t * 4) > .6 ? 3 : Math.sin(t * 2) > .5 ? 1 : 2; for (let i = Math.max(0, Math.floor(sx - sw / 2)); i < Math.min(W, sx + sw / 2); i++) if (z[i] > ty) c.drawImage(im, fr * fw + (i - (sx - sw / 2)) / sw * fw, 0, Math.max(1, fw / sw), im.naturalHeight, i, hh + lh / 2 - sh, 1, sh);
    const burn = Math.sin(t * 3) > -.2; if (burn) { c.fillStyle = "rgba(255,140,30,.8)"; for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(sx + Math.sin(t * 11 + j * 2) * sw * .25, hh + lh / 2 - sh * (.7 - j * .12), sh * .09, 0, 6.3); c.fill(); } } }
  const fy = H - 4, fx = W / 2; for (let j = 0; j < 16; j++) { const q = (t * 3 + j / 16) % 1, r = 3 + q * 14; c.globalAlpha = (1 - q) * .8; c.fillStyle = j % 3 ? "#ff8a1f" : "#ffe27a"; c.beginPath(); c.arc(fx + (Math.random() - .5) * q * 60, fy - 30 - q * 50, r, 0, 6.3); c.fill(); } c.globalAlpha = 1;
  c.fillStyle = "#b9c0c9"; c.fillRect(fx - 8, fy - 28, 16, 30); c.fillStyle = "#8d96a1"; c.fillRect(fx - 8, fy - 28, 16, 4); c.fillStyle = "#3c4048"; c.fillRect(fx - 3, fy - 34, 6, 7);
}
function gdemoStunt(cv, t) {
  const c = cv.getContext("2d"), W = cv.width, H = cv.height, L = SGLOC[Math.floor(t / 8) % 3], B = SGB[Math.floor(t / 4) % 5], S = .85, sp = 190, X = t * sp, gy = x => sgH(L, x + 700);
  const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, L.sky[0]); gr.addColorStop(1, L.sky[1]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
  c.fillStyle = L.k === 1 ? "#5b3d78" : L.k === 2 ? "#3a4650" : "#161a3a"; for (let i = -1; i < 6; i++) { const x = i * 70 - (X * .3) % 70, hh = 24 + sgHash(Math.floor((X * .3) / 70) + i) * 40; if (L.k === 1) { c.beginPath(); c.moveTo(x - 40, H - 36); c.lineTo(x, H - 36 - hh); c.lineTo(x + 40, H - 36); c.fill(); } else c.fillRect(x, H - 36 - hh, 48, hh + 20); }
  const ph = (t * .5) % 2, mode = ph < .7 ? 0 : ph < 1.3 ? 1 : ph < 1.7 ? 2 : 0, cyc = Math.floor(t * .5 / 2) % 2;
  const cx = X + 90, cy0 = 185; c.save(); c.scale(S, S); c.translate(-(X - 50), -cy0); c.beginPath(); c.moveTo(X - 60, cy0 + 200); for (let x = X - 60; x <= X + 300; x += 5) c.lineTo(x, gy(x)); c.lineTo(X + 300, cy0 + 200); c.fillStyle = L.gr; c.fill(); c.strokeStyle = L.gt; c.lineWidth = 4; c.beginPath(); for (let x = X - 60; x <= X + 300; x += 5) x === X - 60 ? c.moveTo(x, gy(x)) : c.lineTo(x, gy(x)); c.stroke();
  const bx = X + 60, by = gy(bx), sl = (gy(bx + 6) - gy(bx - 6)) / 12, sa = Math.atan(sl); let a = sa, lift = 0; const k = (t * .45) % 3;
  if (k < 1) { const q = Math.sin(Math.PI * k); a = sa - .45 * q; } else if (k > 2) { const q = Math.sin(Math.PI * (k - 2)); a = sa + .45 * q; }
  const R = 14, WB = 62, ca = Math.cos(a), sn = Math.sin(a); let rx = bx - ca * WB / 2, ry = by - sn * WB / 2 - 20, fx2 = bx + ca * WB / 2, fy2 = by + sn * WB / 2 - 20;
  if (k < 1) { const q = Math.sin(Math.PI * k); ry = gy(bx - 31) - R; fx2 = rx + ca * WB; fy2 = ry + sn * WB - q * 4; } else if (k > 2) { fy2 = gy(bx + 31) - R; rx = fx2 - ca * WB; ry = fy2 - sn * WB; }
  c.lineCap = "round"; for (const [wx, wy] of [[rx, ry], [fx2, fy2]]) { c.strokeStyle = "#111"; c.lineWidth = 5; c.beginPath(); c.arc(wx, wy, R - 2, 0, 6.3); c.stroke(); c.strokeStyle = "#9aa3ad"; c.lineWidth = 1; for (let i = 0; i < 5; i++) { const an = X / R + i * 1.2566; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(an) * (R - 3), wy + Math.sin(an) * (R - 3)); c.stroke(); } }
  const mx = (rx + fx2) / 2, my = (ry + fy2) / 2 - 4, ang = Math.atan2(fy2 - ry, fx2 - rx), cA = Math.cos(ang), sA = Math.sin(ang), pt = (u, v) => [mx + cA * u - sA * v, my + sA * u + cA * v];
  c.strokeStyle = B.col; c.lineWidth = 4; const a1 = pt(-22, -2), a2 = pt(6, -4), a3 = pt(18, -14); c.beginPath(); c.moveTo(rx, ry); c.lineTo(a1[0], a1[1]); c.lineTo(a2[0], a2[1]); c.lineTo(fx2, fy2); c.moveTo(a2[0], a2[1]); c.lineTo(a3[0], a3[1]); c.stroke();
  const hip = pt(-4, -14), sh = pt(2, -34), hd = pt(5, -44), hand = pt(17, -16), ft = pt(-2, -2); c.strokeStyle = "#2a3140"; c.lineWidth = 4; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(ft[0], ft[1]); c.stroke(); c.strokeStyle = "#e8e8e8"; c.lineWidth = 5; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(sh[0], sh[1]); c.moveTo(sh[0], sh[1]); c.lineTo(hand[0], hand[1]); c.stroke(); c.fillStyle = B.col; c.beginPath(); c.arc(hd[0], hd[1], 6.5, 0, 6.3); c.fill();
  c.restore();
  if (k < 1 || k > 2) { c.font = "900 13px sans-serif"; c.textAlign = "right"; c.fillStyle = "#ffd84a"; c.fillText((k < 1 ? "СТАНЬ ЗАД. +" : "СТАНЬ ПЕРЕД. +") + (70 + Math.floor((k % 1) * 90)) + " ₽", W - 8, 20); }
}
