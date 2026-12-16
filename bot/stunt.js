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
function sgNewRun(keep) {
  const B = sgBike(), s = sgBS(); const t = s.t;
  SG.P = {B, L: SGLOC[SG.loc], x: keep ? keep.x : 120, y: 200, vx: keep ? 0 : 0, vy: 0, a: 0, av: 0, air: 0, rot: 0, cg: [0, 0], was: false, wt: 0, acc: B.acc * (1 + .12 * t[0]), vm: B.vm * (1 + .04 * t[0]), k: 100 * (1 + .14 * t[1]), c: 12 + t[1] * 1.2, brk: 1.4 * B.br * (1 + .18 * t[2]), cr: 1.55 + .09 * t[3], lean: 0, dead: 0, spark: [], combo: 0, ct: 0, dist: 0, earn: 0, scr: 0, wp: 0};
  if (!keep) { SG.crates = {}; SG.toasts = []; }
  SG.P.y = sgH(SG.P.L, SG.P.x) - 40;
}
function sgToast(t, c) { SG.toasts.push({t, c: c || "#fff", ttl: 2.6}); if (SG.toasts.length > 4) SG.toasts.shift(); }
function sgPay(base, name) {
  const P = SG.P; P.combo++; P.ct = 5; const m = 1 + (P.combo - 1) * .25, v = Math.round(base * m * (1 + sgPBonus())); SG.d.money += v; P.earn += v; SG.d.rep += 1 * (P.combo > 3 ? 2 : 1);
  sgToast(`${name} +${v} ₽${P.combo > 1 ? " ×" + m.toFixed(2).replace(/\.?0+$/, "") : ""}`, "#ffd84a"); sgSnd.coin(); sgTop(); sgSave();
}
function sgCrash(why) {
  const P = SG.P; if (P.dead) return; P.dead = 1.1; P.combo = 0; P.ct = 0; sgSnd.fall(); sgHap("err"); sgToast(why || "Авария!", "#ff5a4a");
  for (let i = 0; i < 14; i++) P.spark.push({x: P.x, y: P.y, vx: sgRnd(-160, 160), vy: sgRnd(-220, -20), t: sgRnd(.3, .8), c: "#ffb347"});
}
function sgStep(dt) {
  const P = SG.P, B = P.B, L = P.L, k = SG.keys, R = 14, Lr = 22, WB = 62, g = 900, I = 1500;
  if (P.dead) { P.dead -= dt; if (P.dead <= 0) { const x = Math.max(120, P.x - 40); const t = sgNewRun({x}); SG.P.dist = 0; } return; }
  const th = (k.KeyW || k.ArrowUp || SG.t.gas || SG.d.auto) ? 1 : 0, br = (k.KeyS || k.ArrowDown || SG.t.brk) ? 1 : 0, ln = ((k.KeyD || k.ArrowRight || SG.t.fwd) ? 1 : 0) - ((k.KeyA || k.ArrowLeft || SG.t.back) ? 1 : 0);
  if ((k.Space || SG.t.jmp) && P.cg[0] + P.cg[1] > 0 && !P.jl) { P.vy -= 360; P.jl = .3; sgSnd.jump(); }
  if (P.jl > 0) P.jl -= dt;
  P.lean += (ln - P.lean) * Math.min(1, dt * 10);
  const sub = 3, h = dt / sub; let contacts = [0, 0];
  for (let s = 0; s < sub; s++) {
    let fx = 0, fy = g, tq = 0; const ca = Math.cos(P.a), sa = Math.sin(P.a);
    for (let w = 0; w < 2; w++) {
      const sg = w ? 1 : -1, rx = ca * sg * WB / 2, ry = sa * sg * WB / 2, px = P.x + rx, py = P.y + ry, gy = sgH(L, px), comp = Lr - (gy - py);
      contacts[w] = 0; if (comp <= 0) continue; contacts[w] = 1;
      const sl = sgSlope(L, px), nl = Math.hypot(sl, 1), nx = sl / nl, ny = -1 / nl, vpx = P.vx - P.av * ry, vpy = P.vy + P.av * rx, vn = vpx * nx + vpy * ny;
      let F = P.k * comp - P.c * vn + (comp > 15 ? 1800 * (comp - 15) : 0); if (F < 0) F = 0;
      fx += F * nx; fy += F * ny; tq += rx * F * ny - ry * F * nx;
      const tx = 1 / nl, ty = sl / nl;
      if (w === 0 && th) { const Ft = P.acc * Math.max(0, 1 - Math.max(0, P.vx) / P.vm) * (comp > 0 ? 1 : 0); fx += Ft * tx; fy += Ft * ty; tq += (rx * Ft * ty - (ry + 8) * Ft * tx); }
      if (br) { const vt = P.vx * tx + P.vy * ty; const Fb = Math.max(-vt * 4 * P.brk, -520 * P.brk * Math.sign(vt)); const f = Math.abs(vt) < 8 ? -vt * 8 : Fb; fx += f * tx; fy += f * ty; }
      fx -= P.vx * .05 * (th ? 0 : 1) * 1;
    }
    if (ln) tq += ln * (contacts[0] || contacts[1] ? 7000 : 5200) * (1 + .03 * 0);
    const pit = -P.a; if (br && pit > .15 && (contacts[0] || contacts[1])) tq += 5200 * pit;
    P.vx += fx * h; P.vy += fy * h; P.av += tq / I * h; P.av *= 1 - (contacts[0] || contacts[1] ? 1.6 : .35) * h; P.x += P.vx * h; P.y += P.vy * h; P.a += P.av * h;
  }
  P.cg = contacts;
  const gnd = contacts[0] || contacts[1]; if (P.vx < -150) P.vx = -150;
  // воздух / приземление
  if (!gnd) { P.air += dt; P.rot += P.av * dt; P.was = true; if (P.air > .3 && Math.abs(P.rot) > 3.2) { /* флип в процессе */ } }
  else if (P.was) {
    const rot = P.rot, flips = Math.round(Math.abs(rot) / (Math.PI * 2)); let a = P.a; a = ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    P.a = a; const air = P.air; P.was = false; P.rot = 0; P.air = 0;
    if (air > .18) { if (Math.abs(a) > 1.0) sgCrash("Неудачное приземление"); else { sgHap("medium"); const nm = flips ? (rot < 0 ? "Бэкфлип" : "Фронтфлип") + (flips > 1 ? " ×" + flips : "") : "Прыжок"; sgPay(60 + air * 110 + flips * 320 * (1 + .3 * (flips - 1)), nm); } }
  }
  if (P.dead) return;
  // колесо и краш
  const pit = -P.a, cs = P.cr; P.pit = pit;
  if (gnd && (pit > cs || pit < -1.15)) sgCrash(pit > cs ? "Опрокинулся назад" : "Через руль!");
  const hx = P.x + Math.sin(P.a) * 36, hy = P.y - Math.cos(P.a) * 36; if (hy > sgH(L, hx) - 3) sgCrash("Голова!");
  const wh = contacts[0] && !contacts[1] && pit > .3 && pit < .85; P.wh = wh;
  if (contacts[0] && !contacts[1] && pit > 1.1 && P.spark.length < 40 && Math.random() < .5 && SG.P.B) { P.scr += dt; for (let i = 0; i < 2; i++) P.spark.push({x: P.x - Math.cos(P.a) * 34 + Math.sin(P.a) * 10, y: P.y - Math.sin(P.a) * 34 + 14, vx: sgRnd(-90, 20), vy: sgRnd(-130, -20), t: sgRnd(.2, .5), c: "#ffd34a"}); if (P.scr > .35) { P.scr = 0; sgHap("soft"); } }
  if (wh) { P.wt += dt; P.wp += dt; if (P.wp > 1.2) { P.wp = 0; sgPay(35 + P.wt * 10, "Вилли " + P.wt.toFixed(0) + " с"); } } else if (P.wt > 0 && !wh) { P.wt = 0; P.wp = 0; }
  P.ct -= dt; if (P.ct <= 0 && P.combo) P.combo = 0;
  P.dist = Math.max(P.dist, (P.x - 120) / 40);
  // ящики 777
  const ci = Math.round((P.x - 1300) / 1900); if (ci >= 0) { const cx = 1300 + ci * 1900; if (!SG.crates[ci + "_" + SG.loc] && Math.hypot(P.x - cx, P.y - (sgH(L, cx) - 78)) < 40) { SG.crates[ci + "_" + SG.loc] = 1; const pl = sgGenPlate(sgRoll(0)); SG.d.plates.push(pl); sgSave(); sgToast(`777! Номер ${pl.t} (${SGRAR[pl.r].n})`, SGRAR[pl.r].c); sgSnd.coin(); sgHap("ok"); sgTop(); } }
  for (const s of P.spark) { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 500 * dt; } P.spark = P.spark.filter(s => s.t > 0);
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
  // гонщик
  const lean = P.lean, hip = pt(-4 - lean * 3, -14), sh = pt(2 + lean * 6, -34), hd = pt(5 + lean * 8, -44), hand = pt(17, -16), ft = pt(-2, -2);
  c.strokeStyle = "#2a3140"; c.lineWidth = 4; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(ft[0], ft[1]); c.stroke(); c.strokeStyle = "#e8e8e8"; c.lineWidth = 5; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(sh[0], sh[1]); c.stroke(); c.strokeStyle = "#e8e8e8"; c.lineWidth = 3; c.beginPath(); c.moveTo(sh[0], sh[1]); c.lineTo(hand[0], hand[1]); c.stroke();
  c.fillStyle = B.col; c.beginPath(); c.arc(hd[0], hd[1], 6.5, 0, 6.3); c.fill(); c.fillStyle = "#111"; c.beginPath(); c.arc(hd[0] + ca * 3, hd[1] + sa * 3, 3, 0, 6.3); c.fill();
}
function sgDraw() {
  const c = SG.ctx, P = SG.P, L = P.L, W = SG.W, H = SG.H, cx = P.x - 130, cy = Math.min(P.y - 190, 300 - 190 + 40);
  const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, L.sky[0]); gr.addColorStop(1, L.sky[1]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
  const k = L.k;
  // параллакс
  for (let layer = 0; layer < 2; layer++) {
    const f = layer ? .5 : .25, off = cx * f, step = layer ? 90 : 140; c.fillStyle = k === 0 ? (layer ? "#161a3a" : "#0f1230") : k === 1 ? (layer ? "#4a3260" : "#6a4a78") : (layer ? "#3a4650" : "#4a5862");
    for (let i = Math.floor(off / step) - 1; i < (off + W) / step + 2; i++) {
      const x = i * step - off, r = sgHash(i + layer * 17), hh = 30 + r * (k === 1 ? 80 : 70), base = H - 90 + layer * 28;
      if (k === 1) { c.beginPath(); c.moveTo(x - step, base); c.lineTo(x, base - hh); c.lineTo(x + step, base); c.fill(); if (layer) { c.fillStyle = "#1f3a2a"; for (let j = 0; j < 3; j++) { const tx = x + j * 22 - 20, ty = base; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + 7, ty - 26); c.lineTo(tx + 14, ty); c.fill(); } c.fillStyle = "#4a3260"; } }
      else { c.fillRect(x, base - hh, step * .7, hh + 40); if (k === 2) { c.fillRect(x + 10, base - hh - 26, 9, 28); c.fillStyle = "#ff3b30"; if (Math.sin(performance.now() / 400 + i) > 0) { c.beginPath(); c.arc(x + 14, base - hh - 28, 2.5, 0, 6.3); c.fill(); } c.fillStyle = layer ? "#3a4650" : "#4a5862"; } else { c.fillStyle = "#ffd36a"; for (let j = 0; j < 3; j++) if (sgHash(i * 7 + j) > .45) c.fillRect(x + 8 + j * 14, base - hh + 10 + (j % 2) * 16, 6, 8); c.fillStyle = layer ? "#161a3a" : "#0f1230"; } }
    }
  }
  c.save(); c.translate(-cx, -cy);
  // земля
  c.beginPath(); c.moveTo(cx - 5, cy + H + 40); for (let x = cx - 5; x <= cx + W + 8; x += 5) c.lineTo(x, sgH(L, x)); c.lineTo(cx + W + 8, cy + H + 40); c.closePath(); c.fillStyle = L.gr; c.fill(); c.strokeStyle = L.gt; c.lineWidth = 4; c.beginPath(); for (let x = cx - 5; x <= cx + W + 8; x += 5) { const y = sgH(L, x); x === cx - 5 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  if (k === 0) { c.fillStyle = "#e8e8e8"; for (let x = Math.floor(cx / 60) * 60; x < cx + W + 60; x += 60) { const y = sgH(L, x) + 9; c.fillRect(x, y, 26, 2); } for (let x = Math.floor(cx / 400) * 400; x < cx + W + 400; x += 400) { const y = sgH(L, x); c.strokeStyle = "#555"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 70); c.stroke(); c.fillStyle = "#ffe08a"; c.beginPath(); c.arc(x, y - 72, 4, 0, 6.3); c.fill(); c.fillStyle = "rgba(255,224,138,.12)"; c.beginPath(); c.arc(x, y - 72, 26, 0, 6.3); c.fill(); } }
  // ящики 777
  for (let i = Math.max(0, Math.floor((cx - 1300) / 1900)); i < Math.ceil((cx + W - 1300) / 1900) + 1; i++) { const x = 1300 + i * 1900; if (SG.crates[i + "_" + SG.loc]) continue; const y = sgH(L, x) - 78; c.fillStyle = "#ffd21f"; c.fillRect(x - 17, y - 17, 34, 34); c.strokeStyle = "#7a5a00"; c.lineWidth = 2; c.strokeRect(x - 17, y - 17, 34, 34); c.fillStyle = "#3a2a00"; c.font = "bold 14px sans-serif"; c.textAlign = "center"; c.fillText("777", x, y + 5); }
  if (!P.dead || P.dead > .5) sgDrawBike(c, P);
  for (const s of P.spark) { c.fillStyle = s.c; c.globalAlpha = Math.min(1, s.t * 3); c.fillRect(s.x, s.y, 2.5, 2.5); } c.globalAlpha = 1;
  c.restore();
  // HUD в канвасе: ползунок вилли
  const bx = 12, by = H - 20, bw = 120; c.fillStyle = "rgba(0,0,0,.5)"; c.fillRect(bx, by, bw, 8); const pit = P.pit || 0, mx = Math.max(0, Math.min(1, (pit + .2) / 2)); c.fillStyle = "rgba(60,220,120,.8)"; c.fillRect(bx + bw * (.5 / 2), by, bw * (.55 / 2), 8); c.fillStyle = pit > P.cr - .25 ? "#ff453a" : "#fff"; c.fillRect(bx + bw * mx - 2, by - 3, 4, 14);
  c.fillStyle = "#fff"; c.font = "bold 10px sans-serif"; c.textAlign = "left"; c.fillText("БАЛАНС", bx, by - 5);
  c.textAlign = "right"; c.font = "bold 11px sans-serif"; c.fillText(Math.round(Math.abs(P.vx) * .13) + " км/ч · " + Math.round(P.dist) + " м", W - 8, H - 10);
  if (P.combo > 1) { c.font = "900 22px sans-serif"; c.fillStyle = "#ffd84a"; c.textAlign = "left"; c.fillText("×" + (1 + (P.combo - 1) * .25).toFixed(2).replace(/\.?0+$/, ""), 12, 30); c.fillStyle = "rgba(255,216,74,.9)"; c.fillRect(12, 36, 60 * Math.max(0, P.ct / 5), 3); }
  c.textAlign = "right"; c.font = "bold 11px sans-serif"; let ty = 16; for (const t of SG.toasts) { c.globalAlpha = Math.min(1, t.ttl); c.fillStyle = "rgba(0,0,0,.55)"; const w = c.measureText(t.t).width + 12; c.fillRect(W - 8 - w, ty - 12, w, 17); c.fillStyle = t.c; c.fillText(t.t, W - 14, ty); ty += 20; } c.globalAlpha = 1;
  if (P.dead) { c.fillStyle = "rgba(180,0,0,.3)"; c.fillRect(0, 0, W, H); }
}
function sgLoop(now) {
  if (!SG || SG.tab !== 0) { if (SG) SG.raf = 0; return; } SG.raf = requestAnimationFrame(sgLoop); const dt = Math.min(.04, (now - SG.last) / 1000); SG.last = now; if (document.hidden) return;
  SG.P.t = (SG.P.t || 0) + dt; sgStep(dt); for (const t of SG.toasts) t.ttl -= dt; SG.toasts = SG.toasts.filter(t => t.ttl > 0); sgDraw();
}
// ---- интерфейс
function sgCard() {
  return `<div class="card col dmc" data-nt="1"><div style="display:flex;align-items:center;gap:12px"><div class="sgci">${ic("bolt", 26)}</div><div class="grow"><div class="t1" style="color:var(--pri);letter-spacing:.06em">STUNT GARAGE</div><div class="t2" style="font-size:12px;margin:0">Трюки, номера, гараж и барахолка</div></div></div><button class="dmred sgred" data-a="sgplay">Играть</button></div>`;
}
A.sgplay = function () { sgOpen(); };
function sgOpen() {
  if (document.getElementById("sg")) return; SG = {d: null, tab: 0, loc: 0, keys: {}, t: {}, toasts: [], crates: {}, raf: 0, run: 1, W: 420, H: 300, rl: null, deal: null};
  SG.d = sgLoad(); const o = document.createElement("div"); o.id = "sg"; o.setAttribute("data-nt", "1");
  o.innerHTML = `<div class="sgh"><div class="sgttl">STUNT GARAGE</div><div class="sgmo"><b id="sgmo"></b><span id="sgrp"></span></div><button class="sgib" data-s="mute" id="sgmu">${ic("bolt", 18)}</button><button class="sgib" data-s="close">${ic("close", 18)}</button></div>
  <div class="sgbd"><div id="sgt0" class="sgp"><div class="sgch" id="sgch"></div><div class="sgch"><button data-s="auto:0" id="sgau"></button></div><div class="sgcw"><canvas id="sgcv" width="420" height="300"></canvas></div>
    <div class="sgtc"><div class="sgtl"><button data-t="back">↺<small>назад</small></button><button data-t="fwd">↻<small>вперёд</small></button></div><div class="sgtr"><button data-t="brk" class="b">ТОРМОЗ</button><button data-t="jmp" class="j">ПРЫЖОК</button><button data-t="gas" class="g" id="sggas">ГАЗ</button></div></div>
    <div class="sgtip">W/↑ газ · S/↓ тормоз и спасение вилли · A/D наклон · Space прыжок · R рестарт</div></div>
  <div id="sgt1" class="sgp" hidden></div><div id="sgt2" class="sgp" hidden></div><div id="sgt3" class="sgp" hidden></div></div>
  <div class="sgnv">${["Заезд:bolt", "Номера:star", "Гараж:tune", "Барахолка:gem"].map((t, i) => `<button data-s="tab:${i}" class="${i ? "" : "on"}">${ic(t.split(":")[1], 20)}<span>${t.split(":")[0]}</span></button>`).join("")}</div>`;
  document.body.appendChild(o); SG.ctx = document.getElementById("sgcv").getContext("2d");
  o.addEventListener("click", sgClick);
  const tt = (e, v) => { const b = e.target.closest("[data-t]"); if (!b) return; e.preventDefault(); SG.t[b.dataset.t] = v; if (v) sgHap("light"); sgSnd.init(); };
  o.addEventListener("pointerdown", e => { tt(e, 1); sgSnd.init(); }); ["pointerup", "pointercancel", "pointerout"].forEach(n => o.addEventListener(n, e => { const b = e.target.closest("[data-t]"); if (b) SG.t[b.dataset.t] = 0; }));
  document.addEventListener("keydown", sgKey); document.addEventListener("keyup", sgKey);
  sgTop(); sgChips(); sgNewRun(); sgTab(0);
}
function sgKey(e) { if (!SG) return; if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault(); const dn = e.type === "keydown"; SG.keys[e.code] = dn; if (dn) sgSnd.init(); if (dn && e.code === "KeyR" && SG.tab === 0) sgNewRun(); }
function sgClose() { if (!SG) return; cancelAnimationFrame(SG.raf); sgSave(); if (sgSnd.eg) sgSnd.eg.gain.value = 0; document.removeEventListener("keydown", sgKey); document.removeEventListener("keyup", sgKey); clearInterval(SG.spinT); const o = document.getElementById("sg"); if (o) o.remove(); SG = null; }
function sgTop() { const m = document.getElementById("sgmo"); if (!m) return; m.textContent = sgFmt(SG.d.money); document.getElementById("sgrp").textContent = "★ " + SG.d.rep; document.getElementById("sgmu").style.opacity = sgSnd.mute ? .4 : 1; }
function sgAuto() { const b = document.getElementById("sgau"); if (!b) return; b.textContent = "Авто-газ: " + (SG.d.auto ? "вкл" : "выкл"); b.className = SG.d.auto ? "on" : ""; document.getElementById("sggas").style.display = SG.d.auto ? "none" : ""; }
function sgChips() { sgAuto(); document.getElementById("sgch").innerHTML = SGLOC.map((l, i) => `<button data-s="loc:${i}" class="${i === SG.loc ? "on" : ""}">${l.n}</button>`).join(""); }
function sgTab(i) {
  SG.tab = i; for (let j = 0; j < 4; j++) document.getElementById("sgt" + j).hidden = j !== i; document.querySelectorAll("#sg .sgnv button").forEach((b, j) => b.classList.toggle("on", j === i));
  if (i === 0) { SG.last = performance.now(); sgNewRun(); cancelAnimationFrame(SG.raf); SG.raf = requestAnimationFrame(sgLoop); } else { cancelAnimationFrame(SG.raf); SG.raf = 0; if (sgSnd.eg) sgSnd.eg.gain.value = 0; }
  if (i === 1) sgR1(); if (i === 2) sgR2(); if (i === 3) sgR3();
}
function sgClick(e) {
  const b = e.target.closest("[data-s]"); if (!b) return; const [a, v] = b.dataset.s.split(":"); sgSnd.init(); sgSnd.click(); sgHap("light"); const D = SG.d;
  if (a === "close") return sgClose();
  if (a === "mute") { sgSnd.mute = !sgSnd.mute; if (sgSnd.eg && sgSnd.mute) sgSnd.eg.gain.value = 0; return sgTop(); }
  if (a === "tab") return sgTab(+v);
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
