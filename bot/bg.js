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

// ---------- голографическая карточка кота (энциклопедия): фольга + глиттер у редких
function holoCard(i, it, r, ho) {
  const gl = r === 0 ? 0 : Math.min(1, .45 + r * .12), col = RC[r];
  return `<div class="hc${ho ? " ho" : ""}${gl ? " hcg" : ""}" style="--rc:${col};--gl:${gl}"><div class="hc-in">
<div class="hc-top"><b>${esc(it[1])}</b><span>${ho ? "★ " : ""}${RARS[r][0]}</span></div>
<div class="hc-art">${catEl(i, 176, {holo: ho})}</div>
<div class="hc-bot"><span>${r === 8 ? "×40 к тапу" : r === 7 ? "×1 секстилион" : "+" + RARS[r][2] + "% ко всему"}</span><i>${"★".repeat(Math.min(5, r + 1))}</i></div>
<div class="hc-foil"></div><div class="hc-glit"></div><div class="hc-glit g2"></div><div class="hc-shine"></div></div></div>`;
}
(function () {
  let cur = null;
  const set = (c, e) => {
    const r = c.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)), s = c.style;
    s.setProperty("--mx", (x * 100).toFixed(1)); s.setProperty("--my", (y * 100).toFixed(1)); s.setProperty("--rx", ((x - .5) * 30).toFixed(1) + "deg"); s.setProperty("--ry", (-(y - .5) * 30).toFixed(1) + "deg");
  };
  const end = () => { if (!cur) return; const s = cur.style; cur.classList.remove("on"); ["--mx", "--my", "--rx", "--ry"].forEach(k => s.removeProperty(k)); cur = null; };
  document.addEventListener("pointerdown", e => { const c = e.target.closest && e.target.closest(".hc"); if (!c) return; end(); cur = c; c.classList.add("on"); set(c, e); try { c.setPointerCapture(e.pointerId); } catch (x) {} });
  document.addEventListener("pointermove", e => { const c = e.target.closest && e.target.closest(".hc"); if (cur && (e.buttons || e.pointerType === "touch")) set(cur, e); else if (c && e.pointerType === "mouse") { if (cur !== c) { end(); cur = c; c.classList.add("on"); } set(c, e); } else if (cur && e.pointerType === "mouse" && !c) end(); });
  document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
})();

// ---------- WebGL-голокарточка (порт HoloCard из react-bits): шейдер фольги + глиттер с Мифического
const HG_V = `#version 300 es
in vec2 position;
void main(){gl_Position=vec4(position,0.0,1.0);}`;
const HG_F = `#version 300 es
precision highp float;
uniform sampler2D uArt;uniform vec2 uSize;uniform float uAspect;uniform vec2 uTilt;uniform vec2 uLight;uniform float uDistance;uniform int uPreset;uniform float uIntensity;uniform float uScale;uniform float uEdge;uniform float uFrame;uniform float uRadius;uniform float uGlare;uniform vec3 uFoil;uniform float uReady;
out vec4 outColor;
const float TAU=6.28318530718;
struct Foil{float mask;float angle;float jitter;vec2 facet;};
float hash(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}
vec2 hash2(vec2 p){return vec2(hash(p),hash(p+17.31));}
vec3 hue(float t){t=abs(fract(t*0.5)*2.0-1.0);vec3 c=mix(vec3(0.1,0.25,1.0),vec3(0.0,0.85,1.0),smoothstep(0.0,0.25,t));c=mix(c,vec3(0.25,1.0,0.2),smoothstep(0.25,0.45,t));c=mix(c,vec3(1.0,0.92,0.05),smoothstep(0.45,0.65,t));c=mix(c,vec3(1.0,0.45,0.05),smoothstep(0.65,0.85,t));return mix(c,vec3(0.95,0.12,0.3),smoothstep(0.85,1.0,t));}
Foil bursts(vec2 p){vec2 q=mat2(0.7071068,0.7071068,-0.7071068,0.7071068)*(p-vec2(0.5,0.5*uAspect))/(0.283/uScale);vec2 d=fract(q)-0.5;float u=length(d)/0.49;float angle=atan(d.y,d.x);
if(u<0.12){float ring=min(floor(u/0.045+0.5),2.0);float count=max(1.0,ring*6.0);float spot=(floor(angle/TAU*count)+0.5)/count*TAU;vec2 dt=vec2(cos(spot),sin(spot))*ring*0.045;float m=smoothstep(0.024,0.012,length(d/0.49-dt));return Foil(m,angle,0.5,vec2(0.0));}
bool inner=u<0.66;float slot=angle/TAU*(inner?56.0:72.0);bool shifted=mod(floor(slot),2.0)>0.5;vec2 band=inner?(shifted?vec2(0.45,0.61):vec2(0.33,0.49)):(shifted?vec2(0.84,0.99):vec2(0.7,0.85));float across=abs(u-(band.x+band.y)*0.5)/((band.y-band.x)*0.5);float along=abs(fract(slot)-0.5)*2.0;float width=inner?0.72:0.6;float m=smoothstep(1.0,0.78,across)*smoothstep(width,width-0.2,along);return Foil(m,angle,0.5,vec2(0.0));}
Foil stars(vec2 p){Foil best=Foil(0.0,0.0,0.0,vec2(0.0));vec2 g=p/(0.08/uScale);vec2 base=floor(g);
for(int j=-1;j<=1;j++){for(int i=-1;i<=1;i++){vec2 id=base+vec2(float(i),float(j));float pick=hash(id+1.3);vec2 d=g-(id+0.5+(hash2(id)-0.5)*0.55);float m=smoothstep(0.07,0.035,length(d));
if(pick<0.62){float size=mix(0.16,0.5,pow(hash(id+9.0),1.8));float sector=TAU/(pick<0.3?4.0:5.0);float k=abs(fract((atan(d.y,d.x)+hash(id+4.0)*TAU)/sector)-0.5)*2.0;float edge=size*mix(1.0,0.36,pow(k,0.6));m=smoothstep(edge,edge*0.8,length(d));}
if(m>best.mask)best=Foil(m,hash(id+6.0)*TAU,hash(id+8.0),(hash2(id+2.0)-0.5)*0.6);}}return best;}
Foil shards(vec2 p){vec2 g=p*19.0*uScale;vec2 base=floor(g);float best=9.0;float second=9.0;vec2 id=base;
for(int j=-1;j<=1;j++){for(int i=-1;i<=1;i++){vec2 cell=base+vec2(float(i),float(j));float d=length(cell+0.08+hash2(cell)*0.84-g);if(d<best){second=best;best=d;id=cell;}else if(d<second){second=d;}}}
float crack=smoothstep(0.015,0.07,second-best);float shine=0.25+0.75*pow(hash(id+7.7),2.0);return Foil((0.2+0.8*crack)*shine,hash(id+3.17)*TAU,hash(id+11.73),(hash2(id+5.0)-0.5)*0.5);}
Foil cosmos(vec2 p){Foil best=Foil(0.0,0.0,0.0,vec2(0.0));vec2 g=p/(0.16/uScale);vec2 base=floor(g);
for(int j=-1;j<=1;j++){for(int i=-1;i<=1;i++){vec2 id=base+vec2(float(i),float(j));vec2 d=g-(id+0.5+(hash2(id)-0.5)*0.7);float size=mix(0.16,0.52,hash(id+2.0));float r=length(d);float m=max(smoothstep(0.05,0.0,abs(r-size)),smoothstep(size,size-0.04,r)*0.22);
if(m>best.mask)best=Foil(m,hash(id+6.0)*TAU+atan(d.y,d.x)*0.5,hash(id+1.0),(hash2(id+4.0)-0.5)*0.5);}}
vec2 fine=p/(0.035/uScale);vec2 cell=floor(fine);float dots=smoothstep(0.2,0.1,length(fine-cell-0.5-(hash2(cell+9.0)-0.5)*0.6))*step(0.55,hash(cell+2.0));
if(dots>best.mask)best=Foil(dots,hash(cell)*TAU,hash(cell+3.0),(hash2(cell+7.0)-0.5)*0.6);return best;}
Foil rainbow(vec2 p){return Foil(0.86+0.14*hash(floor(p*700.0*uScale)),0.2,0.5,vec2(0.0));}
Foil swirl(vec2 p){vec2 d=p-vec2(0.5,0.42*uAspect);float angle=atan(d.y,d.x);float rays=0.55+0.45*smoothstep(0.3,0.7,abs(fract(angle/TAU*60.0*uScale)-0.5)*2.0);return Foil(rays,angle,length(d),vec2(0.0));}
Foil glitter(vec2 p){vec2 g=p*72.0*uScale;vec2 cell=floor(g);float size=mix(0.18,0.4,hash(cell+3.0));float m=smoothstep(size,size*0.55,length(fract(g)-0.5-(hash2(cell)-0.5)*0.5))*step(0.25,hash(cell+5.0));return Foil(m,hash(cell+7.0)*TAU,hash(cell+9.0),(hash2(cell+11.0)-0.5)*0.9);}
Foil gold(vec2 p){Foil flake=glitter(p*0.8);if(flake.mask>0.5)return flake;float etch=0.55+0.45*smoothstep(0.2,0.8,abs(fract((p.x*0.6+p.y)*140.0*uScale)-0.5)*2.0);return Foil(etch,0.9,0.4,vec2(0.0));}
vec3 sparkles(vec2 p,vec3 halfway,vec2 sweep,float awake){vec2 g=p*62.0;vec2 cell=floor(g);vec2 d=fract(g)-0.5-(hash2(cell)-0.5)*0.36;float spin=hash(cell+3.0)*TAU;d=mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*d;vec2 a=abs(d);float hexagon=max(a.x*0.866+a.y*0.5,a.y);float size=mix(0.22,0.38,hash(cell+2.0));float piece=smoothstep(size,size-0.07,hexagon)*step(0.42,hash(cell+4.0));
vec3 facet=normalize(vec3((hash2(cell+6.0)-0.5)*0.9,1.0));float flash=pow(max(dot(facet,halfway),0.0),6.0);vec3 tint=hue(dot(sweep,vec2(cos(spin),sin(spin)))*1.2+dot(sweep,vec2(0.8,0.6))*0.8+hash(cell+8.0)*0.5);vec3 color=piece*tint*(0.3+1.6*flash)*awake;
vec2 fine=p*210.0;vec2 speckCell=floor(fine);float speck=smoothstep(0.24,0.0,length(fract(fine)-0.5-(hash2(speckCell)-0.5)*0.5))*step(0.72,hash(speckCell+1.0));float speckFlash=pow(max(dot(normalize(vec3((hash2(speckCell+2.0)-0.5)*0.9,1.0)),halfway),0.0),10.0);return color+vec3(1.2)*speck*speckFlash*(1.0-piece);}
void main(){vec2 uv=vec2(gl_FragCoord.x/uSize.x,1.0-gl_FragCoord.y/uSize.y);vec2 p=vec2(uv.x,uv.y*uAspect);vec2 center=vec2(0.5,0.5*uAspect);vec2 q=abs(p-center)-center+uRadius;float outside=length(max(q,0.0))+min(max(q.x,q.y),0.0)-uRadius;float pixel=1.0/uSize.x;float alpha=clamp(0.5-outside/pixel,0.0,1.0);
vec4 sampled=texture(uArt,uv);if(uReady>0.5)alpha*=sampled.a;if(alpha<=0.0){outColor=vec4(0.0);return;}
vec3 art=uReady>0.5?pow(sampled.rgb,vec3(2.2)):vec3(0.12);
mat3 rx=mat3(1.0,0.0,0.0,0.0,cos(uTilt.x),sin(uTilt.x),0.0,-sin(uTilt.x),cos(uTilt.x));mat3 ry=mat3(cos(uTilt.y),0.0,-sin(uTilt.y),0.0,1.0,0.0,sin(uTilt.y),0.0,cos(uTilt.y));mat3 turn=rx*ry;
vec3 world=turn*vec3(p-center,0.0);vec3 view=normalize(transpose(turn)*(vec3(0.0,0.0,uDistance)-world));vec3 lamp=vec3((uLight-0.5)*vec2(1.1,1.1*uAspect),0.9);vec3 light=normalize(transpose(turn)*(lamp-world));vec3 halfway=normalize(light+view);vec2 sweep=light.xy+view.xy;
float sheen=pow(max(halfway.z,0.0),10.0);float shine=pow(max(halfway.z,0.0),80.0);float frame=1.0-smoothstep(uFrame-pixel,uFrame+pixel,-outside);
Foil f;if(uPreset==0)f=bursts(p);else if(uPreset==1)f=stars(p);else if(uPreset==2)f=shards(p);else if(uPreset==3)f=cosmos(p);else if(uPreset==4)f=rainbow(p);else if(uPreset==5)f=swirl(p);else if(uPreset==6)f=glitter(p);else f=gold(p);
vec3 metal=uPreset==7?vec3(1.0,0.74,0.38)*dot(uFoil,vec3(0.3333))*1.15:uFoil;
vec4 look=uPreset==0?vec4(0.25,1.9,0.12,1.0):uPreset==1?vec4(0.6,1.4,0.3,1.0):uPreset==2?vec4(0.9,0.9,0.6,0.5):uPreset==3?vec4(0.7,1.2,0.35,0.85):uPreset==4?vec4(0.0,2.2,0.0,0.45):uPreset==5?vec4(1.6,0.3,0.0,0.4):uPreset==6?vec4(0.9,1.0,0.6,1.0):vec4(0.3,1.0,0.2,0.95);
vec2 dir=vec2(cos(f.angle),sin(f.angle));float phase=dot(sweep,dir)*look.x+dot(sweep,vec2(0.8,0.6))*look.y+f.jitter*look.z;float spoke=1.0;
if(uPreset==5){float facing=dot(normalize(sweep+0.0001),dir);phase=f.jitter*2.4+facing*0.6+length(sweep)*0.8;spoke=0.3+0.7*smoothstep(0.25,0.95,abs(facing));}
vec3 tint=hue(phase);if(uPreset==7)tint=mix(tint,metal,0.65);
float glint=pow(max(dot(normalize(vec3(f.facet,1.0)),halfway),0.0),24.0)*step(0.001,length(f.facet));bool layered=uPreset==2||uPreset==4||uPreset==5||uPreset==7;
vec3 foil=(layered?tint:mix(tint,vec3(1.0),0.12))*(1.15+0.3*sheen)+metal*glint*1.2;float tilted=smoothstep(0.02,0.21,length(sin(uTilt)));float awake=mix(0.2,1.0,tilted);float strength=uIntensity*f.mask*(1.0-frame)*awake;
float band=uPreset==5?spoke:layered?0.25+0.75*smoothstep(0.3,0.95,0.5+0.5*cos(phase*TAU*0.5+1.3)):1.0;
vec3 color=layered?1.0-(1.0-art)*(1.0-clamp(foil*look.w*band*strength,0.0,1.0)):mix(art,foil,clamp(strength*look.w,0.0,1.0));
color+=sparkles(p,halfway,sweep,mix(0.55,1.0,tilted))*uEdge*frame;color+=uFoil*sheen*0.12*frame;color+=vec3(sheen*0.07+shine*0.3)*uGlare;color=pow(clamp(color,0.0,1.0),vec3(1.0/2.2));outColor=vec4(color*alpha,alpha);}`;
const HG_P = { bursts: 0, stars: 1, shards: 2, cosmos: 3, rainbow: 4, swirl: 5, glitter: 6, gold: 7 };
// редкость -> пресет; глиттер (искры на рамке + блёстки) только с «Мифического» (r>=4)
const HG_BY_R = [["rainbow", .5], ["swirl", .45], ["shards", .7], ["stars", .75], ["glitter", .95], ["gold", .95], ["bursts", .95], ["cosmos", .95], ["gold", 1], ["glitter", 1]];
function hgColor(v) { try { const c = document.createElement("canvas").getContext("2d"); c.fillStyle = "#000"; c.fillStyle = v; const s = c.fillStyle; if (s[0] === "#" && s.length === 7) return [1, 3, 5].map(i => Math.pow(parseInt(s.slice(i, i + 2), 16) / 255, 2.2)); } catch (e) {} return [.78, .8, .84]; }
function hgSrc(i) {
  const k = i, c = k % 8, r = Math.floor(k / 8);
  let u = i >= 93 ? ADM_IMG.replace("admin/0.jpg", "new2/" + (i - 93) + ".jpg?v=2") : i >= 73 ? ADM_IMG.replace("admin/0.jpg", "new/" + (i - 73) + ".jpg?v=2") : i >= 70 ? ADM_IMG.replace("0.jpg", (i - 70) + ".jpg") : i >= 64 ? TECH_IMG(i - 64) : i === 63 ? JOSKE_IMG : null;
  if (typeof RQIMG !== "undefined" && S && S.rq2 && S.rq2.d && S.rq2.d[i] && RQIMG[i] !== undefined) u = ADM_IMG.replace("admin/0.jpg", "rq/" + RQIMG[i] + ".jpg?v=1");
  return u ? {u} : {u: "/atlas.jpg", c, r};
}
function hgRR(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function hgTex(i, it, r, ho, img) {
  const W = 504, H = 704, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d"), col = RC[r];
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, col); g.addColorStop(.18, "#2a2a36"); g.addColorStop(1, "#101016");
  hgRR(x, 0, 0, W, H, 40); x.fillStyle = g; x.fill();
  x.lineWidth = 8; x.strokeStyle = col; hgRR(x, 10, 10, W - 20, H - 20, 32); x.stroke();
  x.textBaseline = "alphabetic"; x.font = "700 25px Roboto,sans-serif"; const lw = x.measureText(RARS[r][0]).width;
  x.fillStyle = "#fff"; x.font = "800 44px Roboto,sans-serif"; x.fillText((ho ? "★ " : "") + it[1], 36, 78, W - 72 - lw - 14);
  x.fillStyle = col; x.font = "700 25px Roboto,sans-serif"; x.textAlign = "right"; x.fillText(RARS[r][0], W - 36, 76); x.textAlign = "left";
  const ax = 34, ay = 106, aw = W - 68, ah = 470; hgRR(x, ax, ay, aw, ah, 30);
  const rg = x.createRadialGradient(W / 2, ay + ah * .4, 10, W / 2, ay + ah * .4, ah * .8); rg.addColorStop(0, col); rg.addColorStop(.45, "#1d1d28"); rg.addColorStop(1, "#0b0b10"); x.fillStyle = rg; x.fill();
  x.save(); hgRR(x, ax, ay, aw, ah, 30); x.clip();
  if (img) { const s = hgSrc(i), side = aw - 20; if (s.c !== undefined) { const n = img.naturalWidth / 8, sd = ah + 10; x.drawImage(img, s.c * n, s.r * n, n, n, ax + (aw - sd) / 2, ay - 5, sd, sd); } else { const sc = Math.max(aw / img.naturalWidth, ah / img.naturalHeight); const w = img.naturalWidth * sc, h = img.naturalHeight * sc; x.drawImage(img, ax + (aw - w) / 2, ay + (ah - h) / 2, w, h); } }
  x.restore(); x.lineWidth = 3; x.strokeStyle = "rgba(255,255,255,.22)"; hgRR(x, ax, ay, aw, ah, 30); x.stroke();
  x.fillStyle = "#fff"; x.font = "700 30px Roboto,sans-serif"; x.fillText(r === 8 ? "×40 к тапу" : r === 7 ? "×1 секстилион" : "+" + RARS[r][2] + "% ко всему", 36, 640, 320);
  x.fillStyle = col; x.font = "700 34px Roboto,sans-serif"; x.textAlign = "right"; x.fillText("★".repeat(Math.min(5, r + 1)), W - 36, 642); x.textAlign = "left";
  return cv;
}
function holoGL(root, i, it, r, ho) {
  const cvs = root.querySelector("canvas"), rotor = root.querySelector(".hgl-rotor"), sh = root.querySelector(".hgl-sh");
  const gl = cvs.getContext("webgl2", {alpha: true, premultipliedAlpha: true, antialias: false}); if (!gl) return false;
  const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
  const vs = mk(gl.VERTEX_SHADER, HG_V), fs = mk(gl.FRAGMENT_SHADER, HG_F); if (!vs || !fs) return false;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.bindAttribLocation(pr, 0, "position"); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
  const U = {}; ["uArt", "uSize", "uAspect", "uTilt", "uLight", "uDistance", "uPreset", "uIntensity", "uScale", "uEdge", "uFrame", "uRadius", "uGlare", "uFoil", "uReady"].forEach(n => U[n] = gl.getUniformLocation(pr, n));
  const [pn, inten] = HG_BY_R[r] || HG_BY_R[0], glit = r >= 4;
  const cfg = {preset: HG_P[pn], intensity: Math.min(1, inten + (ho ? .15 : 0)), scale: 1, edge: glit ? .9 : 0, frame: .04, glare: glit ? .6 : .4, foil: hgColor(RC[r]), radius: 14, tilt: 14, hover: 1.04};
  const st = {tx: 0, ty: 0, vx: 0, vy: 0, lx: .36, ly: .26, lvx: 0, lvy: 0, lift: 1, lv: 0, clock: Math.random() * 40}, ptr = {x: .5, y: .5, in: false};
  let ready = false, raf = 0, last = 0, alive = true, visible = true, calm = 0;
  const lite = document.documentElement.classList.contains("lite") || document.body.classList.contains("lite");
  const draw = () => { const w = cvs.width, h = cvs.height; if (!w || !h) return; gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(pr); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(U.uArt, 0); gl.uniform2f(U.uSize, w, h); gl.uniform1f(U.uAspect, h / w); gl.uniform2f(U.uTilt, st.tx * Math.PI / 180, st.ty * Math.PI / 180); gl.uniform2f(U.uLight, st.lx, st.ly); gl.uniform1f(U.uDistance, 1100 / Math.max(1, cvs.clientWidth));
    gl.uniform1i(U.uPreset, cfg.preset); gl.uniform1f(U.uIntensity, cfg.intensity); gl.uniform1f(U.uScale, cfg.scale); gl.uniform1f(U.uEdge, cfg.edge); gl.uniform1f(U.uFrame, cfg.frame); gl.uniform1f(U.uRadius, cfg.radius / Math.max(1, cvs.clientWidth)); gl.uniform1f(U.uGlare, cfg.glare); gl.uniform3f(U.uFoil, cfg.foil[0], cfg.foil[1], cfg.foil[2]); gl.uniform1f(U.uReady, ready ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const sp = (v, vel, t, k, d, h) => { const n = vel + ((t - v) * k - vel * d) * h; return [v + n * h, n]; };
  const destroy = () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); try { gl.deleteTexture(tex); gl.deleteBuffer(buf); gl.deleteProgram(pr); const x = gl.getExtension("WEBGL_lose_context"); x && x.loseContext(); } catch (e) {} };
  const tick = now => {
    raf = 0; if (!alive) return; if (!root.isConnected) { destroy(); return; }
    const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000)); last = now;
    let tX = 0, tY = 0, lX = .36, lY = .26, lift = 1; const drift = !ptr.in;
    if (ptr.in) { tX = (.5 - ptr.y) * 2 * cfg.tilt; tY = (ptr.x - .5) * 2 * cfg.tilt; lX = ptr.x; lY = ptr.y; lift = cfg.hover; }
    else { st.clock += dt; const t = st.clock; tX = Math.sin(t * .7) * cfg.tilt * .28; tY = Math.sin(t * .53 + 1.2) * cfg.tilt * .4; lX = .5 + Math.sin(t * .41) * .42; lY = .38 + Math.sin(t * .33 + .6) * .3; }
    const n = Math.ceil(dt / (1 / 240)), h = dt / n;
    for (let k = 0; k < n; k++) { [st.tx, st.vx] = sp(st.tx, st.vx, tX, 150, 16, h); [st.ty, st.vy] = sp(st.ty, st.vy, tY, 150, 16, h); [st.lx, st.lvx] = sp(st.lx, st.lvx, lX, 220, 30, h); [st.ly, st.lvy] = sp(st.ly, st.lvy, lY, 220, 30, h); [st.lift, st.lv] = sp(st.lift, st.lv, lift, 320, 30, h); }
    rotor.style.transform = `perspective(1100px) scale(${st.lift}) rotateX(${st.tx}deg) rotateY(${st.ty}deg)`; if (sh) sh.style.transform = `translate(${-st.ty * .7}px,${st.tx * .7}px) scale(${.9 + (st.lift - 1) * 1.5})`;
    draw(); if (visible) raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (raf || !alive) return; last = performance.now(); raf = requestAnimationFrame(tick); };
  const resize = () => { const d = Math.min(devicePixelRatio || 1, lite ? 1 : 2), w = Math.max(1, Math.round(cvs.clientWidth * d)), h = Math.max(1, Math.round(cvs.clientHeight * d)); if (cvs.width !== w || cvs.height !== h) { cvs.width = w; cvs.height = h; } draw(); wake(); };
  const ro = new ResizeObserver(resize), io = new IntersectionObserver(e => { visible = e.some(x => x.isIntersecting); if (visible) wake(); });
  const setP = e => { if (e.pointerType === "touch" && e.type === "pointermove" && !e.buttons) return; const b = root.getBoundingClientRect(); ptr.x = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)); ptr.y = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)); ptr.in = true; wake(); };
  const leave = () => { ptr.in = false; wake(); };
  ["pointerenter", "pointermove", "pointerdown"].forEach(t => root.addEventListener(t, setP)); ["pointerleave", "pointercancel", "pointerup"].forEach(t => root.addEventListener(t, leave));
  ro.observe(cvs); io.observe(root);
  const s = hgSrc(i), im = new Image();
  const fail = () => { if (!alive && !root.isConnected) return; destroy(); const fb = root.parentNode && root.parentNode.querySelector(".hc"); if (fb) fb.style.display = ""; root.remove(); };
  cvs.addEventListener("webglcontextlost", e => { e.preventDefault(); fail(); });
  const black = () => { try { const w = cvs.width, h = cvs.height, px = new Uint8Array(4); let sum = 0; for (const [fx, fy] of [[.5, .5], [.3, .4], [.7, .4], [.5, .7], [.3, .75], [.7, .75], [.5, .3]]) { gl.readPixels(Math.floor(w * fx), Math.floor(h * fy), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); sum += px[0] + px[1] + px[2]; } return sum < 40; } catch (e) { return false; } };
  const up = img => { if (!alive) return; try { const c = hgTex(i, it, r, ho, img); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); ready = true; resize(); draw(); if (black()) { fail(); return; } root.dataset.ready = "1"; const fb = root.parentNode && root.parentNode.querySelector(".hc"); if (fb) fb.style.display = "none"; wake(); } catch (e) { fail(); } };
  im.onload = () => up(im); im.onerror = () => up(null); im.src = s.u; resize();
  setTimeout(() => { if (alive && !root.dataset.ready && !ready) up(null); }, 7000);
  return true;
}
function holoMount(host, i, it, r, ho) {
  const d = document.createElement("div"); d.className = "hgl"; d.innerHTML = '<span class="hgl-sh"></span><div class="hgl-rotor"><canvas></canvas></div>';
  host.appendChild(d); const fb = host.querySelector(".hc");
  let ok = false; try { ok = holoGL(d, i, it, r, ho); } catch (e) { ok = false; }
  if (!ok) { d.remove(); return; }
}
