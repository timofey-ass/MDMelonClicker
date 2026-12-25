'use strict';
const API=/^(localhost|127\.0\.0\.1|tmfq-forum\.)/.test(location.hostname)?'':'https://tmfq-forum.timofea71.workers.dev';
const $=s=>document.querySelector(s);
const view=$('#view');
let me=null,token=null,draft=null,turn=0;
try{token=localStorage.getItem('tmfq-token')}catch(e){}
const keep=v=>{token=v;try{v?localStorage.setItem('tmfq-token',v):localStorage.removeItem('tmfq-token')}catch(e){}};

// всё, что ввели люди, попадает на страницу только как текст
function h(tag,attrs,...kids){
  const e=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs||{})){
    if(v===false||v==null)continue;
    if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else if(k==='value')e.value=v;else e.setAttribute(k,v===true?'':v);
  }
  e.append(...kids.flat(Infinity).filter(k=>k!=null&&k!==false&&k!==''));
  return e;
}
const rich=Smiles.rich;
const box=(title,...kids)=>h('section',{class:'win box'},h('div',{class:'tb'},h('span',{},title)),h('div',{class:'in'},kids));
const say=text=>{$('#msg').textContent=text||''};

async function api(path,method='GET',data){
  let r,j;
  try{
    r=await fetch(API+path,{method,headers:{...(data&&{'Content-Type':'application/json'}),...(token&&{Authorization:'Bearer '+token})},body:data&&JSON.stringify(data)});
    j=await r.json();
  }catch(e){throw new Error('Сервер не отвечает, попробуй обновить страницу')}
  if(!r.ok){const err=new Error(j.error||'Ошибка');err.status=r.status;throw err}
  return j;
}
// запускает действие кнопки: блокирует её на время запроса и показывает ошибку
async function act(button,job){
  say('');if(button)button.disabled=true;
  try{await job()}
  catch(e){if(e.status===401&&me){keep(null);me=null;side()}say(e.message);$('#msg').scrollIntoView({block:'nearest'})}
  finally{if(button)button.disabled=false}
}

const CODES='UA AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UG US UY UZ VA VC VE VN VU WS XK YE ZA ZM ZW'.split(' ');
const regions=new Intl.DisplayNames(['ru'],{type:'region'});
const country=c=>c?regions.of(c):'страна не указана';
const countrySelect=value=>{
  const s=h('select',{},h('option',{value:''},'не указывать'),CODES.map(c=>[c,regions.of(c)]).sort((a,b)=>a[1].localeCompare(b[1],'ru')).map(([c,n])=>h('option',{value:c},n)));
  s.value=value||'';return s;
};
const when=t=>new Date(t).toLocaleString('ru',{day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit'});
const avatar=(u,size='')=>u.av?h('img',{class:'ava '+size,src:`${API}/avatar/${u.id}?v=${u.av}`,alt:''}):h('span',{class:'ava '+size,'aria-hidden':'true'},u.name[0]);
const userLink=u=>h('a',{href:'#u-'+u.id},u.name);

// уменьшает картинку прямо в браузере, чтобы она весила немного
async function shrink(file,width,height,crop,maxChars){
  const read=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)});
  if(file.type==='image/gif'){const d=await read(file);if(d.length<=maxChars)return d}
  let img;try{img=await createImageBitmap(file)}catch(e){throw new Error('Не получилось открыть картинку')}
  for(let k=1;k>.2;k*=.8){
    const c=document.createElement('canvas');let sx=0,sy=0,sw=img.width,sh=img.height;
    if(crop){sw=sh=Math.min(sw,sh);sx=(img.width-sw)/2;sy=(img.height-sh)/2;c.width=c.height=Math.round(width*k)}
    else{const z=Math.min(1,width*k/sw,height*k/sh);c.width=Math.max(1,Math.round(sw*z));c.height=Math.max(1,Math.round(sh*z))}
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,sx,sy,sw,sh,0,0,c.width,c.height);
    const d=c.toDataURL('image/jpeg',.82);if(d.length<=maxChars)return d;
  }
  throw new Error('Картинка слишком большая');
}

/* счетчики и «кто на сайте» */
let pets=0,timer=null,petsShown=null;
const random=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join('');
let tab;try{tab=sessionStorage.getItem('tmfq-tab')||random();sessionStorage.setItem('tmfq-tab',tab)}catch(e){tab=random()}
const odo=(id,n)=>{$(id).textContent=String(n).padStart(6,'0')};
async function pulse(){
  clearTimeout(timer);timer=setTimeout(pulse,60000);
  if(document.visibilityState!=='visible')return;
  const day=new Date().toDateString();let visit=true;
  try{visit=localStorage.getItem('tmfq-visit')!==day}catch(e){}
  const n=Math.min(pets,30);pets-=n;
  try{
    const r=await api('/pulse','POST',{id:tab,visit,pets:n});
    try{localStorage.setItem('tmfq-visit',day)}catch(e){}
    petsShown=r.pets+pets;odo('#n-visits',r.visits);odo('#n-pets',petsShown);
    $('#online').replaceChildren(h('b',{},`Сейчас на сайте: ${r.users.length+r.guests}`),
      r.users.length?h('div',{},r.users.map((u,i)=>[i?', ':'',userLink(u)])):'',r.guests?h('div',{class:'muted'},`гостей: ${r.guests}`):'');
  }catch(e){pets+=n}
}
const soon=ms=>{clearTimeout(timer);timer=setTimeout(pulse,ms)};
addEventListener('petted',()=>{pets++;if(petsShown!==null)odo('#n-pets',++petsShown);soon(2000)});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')soon(100)});

/* правая колонка: «Сейчас» и добавленные владельцем кнопки */
async function widgets(){
  try{
    const c=await api('/content');
    const rows=[['Статус',c.status],['Настроение',c.now.mood],['Играю',c.now.playing],['Слушаю',c.now.listening]].filter(r=>r[1]);
    $('#nowbox').hidden=!rows.length;
    $('#now').replaceChildren(...[...rows.map(([k,v])=>h('div',{},h('b',{},k+': '),Smiles.rich(v))),
      c.updated&&h('div',{class:'muted'},'обновлено '+new Date(c.updated).toLocaleDateString('ru'))].filter(Boolean));
    $('#badges').replaceChildren(...c.badges.map(b=>{
      const i=h('img',{src:b.img,alt:'кнопка',loading:'lazy',referrerpolicy:'no-referrer'});
      return b.url?h('a',{href:b.url,target:'_blank',rel:'noopener'},i):i;
    }));
  }catch(e){}
}

/* боковая панель */
function side(){
  const card=$('#me');
  card.replaceChildren(h('div',{class:'tb'},h('span',{},me?'Это ты':'Гость')),h('div',{class:'in'},me
    ?[h('div',{class:'who'},avatar(me),h('div',{},h('b',{},userLink(me)),me.admin&&h('span',{class:'adm'},'админ'),h('div',{class:'muted'},country(me.country)))),
      h('button',{class:'btn small',type:'button',onclick:e=>act(e.target,async()=>{await api('/logout','POST').catch(()=>{});keep(null);me=null;draft=null;side();go('join')})},'Выйти')]
    :[h('p',{},'Ты ещё не на форуме.'),h('a',{class:'btn small',href:'#join'},'Регистрация')]));
  document.querySelectorAll('[data-need]').forEach(a=>a.hidden={user:!me,admin:!me?.admin,guest:!!me}[a.dataset.need]);
  soon(300);
}
const go=route=>{if(location.hash==='#'+route)render();else location.hash=route};

/* вход и регистрация */
function join(){
  let mode='register';
  const name=h('input',{type:'text',required:true,maxlength:20,autocomplete:'username'}),
    pass=h('input',{type:'password',required:true,minlength:6,maxlength:72,autocomplete:'new-password'}),
    land=countrySelect(''),file=h('input',{type:'file',accept:'image/*'}),
    extra=h('div',{},h('label',{},'Страна',land),h('label',{},'Аватарка (можно добавить потом)',file)),
    submit=h('button',{class:'btn main',type:'submit'},'Зарегистрироваться');
  const tab=(m,label)=>h('button',{type:'button',class:m===mode?'on':'',onclick:e=>{mode=m;say('');extra.hidden=m!=='register';submit.textContent=m==='register'?'Зарегистрироваться':'Войти';pass.autocomplete=m==='register'?'new-password':'current-password';[...e.target.parentNode.children].forEach(b=>b.classList.toggle('on',b===e.target))}},label);
  const form=h('form',{onsubmit:e=>{e.preventDefault();act(submit,async()=>{
      const picture=mode==='register'&&file.files[0]?await shrink(file.files[0],128,128,true,80000):null;
      const r=await api('/'+mode,'POST',{name:name.value.trim(),password:pass.value,country:land.value});
      keep(r.token);me=r.user;let note='';
      if(picture)try{me=(await api('/profile','POST',{avatar:picture})).user}catch(err){note=' Аватарку добавь в профиле: '+err.message}
      side();history.replaceState(null,'','#forum');await render();say(`Добро пожаловать, ${me.name}!`+note);
    })}},
    h('label',{},'Ник',name),h('label',{},'Пароль (не бери тот же, что на других сайтах)',pass),extra,submit);
  return [h('div',{class:'join'},
    h('div',{},h('h2',{},'Заходи на форум'),h('div',{class:'tabs'},tab('register','Регистрация'),tab('login','Вход')),h('div',{class:'win'},h('div',{class:'in'},form)),
      h('p',{},h('a',{href:'#forum'},'Посмотреть форум без регистрации'))),
    h('img',{src:'a/char.webp',alt:'Роблокс-персонаж с заячьими ушами'}))];
}

/* форум */
const lastCell=last=>h('div',{class:'last'},last?[h('a',{href:'#t-'+last.tid},rich(last.title)),h('br'),last.name+' · '+when(last.created)]:'пока пусто');
async function forum(){
  const {cats,stats}=await api('/forum');
  return [h('h2',{},'Форум tmfqprojects'),
    !me&&box('Привет, гость',h('p',{},'Читать можно всем, а писать после регистрации.'),h('a',{class:'btn main',href:'#join'},'Зарегистрироваться')),
    h('div',{class:'table'},h('div',{class:'thead'},h('span'),h('span',{},'Раздел'),h('span',{class:'num'},'Темы'),h('span',{class:'num'},'Посты'),h('span',{},'Последнее')),
      cats.map(c=>h('div',{class:'line'},h('span',{class:'ico'},Smiles.img(c.icon)),h('div',{},h('a',{class:'title',href:'#c-'+c.id},c.name),h('div',{class:'muted'},c.desc)),h('span',{class:'num'},c.topics),h('span',{class:'num'},c.posts),lastCell(c.last)))),
    h('div',{class:'stats'},box('Статистика',`Участников: ${stats.users} · Сообщений: ${stats.posts}`,stats.newest&&[h('br'),'Новенький: ',userLink(stats.newest)]))];
}

async function category(id){
  const {cat,topics}=await api('/topics/'+id);
  const may=me&&(!cat.adminOnly||me.admin);
  const title=h('input',{type:'text',required:true,minlength:3,maxlength:80}),text=h('textarea',{required:true,maxlength:3000}),send=h('button',{class:'btn main',type:'submit'},'Создать тему');
  const form=h('form',{class:'win box',hidden:true,onsubmit:e=>{e.preventDefault();act(send,async()=>{const r=await api('/topics','POST',{cat:cat.id,title:title.value,text:text.value});go('t-'+r.id)})}},
    h('div',{class:'tb'},h('span',{},'Новая тема')),h('div',{class:'in'},h('label',{},'Название',title),h('label',{},'Сообщение',text),Smiles.picker(text),send));
  return [h('div',{class:'crumbs'},h('a',{href:'#forum'},'Форум'),' › '+cat.name),
    h('div',{class:'row between'},h('h2',{},Smiles.img(cat.icon),' '+cat.name),may?h('button',{class:'btn',type:'button',onclick:()=>{form.hidden=!form.hidden;if(!form.hidden)title.focus()}},'+ Новая тема'):!me&&h('a',{class:'btn',href:'#join'},'Зарегистрируйся, чтобы писать')),
    form,
    h('div',{class:'table'},h('div',{class:'thead'},h('span'),h('span',{},'Тема'),h('span',{class:'num'},'Ответы'),h('span'),h('span',{},'Последнее')),
      topics.map(t=>h('div',{class:'line'},avatar(t.author),h('div',{},h('a',{class:'title',href:'#t-'+t.id},rich(t.title)),h('div',{class:'muted'},'автор: ',userLink(t.author),t.author.country&&' · '+country(t.author.country))),h('span',{class:'num'},t.replies),h('span'),lastCell(t.last))),
      !topics.length&&h('div',{class:'line'},h('span'),h('div',{},'Тем пока нет.')))];
}

async function topic(id){
  const d=await api('/topic/'+id);
  const post=(p,i)=>h('article',{class:'post'},
    h('div',{class:'author'},userLink(p.user),p.user.admin&&h('span',{class:'adm'},'админ'),avatar(p.user,'big'),h('div',{class:'muted'},country(p.user.country),h('br'),'сообщений: '+p.user.posts)),
    h('div',{class:'text'},h('div',{class:'meta'},h('span',{},when(p.created)),h('span',{},'#'+(i+1),' ',me&&(me.admin||me.id===p.user.id)&&h('button',{class:'btn small',type:'button',onclick:e=>{if(!confirm(i?'Удалить сообщение?':'Удалить всю тему?'))return;act(e.target,async()=>{const r=await api('/post/'+p.id,'DELETE');r.topicGone?go('c-'+d.cat.id):await render()})}},'удалить'))),rich(p.text)));
  const text=h('textarea',{required:true,maxlength:3000}),send=h('button',{class:'btn main',type:'submit'},'Ответить');
  return [h('div',{class:'crumbs'},h('a',{href:'#forum'},'Форум'),' › ',h('a',{href:'#c-'+d.cat.id},d.cat.name),' › ',rich(d.topic.title)),
    h('h2',{},rich(d.topic.title)),d.posts.map(post),
    me?h('form',{class:'win box',onsubmit:e=>{e.preventDefault();act(send,async()=>{await api('/post','POST',{topic:d.topic.id,text:text.value});await render();scrollTo(0,document.body.scrollHeight)})}},h('div',{class:'tb'},h('span',{},'Твой ответ')),h('div',{class:'in'},text,Smiles.picker(text),send))
      :box('Ответить',h('a',{class:'btn main',href:'#join'},'Зарегистрируйся, чтобы ответить'))];
}

/* участники и профили */
async function members(){
  const {users}=await api('/users');
  return [h('h2',{},'Участники'),h('div',{class:'members'},users.map(u=>h('a',{href:'#u-'+u.id},avatar(u),h('div',{},h('b',{},u.name),u.admin&&h('span',{class:'adm'},'админ'),h('div',{class:'muted'},country(u.country)))))),!users.length&&h('p',{},'Пока никого.')];
}
async function userPage(id){
  const {user:u}=await api('/users/'+id);
  return [h('div',{class:'crumbs'},h('a',{href:'#members'},'Участники'),' › '+u.name),
    box(u.name,h('div',{class:'who'},avatar(u,'big'),h('div',{},h('b',{},u.name),u.admin&&h('span',{class:'adm'},'админ'),h('div',{},country(u.country)),h('div',{class:'muted'},`на форуме с ${when(u.created)} · сообщений: ${u.posts}`))),
      me?.id===u.id&&h('p',{},h('a',{class:'btn',href:'#profile'},'Изменить аватарку и страну')))];
}
function profile(){
  if(!me)return join();
  const land=countrySelect(me.country),file=h('input',{type:'file',accept:'image/*'}),save=h('button',{class:'btn main',type:'submit'},'Сохранить');
  const update=(button,data)=>act(button,async()=>{me=(await api('/profile','POST',data)).user;side();await render();say('Сохранено')});
  return [h('h2',{},'Мой профиль'),box(me.name,h('form',{onsubmit:e=>{e.preventDefault();act(save,async()=>{const data={country:land.value};if(file.files[0])data.avatar=await shrink(file.files[0],128,128,true,80000);await update(null,data)})}},
    h('div',{class:'who'},avatar(me,'big'),h('div',{},h('b',{},me.name),h('div',{},country(me.country)))),
    h('label',{},'Новая аватарка',file),h('label',{},'Страна',land),
    h('div',{class:'row'},save,me.av&&h('button',{class:'btn',type:'button',onclick:e=>update(e.target,{avatar:null})},'Убрать аватарку'))))];
}

/* страница «Обо мне» */
const pictureUrl=p=>p==='melons'?'a/melons.jpg':p==='rime'?'a/rime.webp':Number.isInteger(p)?`${API}/image/${p}`:'';
// вставка записи; свернутая показывает только верхушку, пока не нажать «Развернуть»
function embedded(x){
  const e=Embed.show(x.embed);
  if(!e||!x.folded)return e;
  const body=h('div',{class:'body',inert:true},e);
  const button=h('button',{class:'btn small',type:'button','aria-expanded':'false',onclick:()=>{
    const open=fold.classList.toggle('unfolded');body.inert=!open;button.textContent=open?'Свернуть':'Развернуть';button.setAttribute('aria-expanded',open);
  }},'Развернуть');
  const fold=h('div',{class:'fold'},body,button);
  return fold;
}
const feed=items=>h('div',{class:'scroll'},items.map(n=>h('div',{},h('p',{class:'wordy'},h('b',{},n.date),'\n',rich(n.text)),embedded(n))),!items.length&&h('p',{},'Пока пусто.'));
function project(p){
  const src=pictureUrl(p.image);
  const inner=[h('h3',{},rich(p.title)),p.desc&&h('p',{class:'wordy'},rich(p.desc)),
    !p.cover&&src&&h('img',{class:'pic',src,alt:p.title}),embedded(p),
    p.links.map(l=>h('a',{class:'btn go',href:l.url,target:'_blank',rel:'noopener'},rich(l.label)))];
  return h('article',{class:'win box project'},h('div',{class:'tb'},h('span',{},p.title+'.exe')),
    p.cover&&src?h('div',{class:'patch',style:`background-image:url("${src}")`},h('div',{class:'plate'},inner)):h('div',{class:'in'},inner));
}
async function info(){
  const c=await api('/content');
  return [me?.admin&&h('div',{class:'row'},h('a',{class:'btn main',href:'#admin'},Smiles.img('king'),' Изменить эту страницу')),
    box('Привет',h('div',{class:'hello'},h('img',{tabindex:0,src:'a/char.webp',alt:'Роблокс-персонаж с заячьими ушами в зелёном свитере'}),h('div',{},h('h2',{},'Добро пожаловать на tmfqprojects'),h('p',{class:'wordy'},'Это мой личный сайт. Тут лежат мои проекты и новости о них.')))),
    h('section',{class:'win box about'},h('div',{class:'tb'},h('span',{},'Обо мне')),h('div',{class:'in'},h('div',{class:'who'},h('img',{class:'ava',src:'a/kot.jpg',alt:'Кот на аватарке'}),h('div',{},h('b',{},'tmfq'),h('div',{class:'wordy'},rich(c.about)))),h('hr'),h('b',{},'Статус:'),h('p',{class:'wordy'},rich(c.status)))),
    h('div',{class:'two'},box('Новости',feed(c.news)),box('Что нового',feed(c.changes))),
    h('h2',{},'Мои проекты'),c.projects.map(project)];
}

/* админка */
async function admin(){
  if(!me?.admin)return [h('h2',{},'Админка'),h('p',{},'Сюда может зайти только админ.')];
  draft||=await api('/content');
  draft.now||={};draft.badges||=[];
  const redraw=async()=>{const y=scrollY;await render();scrollTo(0,y)};
  const field=(label,obj,key,tag='input',max=200)=>h('label',{},label,h(tag,{type:tag==='input'&&'text',maxlength:max,value:obj[key]||'',oninput:e=>obj[key]=e.target.value}));
  const remove=(list,i,what)=>h('button',{class:'btn small',type:'button',onclick:()=>{if(confirm(`Удалить ${what}?`)){list.splice(i,1);redraw()}}},'удалить');
  const insert=obj=>{
    const preview=h('div',{},Embed.show(obj.embed));
    const folded=h('input',{type:'checkbox',onchange:e=>obj.folded=e.target.checked});folded.checked=!!obj.folded;
    return [h('label',{},'Вставка: ссылка или код (не обязательно)',h('textarea',{class:'code',maxlength:5000,placeholder:'ссылка на видео, пост, трек, картинку, сайт или <iframe …>',value:obj.embed||'',
      oninput:e=>obj.embed=e.target.value,onchange:()=>preview.replaceChildren(...[Embed.show(obj.embed)||(obj.embed.trim()&&h('p',{class:'muted'},'Не понял эту вставку: нужна ссылка https:// или код, начинающийся с <'))].filter(Boolean))})),
      h('label',{},folded,' показывать вставку свернутой, с кнопкой «Развернуть»'),preview];
  };
  const today=new Date().toLocaleDateString('ru');
  const entries=(title,list,add)=>box(title,h('button',{class:'btn',type:'button',onclick:()=>{list.unshift({date:today,text:'',embed:''});redraw()}},add),
    list.map((n,i)=>h('div',{class:'edit'},field('Дата',n,'date','input',20),field('Текст',n,'text','textarea',1000),insert(n),remove(list,i,'запись'))));
  const projectForm=(p,i)=>{
    while(p.links.length<3)p.links.push({label:'',url:''});
    const src=pictureUrl(p.image),file=h('input',{type:'file',accept:'image/*',onchange:e=>e.target.files[0]&&act(e.target,async()=>{const data=await shrink(e.target.files[0],900,900,false,690000);p.image=(await api('/image','POST',{data})).id;await redraw();say('Картинка загружена, нажми «Сохранить»')})});
    const cover=h('input',{type:'checkbox',onchange:e=>p.cover=e.target.checked});cover.checked=p.cover;
    return h('div',{class:'edit'},field('Название',p,'title','input',60),field('Описание',p,'desc','textarea',600),
      src&&h('img',{class:'pic',src,alt:'',width:180}),h('label',{},'Новая картинка',file),h('label',{},cover,' картинка фоном окна'),
      src&&h('button',{class:'btn small',type:'button',onclick:()=>{p.image='';redraw()}},'убрать картинку'),
      insert(p),
      p.links.map((l,n)=>h('div',{class:'two'},field(`Кнопка ${n+1}: надпись`,l,'label','input',40),field('ссылка https://',l,'url','input',300))),
      h('div',{class:'row'},i>0&&h('button',{class:'btn small',type:'button',onclick:()=>{draft.projects.splice(i-1,0,draft.projects.splice(i,1)[0]);redraw()}},'поднять выше'),remove(draft.projects,i,'проект')));
  };
  const save=h('button',{class:'btn main',type:'button',onclick:e=>act(e.target,async()=>{
    const doc=structuredClone(draft);
    [...doc.news,...doc.changes,...doc.projects].forEach(x=>{x.embed=(x.embed||'').trim();if(x.embed&&!Embed.parse(x.embed))throw new Error('Не понял вставку: '+x.embed.slice(0,60))});
    doc.news=doc.news.filter(n=>n.text.trim()||n.embed);doc.changes=doc.changes.filter(n=>n.text.trim()||n.embed);
    doc.projects.forEach(p=>{p.links=p.links.filter(l=>l.label.trim()||l.url.trim())});
    doc.badges=doc.badges.filter(b=>b.img.trim()||b.url.trim());
    await api('/content','PUT',doc);draft=null;widgets();go('info');setTimeout(()=>say('Сохранено, все это уже видят'),300);
  })},'Сохранить');
  return [h('h2',{},'Админка'),
    box('Статус и обо мне',field('Статус',draft,'status'),field('Коротко обо мне',draft,'about','textarea',500)),
    box('Сейчас (правая колонка)',field('Настроение',draft.now,'mood','input',80),field('Играю',draft.now,'playing','input',80),field('Слушаю',draft.now,'listening','input',80)),
    box('Свои кнопки и штампы',h('p',{class:'muted'},'Кнопки друзей 88×31 или штампы: адрес картинки и, если нужно, ссылка.'),
      draft.badges.map((b,i)=>h('div',{class:'edit'},field('Картинка https://',b,'img','input',300),field('Ссылка при нажатии',b,'url','input',300),remove(draft.badges,i,'кнопку'))),
      h('button',{class:'btn',type:'button',onclick:()=>{draft.badges.push({img:'',url:''});redraw()}},'+ Добавить кнопку')),
    entries('Новости',draft.news,'+ Добавить новость'),
    entries('Что нового',draft.changes,'+ Добавить запись'),
    box('Проекты',draft.projects.map(projectForm),h('button',{class:'btn',type:'button',onclick:()=>{draft.projects.push({title:'Новый проект',desc:'',image:'',cover:false,embed:'',links:[]});redraw()}},'+ Добавить проект')),
    h('div',{class:'savebar row'},save,h('button',{class:'btn',type:'button',onclick:()=>{draft=null;redraw()}},'Отменить изменения'))];
}

/* переходы по разделам */
const TITLES={join:'Регистрация',forum:'Форум',members:'Участники',info:'Обо мне',profile:'Мой профиль',admin:'Админка'};
async function render(){
  const id=++turn;
  let route=location.hash.slice(1)||(me?'forum':'join');
  if(route==='join'&&me)route='forum';
  const [,kind,arg]=route.match(/^([ctu])-(\w+)$/)||[];
  const group={c:'forum',t:'forum',u:'members'}[kind]||(TITLES[route]?route:'forum');
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.dataset.r===group));
  $('#wtitle').textContent='tmfqprojects — '+TITLES[group];
  say('');
  const pages={join,forum,members,info,profile,admin};
  try{
    const nodes=await(kind==='c'?category(arg):kind==='t'?topic(arg):kind==='u'?userPage(arg):(pages[route]||forum)());
    if(id!==turn)return;
    view.replaceChildren(...nodes.flat().filter(Boolean));words(view);
  }catch(e){
    if(id!==turn)return;
    view.replaceChildren(h('p',{},h('button',{class:'btn',type:'button',onclick:render},'Попробовать ещё раз')));say(e.message);
  }
}
(async()=>{
  const site=/\.(surge\.sh|workers\.dev)$/.test(location.hostname)?location.origin:'https://tmfq-forum.timofea71.workers.dev';
  $('#code').value=`<a href="${site}/"><img src="${site}/button.gif" width="150" height="20" alt="tmfqprojects"></a>`;
  if(token)try{me=(await api('/me')).user}catch(e){if(e.status===401)keep(null)}
  side();words($('#side'));widgets();
  addEventListener('hashchange',async()=>{await render();if($('#content').getBoundingClientRect().top<0||innerWidth<720)$('#content').scrollIntoView({behavior:'smooth'})});
  await render();
})();
