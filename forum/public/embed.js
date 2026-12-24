/* Вставки: ссылка или встраиваемый код с любого сайта.
   Чужой HTML никогда не попадает в саму страницу, он живет только внутри iframe:
   либо по адресу другого сайта, либо в песочнице без доступа к нашему сайту. */
const Embed=(()=>{
  const ALLOW='encrypted-media; picture-in-picture; fullscreen; clipboard-write';
  // свои адреса во фрейм не пускаем: там лежит токен входа
  const own=host=>host===location.host||host==='tmfq-forum.timofea71.workers.dev';

  function webUrl(s){
    s=(s||'').trim();
    if(s.startsWith('//'))s='https:'+s;
    else if(/^[\w-]+(\.[\w-]+)+(\/|$)/.test(s))s='https://'+s;
    try{
      const u=new URL(s);
      if(u.protocol==='http:')u.protocol='https:';
      return u.protocol==='https:'&&!own(u.host)?u:null;
    }catch{return null}
  }

  const frame=(src,height,link)=>({type:'frame',src,height,link});
  const youtube=(path,link)=>({type:'video',src:'https://www.youtube-nocookie.com/embed/'+path,link});

  function fromUrl(u){
    const host=u.hostname.replace(/^(www|m|music)\./,''),p=u.pathname,link=u.href;
    let m;
    if(host==='youtu.be'||host==='youtube.com'||host==='youtube-nocookie.com'){
      const id=host==='youtu.be'?p.slice(1,12):u.searchParams.get('v')||p.match(/^\/(?:shorts|live|embed)\/([\w-]{11})(?![\w-])/)?.[1];
      const t=parseInt(u.searchParams.get('t')||u.searchParams.get('start'),10);
      if(/^[\w-]{11}$/.test(id))return youtube(id+(t?'?start='+t:''),link);
      const list=u.searchParams.get('list');
      if(/^[\w-]+$/.test(list||''))return youtube('videoseries?list='+list,link);
    }
    if(host==='t.me'&&(m=p.match(/^\/(?:s\/)?([A-Za-z]\w{3,})\/(\d+)\/?$/)))return frame(`https://t.me/${m[1]}/${m[2]}?embed=1`,420,link);
    if(host==='open.spotify.com'&&(m=p.match(/^\/(?:intl-\w+\/)?(?:embed\/)?(track|album|playlist|artist|episode|show)\/(\w+)/)))
      return frame(`https://open.spotify.com/embed/${m[1]}/${m[2]}`,/track|episode/.test(m[1])?152:380,link);
    if(host==='soundcloud.com'&&/^\/[^/]+\/./.test(p))return frame('https://w.soundcloud.com/player/?url='+encodeURIComponent(link),166,link);
    if(host==='tiktok.com'&&(m=p.match(/\/video\/(\d+)/)))return frame('https://www.tiktok.com/embed/v2/'+m[1],740,link);
    if(host==='vimeo.com'&&(m=p.match(/^\/(\d+)/)))return {type:'video',src:'https://player.vimeo.com/video/'+m[1],link};
    if(host==='twitch.tv'||host==='clips.twitch.tv'){
      const parent='&parent='+location.hostname;
      const clip=host==='clips.twitch.tv'?p.match(/^\/([\w-]+)$/):p.match(/\/clip\/([\w-]+)/);
      if(clip&&clip[1]!=='embed')return {type:'video',src:`https://clips.twitch.tv/embed?clip=${clip[1]}${parent}`,link};
      if((m=p.match(/^\/videos\/(\d+)/)))return {type:'video',src:`https://player.twitch.tv/?video=v${m[1]}&autoplay=false${parent}`,link};
      if(host==='twitch.tv'&&(m=p.match(/^\/(\w+)\/?$/)))return {type:'video',src:`https://player.twitch.tv/?channel=${m[1]}&autoplay=false${parent}`,link};
    }
    if((host==='x.com'||host==='twitter.com')&&(m=p.match(/\/status\/(\d+)/)))return frame('https://platform.twitter.com/embed/Tweet.html?id='+m[1],560,link);
    if(host==='instagram.com'&&(m=p.match(/\/(p|reel|tv)\/([\w-]+)/)))return frame(`https://www.instagram.com/${m[1]}/${m[2]}/embed`,560,link);
    if(/\.(jpe?g|png|gif|webp|avif)$/i.test(p))return {type:'img',src:link};
    if(/\.(mp4|webm|mov)$/i.test(p))return {type:'movie',src:link};
    if(/\.(mp3|ogg|wav|m4a)$/i.test(p))return {type:'audio',src:link};
    return frame(link,420,link);
  }

  function fromCode(code){
    const doc=new DOMParser().parseFromString(code,'text/html'); // разбор без запуска скриптов
    const pick=(selector,attr)=>[...doc.querySelectorAll(selector)].pop()?.getAttribute(attr);
    // у виджетов с <script> есть обычный адрес, по нему они работают надежнее
    const post=pick('[data-telegram-post]','data-telegram-post');
    const known=webUrl(post?'https://t.me/'+post:pick('blockquote.tiktok-embed[cite]','cite')||pick('blockquote.twitter-tweet a[href*="/status/"]','href')||pick('[data-instgrm-permalink]','data-instgrm-permalink'));
    if(known)return fromUrl(known);
    const frames=doc.querySelectorAll('iframe');
    if(frames.length===1&&!doc.querySelector('script')){
      const u=webUrl(frames[0].getAttribute('src'));
      if(!u)return null;
      const h=frames[0].getAttribute('height')||frames[0].style.height;
      if(/youtube(-nocookie)?\.com$|player\.vimeo\.com$/.test(u.hostname))return {type:'video',src:u.href,link:u.href};
      return frame(u.href,/^\d+(px)?$/.test(h||'')?Math.min(Math.max(parseInt(h,10),80),1200):420,u.href);
    }
    return {type:'code',code};
  }

  function parse(value){
    const v=(value||'').trim();
    if(!v)return null;
    if(v.startsWith('<'))return fromCode(v);
    const u=!/\s/.test(v)&&webUrl(v);
    return u?fromUrl(u):null;
  }

  // свой HTML: песочница без allow-same-origin, поэтому скрипты внутри не видят ни страницу, ни вход
  const sandboxed=code=>`<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base target="_blank"><style>body{margin:0;display:flow-root;overflow-wrap:anywhere;font:14px sans-serif}img,video,iframe{max-width:100%}</style><script>addEventListener('DOMContentLoaded',()=>{const s=()=>parent.postMessage({embedHeight:document.body.scrollHeight},'*');new ResizeObserver(s).observe(document.body);addEventListener('load',s)})<\/script><body>${code}`;

  addEventListener('message',e=>{
    const n=+e.data?.embedHeight;
    if(!n)return;
    for(const f of document.querySelectorAll('iframe[srcdoc]'))if(f.contentWindow===e.source)f.style.height=Math.min(Math.max(n,40),1600)+'px';
  });

  function show(value){
    const e=parse(value);
    if(!e)return null;
    const box=document.createElement('div');box.className='embed';
    const make=(tag,attrs)=>{const x=document.createElement(tag);for(const k in attrs)x.setAttribute(k,attrs[k]);return x};
    if(e.type==='img')box.append(make('img',{src:e.src,alt:'',loading:'lazy',referrerpolicy:'no-referrer'}));
    else if(e.type==='movie'||e.type==='audio')box.append(make(e.type==='movie'?'video':'audio',{src:e.src,controls:'',preload:'metadata',playsinline:''}));
    else{
      const f=make('iframe',{title:'Вставка',loading:'lazy',allow:ALLOW,allowfullscreen:'',referrerpolicy:'strict-origin-when-cross-origin',
        sandbox:'allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation'+(e.type==='code'?'':' allow-same-origin')});
      if(e.type==='code'){f.setAttribute('srcdoc',sandboxed(e.code));f.style.height='300px'}
      else{f.src=e.src;if(e.height)f.style.height=e.height+'px'}
      const wrap=document.createElement('div');wrap.className=e.type==='video'?'video':'frame';wrap.append(f);box.append(wrap);
      // часть сайтов запрещает показывать себя внутри других, тогда остается ссылка
      if(e.type==='frame')box.append(Object.assign(make('a',{href:e.link,target:'_blank',rel:'noopener'}),{className:'open',textContent:'открыть отдельно ↗'}));
    }
    return box;
  }
  return {parse,show};
})();
