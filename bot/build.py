import json
d=json.load(open('data.json'))
for k in ('FREE_EVERY',): d.pop(k,None)
head=open('app_head.html').read(); js=open('app.js').read().replace('/*PART3*/',open('part3.js').read().replace('/*CHESS*/',open('chess.js').read()).replace('/*DM*/',open('dm.js').read()).replace('/*SG*/',open('stunt.js').read()).replace('/*BG*/',open('bg.js').read()))
ic=open("icons.json").read()
SH='if(window.__SHELL){var f=document.createElement("div");f.id="shellf";f.innerHTML=\'<iframe src="\'+location.pathname+location.search+\'" allow="autoplay; clipboard-write; fullscreen; vibrate"></iframe>\';document.body.appendChild(f);throw new Error("shell")}\n'
html=head+"<script>"+SH+"const D="+json.dumps(d,ensure_ascii=False)+";const IC="+ic+";const I18N="+open("i18n.json").read()+";\n"+js+"\n</script></body></html>\n"
import hashlib
BV=hashlib.md5(html.encode()).hexdigest()[:8]
html=html.replace('__BUILD__',BV)
open('index.html','w').write(html)
CH=open('chess.js').read()
TPL=open('worker_tpl.js').read().replace('__BUILD__',BV).replace('/*CHESS*/',CH).replace('__ANN__',json.dumps([c for c in d['CHANGES'] if c[0]==d.get('ANNV',d['CHANGES'][0][0])][0],ensure_ascii=False))
w=TPL.replace('__HTML__',json.dumps(html,ensure_ascii=False).replace('</','<\\/'))
open('worker.js','w').write(w)
print(len(html),len(w))

sm=TPL.replace('async function getHtml(env) { return HTML; }','').replace('const HTML = __HTML__;','''const HTML_URL = "https://raw.githubusercontent.com/timofey-ass/MDMelonClicker/main/bot/src/index.html";
async function getHtml(env) {
  // основной путь: страница лежит в Workers Static Assets (public/game.html); запасной: GitHub raw
  if (env && env.ASSETS) { const r = await env.ASSETS.fetch("https://assets.local/game.html"); if (r.ok) return r.text(); }
  const r = await fetch(HTML_URL, {cf: {cacheTtl: 30, cacheEverything: true}});
  if (!r.ok) throw new Error("html " + r.status);
  return r.text();
}''').replace('return new Response(HTML, {','return new Response(await getHtml(env), {').replace('new Response(HTML.replace(','new Response((await getHtml(env)).replace(')
open('worker_small.js','w').write(sm)
import os
os.makedirs('../public',exist_ok=True)
open('../public/game.html','w').write(html)
