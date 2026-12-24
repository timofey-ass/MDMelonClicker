/* Смайлики-колобки вместо эмодзи. Copyright © Aiwan. Kolobok Smiles, www.kolobok.us
   Картинки берутся без изменений с smiles2k.net. */
const Smiles=(()=>{
  const BASE='https://i.smiles2k.net/aiwan_smiles/';
  // эти показываются под полем сообщения
  const PICK='smile biggrin wink tongue lol rofl cool sad cray angry ohmy good bad man_in_love air_kiss clapping yahoo dntknw drinks hi'.split(' ');
  const NAMES=new Set([...PICK,...'victory yes no ok skull angel diablo mad shok sleep unsure umnik rolleyes blush crazy sorry mellow warning help read friends king shout wizard haha download dance'.split(' ')]);

  const EMOJI={};
  for(const [name,list] of Object.entries({smile:'🙂 ☺ 😊',biggrin:'😀 😃 😄 😁 😅',rofl:'😂 🤣',lol:'😆',wink:'😉',tongue:'😛 😜 😝 😋',cool:'😎',sad:'😢 🙁 ☹ 😞 😔',cray:'😭',angry:'😠 👿',mad:'😡 🤬',
    ohmy:'😮 😲 😯',shok:'😱 😨',sleep:'😴 💤',unsure:'🤔 😕',dntknw:'🤷',good:'👍',bad:'👎',clapping:'👏',hi:'👋',man_in_love:'❤ ♥ 😍 🥰 💚 💜 💙',air_kiss:'😘 😗 😚 💋',angel:'😇',diablo:'😈',skull:'💀',
    rolleyes:'🙄',blush:'😳',crazy:'🤪',yahoo:'🎉 🥳 ▶',drinks:'🍻 🍺',victory:'✌',sorry:'🙏',mellow:'😐 😑',umnik:'🤓 🔧',ok:'👌',yes:'✅',no:'❌',warning:'⚠',help:'🆘',
    shout:'📢',haha:'💬',read:'🗨',friends:'👥',wizard:'🍉',king:'★ ✎ ⭐',download:'⬇',dance:'♫ 🎵 🎶'}))
    for(const e of list.split(' '))EMOJI[e]=name;

  const TEXT={':)':'smile',':-)':'smile','=)':'smile',':(':'sad',':-(':'sad',';)':'wink',';-)':'wink',":'(":'cray',':D':'biggrin',':-D':'biggrin',':P':'tongue',':p':'tongue',':-P':'tongue',':o':'ohmy',':O':'ohmy',xD:'lol',XD:'lol','<3':'man_in_love'};
  // 1) код :smile:  2) эмодзи  3) текстовый смайлик вроде :) или xD
  const FIND=/(:[a-z_0-9]+:)|((?:\p{Extended_Pictographic}|[♥♫★✎])(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*)|([:;=]-?[()]|:'\(|(?<![A-Za-z/]):-?[DPpOo](?![\p{L}\p{N}])|(?<![\p{L}\p{N}])(?:[xX]D(?![\p{L}\p{N}])|<3(?!\d)))/gu;

  function img(name,alt=''){
    const i=document.createElement('img');
    i.className='sm';i.alt=alt;i.referrerPolicy='no-referrer';i.src=BASE+name+'.gif';
    return i;
  }
  // текст от людей: возвращает куски текста и картинки, HTML не разбирается
  function rich(text){
    const out=[];let last=0;
    for(const m of String(text??'').matchAll(FIND)){
      const found=m[0];
      const name=m[1]?found.slice(1,-1):m[2]?EMOJI[found.replace(/\uFE0F|\p{Emoji_Modifier}/gu,'')]:TEXT[found];
      if(!name||!NAMES.has(name))continue; // незнакомое оставляем как написали
      out.push(m.input.slice(last,m.index),img(name,`:${name}:`));
      last=m.index+found.length;
    }
    out.push(String(text??'').slice(last));
    return out.filter(x=>x!=='');
  }
  // ряд кнопок, вставляет код смайлика туда, где курсор
  function picker(area){
    const row=document.createElement('div');row.className='picker';
    for(const name of PICK){
      const b=document.createElement('button');b.type='button';b.title=name;b.setAttribute('aria-label','смайлик '+name);
      b.append(img(name,`:${name}:`));
      b.onclick=()=>{area.setRangeText(`:${name}: `,area.selectionStart,area.selectionEnd,'end');area.focus()};
      row.append(b);
    }
    return row;
  }
  return {img,rich,picker,NAMES};
})();
