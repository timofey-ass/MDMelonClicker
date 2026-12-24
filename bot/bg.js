// ---------- фоны приложения (Material 3): выбор стиля, свой цвет, своё фото
const BGS = [["auto", "Авто", "blur"], ["clean", "Чистый", "layers"], ["black", "Контраст", "planet"], ["aurora", "Аврора", "sparkle"], ["sunset", "Закат", "fire"], ["rays", "Лучи", "bolt"], ["grid", "Сетка", "layers"], ["dots", "Точки", "layers"], ["waves", "Волны", "blur"], ["color", "Свой цвет", "palette"], ["photo", "Фото", "image"]];
const BGC = ["#ff8a3d", "#ef5350", "#ec407a", "#ab47bc", "#7e57c2", "#42a5f5", "#26c6da", "#26a69a", "#66bb6a", "#d4e157", "#ffca28"];
function bgxInner(k) {
  if (k === "aurora") return '<i class="a1"></i><i class="a2"></i><i class="a3"></i>';
  if (k === "waves") return '<svg viewBox="0 0 400 120" preserveAspectRatio="none" class="w1"><path d="M0 60 Q50 20 100 60 T200 60 T300 60 T400 60 V120 H0Z"/></svg><svg viewBox="0 0 400 120" preserveAspectRatio="none" class="w2"><path d="M0 70 Q50 100 100 70 T200 70 T300 70 T400 70 V120 H0Z"/></svg>';
  return "";
}
function bgxApply() {
  try {
    const k = LS("bgx", "auto"), b = document.body, r = document.documentElement.style;
    let e = document.getElementById("bgx");
    if (!e) { e = document.createElement("div"); e.id = "bgx"; const f = document.getElementById("bgb"); b.insertBefore(e, f ? f.nextSibling : b.firstChild); }
    b.dataset.bg = k; r.setProperty("--bgk", LS("lt", 0) ? "#ffffff" : "#000000"); r.setProperty("--bgc", LS("bgc", BGC[0]));
    r.setProperty("--bgd", (LS("bgd", 35) / 100).toFixed(2));
    const img = k === "photo" ? LS("bgimg", "") : ""; e.style.backgroundImage = img ? "url(" + img + ")" : "";
    e.className = "bgv " + k; const inner = bgxInner(k); if (e.dataset.k !== k) { e.innerHTML = inner; e.dataset.k = k; }
  } catch (x) {}
}
function bgCard() {
  const k = LS("bgx", "auto"), has = !!LS("bgimg", "");
  const tiles = BGS.map(([id, n, i]) => `<button class="bgt ${k === id ? "on" : ""}" data-a="bgsel" data-k="${id}"><div class="bgp bgv ${id}" ${id === "photo" && has ? `style="background-image:url(${LS("bgimg", "")})"` : ""}>${bgxInner(id)}${id === "photo" && !has ? `<span class="bgi">${ic("image", 22)}</span>` : ""}${id === "color" ? "" : ""}</div><span>${n}</span></button>`).join("");
  let ex = "";
  if (k === "color") ex = `<div class="t2" style="font-weight:700;margin-top:10px">Цвет фона</div><div class="bgcs">${BGC.map(c => `<button class="bgcc ${LS("bgc", BGC[0]) === c ? "on" : ""}" style="background:${c}" data-a="bgcol" data-v="${c}"></button>`).join("")}<label class="bgcc bgcu" title="Свой оттенок"><input type="color" id="bgcin" value="${LS("bgc", BGC[0])}"></label></div>`;
  if (k === "photo") ex = `<div class="bgph"><button class="btn t" data-a="bgpick">${ic("image", 18)}${has ? "Другое фото" : "Выбрать фото"}</button>${has ? `<button class="btn o" data-a="bgclr">Убрать</button>` : ""}</div><input type="file" id="bgfile" accept="image/*" hidden>${has ? sldHtml("bgd", "Затемнение фото", "layers", LS("bgd", 35), 0, 80, "%") : ""}`;
  return `<div class="card col" data-nt="1"><div class="t1" style="color:var(--pri)">Фон</div><div class="bgg">${tiles}</div>${ex}</div>`;
}
A.bgsel = function (e) { LSset("bgx", e.dataset.k); bgxApply(); render(); };
A.bgcol = function (e) { LSset("bgc", e.dataset.v); bgxApply(); render(); };
A.bgpick = function () { const f = document.getElementById("bgfile"); if (f) f.click(); };
A.bgclr = function () { try { localStorage.removeItem("md_bgimg"); } catch (x) {} bgxApply(); render(); };
document.addEventListener("input", e => { if (e.target.id === "bgcin") { LSset("bgc", e.target.value); bgxApply(); } });
document.addEventListener("change", e => {
  const t = e.target; if (!t || t.id !== "bgfile" || !t.files || !t.files[0]) return;
  const fr = new FileReader(); fr.onload = () => { const im = new Image(); im.onload = () => {
    const m = 900, s = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); const u = c.toDataURL("image/jpeg", .72);
    try { localStorage.setItem("md_bgimg", JSON.stringify(u)); LSset("bgx", "photo"); bgxApply(); render(); } catch (x) { toast("Фото слишком большое"); }
  }; im.onerror = () => toast("Не удалось открыть фото"); im.src = fr.result; }; fr.readAsDataURL(t.files[0]);
});
bgxApply();

// ---------- админка: встраивание игры на любой сайт
const EMBS = [["Телефон", "390", "760"], ["Крупнее", "480", "820"], ["Узкий", "340", "640"]];
function embUrl() { return location.origin + "/"; }
function embCode() {
  const s = EMBS[KEEP.embs || 0], w = s[1].endsWith("%") ? s[1] : s[1] + "px";
  return `<iframe src="${embUrl()}" title="MDMelonClicker" width="${s[1].replace("%", "")}${s[1].endsWith("%") ? "%" : ""}" height="${s[2]}" style="border:0;border-radius:16px;max-width:100%;width:${w}" allow="autoplay; clipboard-write; fullscreen; vibrate" loading="lazy"></iframe>`;
}
function embCard() {
  return `<div class="card col"><div class="t1" style="color:var(--pri)">Встроить игру на сайт</div><div class="t2" style="font-size:12px;margin:0">Вставь код в страницу любого сайта (HTML). Игра подстроится под размер окна; ставь ширину до 700 px. Игрок войдёт через Google или Telegram прямо во фрейме.</div><div class="hs" style="margin-top:6px">${EMBS.map((e, i) => `<button class="chip ${(KEEP.embs || 0) === i ? "p" : ""}" style="border:0;font-family:inherit" data-a="embsz" data-i="${i}">${e[0]}</button>`).join("")}</div><textarea readonly rows="4" id="embcode" style="font-family:monospace;font-size:12px;margin-top:8px" onfocus="this.select()">${esc(embCode())}</textarea><div class="buyrow3" style="grid-template-columns:1fr 1fr"><button class="btn" data-a="embcopy" data-v="code">Скопировать код</button><button class="btn t" data-a="embcopy" data-v="link">Ссылка</button></div><a class="btn o" style="justify-content:center;text-decoration:none;margin-top:6px" href="${embUrl()}" target="_blank" rel="noopener">Открыть игру</a></div>`;
}
A.embsz = function (e) { KEEP.embs = +e.dataset.i; render(); };
A.embcopy = async function (e) {
  const t = e.dataset.v === "link" ? embUrl() : embCode();
  try { await navigator.clipboard.writeText(t); } catch (x) { const a = document.getElementById("embcode"); if (a) { a.select(); try { document.execCommand("copy"); } catch (y) {} } }
  toast(e.dataset.v === "link" ? "Ссылка скопирована" : "Код скопирован");
};
