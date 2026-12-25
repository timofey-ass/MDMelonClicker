'use strict';
const CAT=[0,1,2,3].map(i=>`a/pet${i}.webp`);
const off={};
const still=()=>document.body.classList.contains('paused')||document.hidden;
(()=>{const bg=document.getElementById('bg');let s=7,r=()=>(s=s*16807%2147483647)/2147483647,h='<rect width="1600" height="900" fill="#06140c"/>';
for(const [fill,base,win] of [['#0b2214',260,.05],['#081a0f',420,.1],['#040f08',620,.08]])for(let x=0;x<1600;){const w=60+r()*130,y=base+r()*200;h+=`<rect x="${x}" y="${y}" width="${w}" height="${900-y}" fill="${fill}"/>`;for(let i=x+10;i<x+w-10;i+=22)for(let j=y+14;j<900;j+=30)if(r()<win)h+=`<rect x="${i}" y="${j}" width="7" height="9" fill="#7dff95" opacity="${.25+r()*.6}"${r()<.35?` class="tw" style="animation-delay:-${(r()*3).toFixed(2)}s"`:''}/>`;x+=w+4}
bg.innerHTML=h;
})();
(()=>{const h=document.querySelector('.banner h1');const depth=i=>Array.from({length:11},(_,k)=>`${((5.5-i)*.09*(k+1)).toFixed(1)}px ${((k+1)*.85).toFixed(1)}px 0 hsl(96 92% ${54-k*2}%)`).join();h.innerHTML=[...h.textContent].map((c,i)=>`<b aria-hidden="true" style="animation-delay:${i*.1}s;z-index:${20-Math.round(Math.abs(i-5.5))};text-shadow:${depth(i)}">${c}</b>`).join('');
})();
{
const c=document.getElementById('noise'),g=c.getContext('2d'),img=g.createImageData(c.width,c.height);
const draw=()=>{for(let i=0;i<img.data.length;i+=4){const v=Math.random()*255;img.data[i]=v*.6;img.data[i+1]=v;img.data[i+2]=v*.6;img.data[i+3]=255}g.putImageData(img,0,0)};
draw();setInterval(()=>{if(!still()&&!off.noise)draw()},150);
const apply=()=>{document.getElementById('fx').hidden=!!off.scan;c.style.display=off.noise?'none':'';document.querySelector('.mq').style.display=off.mq?'none':'';document.body.classList.toggle('paused',!!off.anim);document.body.classList.toggle('nocat',!!off.cat);document.getElementById('neo').disabled=!!off.classic};
off.anim=matchMedia('(prefers-reduced-motion:reduce)').matches;try{Object.assign(off,JSON.parse(localStorage.getItem('tmfq-fx')))}catch(e){}
document.querySelectorAll('[data-k]').forEach(b=>{b.checked=!!off[b.dataset.k];b.onchange=()=>{off[b.dataset.k]=b.checked;apply();try{localStorage.setItem('tmfq-fx',JSON.stringify(off))}catch(e){}}});apply();
}
{
const add=(cls,x,y,text,dur)=>{const e=document.createElement('i');e.className=cls;e.textContent=text;e.style.left=x+'px';if(y!==null)e.style.top=y+'px';if(dur)e.style.animationDuration=dur+'s';e.onanimationend=()=>e.remove();document.body.append(e)};
setInterval(()=>{if(!still())add('leaf',Math.random()*innerWidth,null,'',5+Math.random()*5)},600);
const root=document.documentElement;let f=0,mx=0,my=0,seen=false,last=0;
const ghosts=Array.from({length:7},(_,i)=>{const g=document.createElement('img');g.className='ghost';g.alt='';g.style.opacity=.7-i*.09;document.body.append(g);return{g,x:0,y:0,s:1-i*.08}});
const move=(x,y,time)=>{if(!seen)ghosts.forEach(o=>{o.x=x;o.y=y});seen=true;mx=x;my=y;if(!still()&&time-last>45){last=time;add('spark',x+10+Math.random()*14,y+16+Math.random()*10,'✦')}};
addEventListener('pointermove',e=>move(e.clientX,e.clientY,e.timeStamp));
addEventListener('touchmove',e=>{if(!e.target.closest('.pet'))move(e.touches[0].clientX,e.touches[0].clientY,e.timeStamp)},{passive:true});
const follow=()=>{let px=mx,py=my;for(const o of ghosts){o.x+=(px-o.x)*.38;o.y+=(py-o.y)*.38;px=o.x;py=o.y;const far=seen&&Math.hypot(o.x-mx,o.y-my)>3;o.g.style.display=far?'block':'none';if(far)o.g.style.transform=`translate(${o.x-CUR.hx}px,${o.y-CUR.hy}px) scale(${o.s})`}requestAnimationFrame(follow)};
requestAnimationFrame(follow);
root.style.setProperty('--hand',`url(${CUR.hand}) ${CUR.hh}`);root.style.setProperty('--text',`url(${CUR.text}) ${CUR.th}`);
const tick=()=>{root.style.cursor=`url(${CUR.arrow[f]}) ${CUR.ah},auto`;ghosts.forEach(o=>o.g.src=CUR.arrow[f])};
tick();setInterval(()=>{if(!still()){f=(f+1)%CUR.arrow.length;tick()}},100);
}
{
const rc=document.getElementById('rain'),rx=rc.getContext('2d');let drops=[];
const size=()=>{rc.width=innerWidth;rc.height=innerHeight;drops=Array.from({length:Math.ceil(innerWidth/18)},()=>({y:Math.random()*innerHeight,v:6+Math.random()*12,c:[]}))};
size();addEventListener('resize',size);
setInterval(()=>{if(still())return;rx.clearRect(0,0,rc.width,rc.height);rx.font='15px monospace';drops.forEach((d,i)=>{d.y+=d.v;d.c.unshift(Math.random()<.5?'0':'1');d.c.length=Math.min(d.c.length,14);d.c.forEach((ch,k)=>{rx.fillStyle=k?`rgba(57,255,20,${.55*(1-k/14)})`:'#d8ffd0';rx.fillText(ch,i*18+4,d.y-k*16)});if(d.y>rc.height+220){d.y=-20;d.v=6+Math.random()*12}})},80);
}
(()=>{const pet=document.createElement('div');pet.className='pet';pet.tabIndex=0;pet.setAttribute('role','button');pet.setAttribute('aria-label','Кот-арбуз: нажми, чтобы погладить, или перетащи');
const say=document.createElement('span'),pic=document.createElement('img');say.className='say';pic.alt='';pet.append(say,pic);document.body.append(pet);
const face=i=>pic.src=CAT[i];CAT.forEach(u=>new Image().src=u);
let x=innerWidth<720?1e5:10,y=1e5,mood=3,busy=false,down=null,calm,rub=0,px=null,py=null;
const place=()=>{const w=pet.offsetWidth||104,h=w*1.08;x=Math.max(0,Math.min(x,innerWidth-w));y=Math.max(30,Math.min(y,document.documentElement.clientHeight-h-4));pet.style.transform=`translate(${x}px,${y}px)`};
const rest=ms=>{clearTimeout(calm);calm=setTimeout(()=>{busy=false;say.textContent='';pet.classList.remove('love');face(mood)},ms)};
const hearts=()=>{for(let i=0;i<4;i++){const h=document.createElement('i');h.className='heart';h.append(Smiles.img('air_kiss'));h.style.left=x+Math.random()*pet.offsetWidth+'px';h.style.top=y+Math.random()*40+'px';h.style.animationDelay=i*.1+'s';h.onanimationend=()=>h.remove();document.body.append(h)}};
const love=()=>{dispatchEvent(new Event('petted'));busy=true;pet.classList.add('love');face(0);say.replaceChildren('Мур ',Smiles.img('man_in_love'));hearts();setTimeout(()=>{if(pet.classList.contains('love'))face(1)},500);rest(1600)};
pet.addEventListener('pointerdown',e=>{e.preventDefault();pet.setPointerCapture(e.pointerId);down={sx:e.clientX,sy:e.clientY,dx:e.clientX-x,dy:e.clientY-y,moved:false}});
pet.addEventListener('pointermove',e=>{
if(down){if(!down.moved&&Math.hypot(e.clientX-down.sx,e.clientY-down.sy)<10)return;down.moved=true;busy=true;clearTimeout(calm);pet.classList.remove('love');pet.classList.add('held');face(2);say.textContent='Дай газяву';x=e.clientX-down.dx;y=e.clientY-down.dy;place()}
else if(e.pointerType==='mouse'){if(px!==null)rub+=Math.hypot(e.clientX-px,e.clientY-py);px=e.clientX;py=e.clientY;if(rub>260){rub=0;love()}}});
const up=e=>{if(!down)return;const moved=down.moved;down=null;pet.classList.remove('held');if(moved)rest(2000);else if(e.type==='pointerup')love()};
pet.addEventListener('pointerup',up);pet.addEventListener('pointercancel',up);
pet.addEventListener('pointerleave',()=>{rub=0;px=null});
pet.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();love()}});
addEventListener('resize',place);face(mood);place();
setInterval(()=>{if(busy||still())return;mood=Math.random()<.5?2:3;face(0);setTimeout(()=>{if(!busy)face(mood)},170)},3500);
})();

// слова прыгают при наведении
function words(root){root.querySelectorAll('h2,h3,.wordy').forEach(el=>{const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);nodes.forEach(n=>n.replaceWith(...n.data.split(/(\s+)/).filter(Boolean).map(s=>{if(!s.trim())return s;const w=document.createElement('span');w.className='w';w.textContent=s;return w})))})}
