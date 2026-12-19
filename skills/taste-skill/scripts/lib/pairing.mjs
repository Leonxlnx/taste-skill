// A serving suggestion changes the dish, the pack and its real destination.
// Author both as ordinary HTML first. No cart code or document-wide IDs.
import './help.mjs';
import { tableStyle } from './pairing-style.mjs';
import { lunch, rim } from './pairing-art.mjs';

function serve(host){
  if(host.hasAttribute('data-tp-on')||!getComputedStyle(host).getPropertyValue('--tp-style'))return;
  const rows=[...host.children],buttons=[];
  const one=(el,cls)=>el.querySelector(':scope > .tp-'+cls);
  const items=rows.map(row=>{
    const label=one(row,'name'),body=one(row,'text'),stage=one(row,'stage');
    const plate=stage?.querySelector('.tp-plate');
    const pack=stage?.querySelector('.tp-pack');
    const pictures=[...row.querySelectorAll('img')];
    return {row,label,body,stage,plate,pack,pictures};
  });
  const control='input,button,a,textarea,select,iframe,video,audio,[tabindex],[contenteditable]';
  if(items.length<2||items.length>5||!('inert' in host)||
      items.some(({row,label,body,stage,plate,pictures})=>
        row.hidden||row.inert||row.getAttribute('aria-hidden')!==null||
        row.children.length!==3||!label?.textContent.trim()||label.children.length||!body||!stage||!plate||
        stage.querySelector(control)||!plate.querySelector('img')||
        pictures.some(p=>p.complete&&!p.naturalWidth)))return;
  const life=new AbortController();
  const on=(el,key,fn)=>el.addEventListener(key,fn,{signal:life.signal});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),contrast=matchMedia('(forced-colors: active)');
  const menu=document.createElement('div'),status=document.createElement('span');
  const loads=items.flatMap(item=>item.pictures.map(img=>[img,img.getAttribute('loading')]));
  let current=0,ticket=0,flight=[];
  function stop(){
    for(const animation of flight)animation.cancel();
    flight=[];
  }
  function change(index,announce){
    stop();
    const dir=index<current?-1:1;
    current=index;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
    items.forEach(({row},i)=>{
      row.inert=i!==index;
      row.toggleAttribute('data-tp-current',i===index);
    });
    if(!announce)return;
    const {row,body,plate,pack}=items[index];
    status.textContent=body.querySelector('h2,h3,h4')?.textContent||'';
    if(row.animate&&!reduced.matches&&!contrast.matches){
      const play=(el,keyframes,duration)=>flight.push(el.animate(keyframes,{
        duration,easing:'cubic-bezier(.22,.74,.19,1)'}));
      play(plate,[{transform:'rotate('+dir*33+'deg) scale(.93)'},{transform:'none'}],820);
      const food=plate.querySelector('img');
      play(food,[{transform:'scale(1.13)'},{transform:'none'}],900);
      if(pack)play(pack,[
        {transform:'translate('+-3*dir+'%, 4%) rotate('+-7*dir+'deg)'},
        {offset:.56,transform:'translate(0,-2%) rotate('+3*dir+'deg)'},
        {transform:'none'}],670);
    }
    host.dispatchEvent(new CustomEvent('taste:pick',{bubbles:true,detail:{index}}));
  }
  function select(index){
    const stamp=++ticket;
    menu.removeAttribute('aria-busy');
    if(index===current)return;
    const pending=items[index].pictures.filter(p=>!p.complete||!p.naturalWidth);
    if(!pending.length)return change(index,true);
    menu.setAttribute('aria-busy','true');
    const ready=pending.map(img=>{
      img.loading='eager';
      return img.decode();
    });
    Promise.all(ready).then(()=>{
      if(stamp!==ticket)return;
      menu.removeAttribute('aria-busy');
      change(index,true);
    },()=>{if(stamp===ticket)detach()});
  }
  function detach(){
    ticket++;
    life.abort();
    stop();
    menu.remove();
    status.remove();
    host.removeAttribute('data-tp-on');
    for(const [img,value] of loads){
      if(value===null)img.removeAttribute('loading');
      else img.setAttribute('loading',value);
    }
    for(const {row} of items){
      row.inert=false;
      row.removeAttribute('data-tp-current');
    }
  }
  menu.className='tp-choose';
  status.className='tp-status';
  status.setAttribute('aria-live','polite');
  for(const [i,{label,pictures}] of items.entries()){
    const btn=document.createElement('button');
    btn.type='button';
    btn.textContent=label.textContent.trim();
    buttons.push(btn);
    menu.append(btn);
    on(btn,'click',()=>select(i));
    for(const p of pictures)on(p,'error',detach);
  }
  host.prepend(menu,status);
  host.setAttribute('data-tp-on','');
  change(0,false);
  on(reduced,'change',stop);
  on(contrast,'change',stop);
  on(host,'taste:detach',e=>{if(e.target===host)detach()});
}

export function pairing(pool,stills,seed=0){
  const count=stills?.length??(pool===1?1:2);
  const items=Array.from({length:count},(_,i)=>i);
  const photo=(src,alt)=>'<img src="'+src+'" alt="'+alt+'" loading="lazy">';
  function row(i,sample){
    const source=sample?(stills?[stills[i]]:lunch(i)):[];
    const title=stills?'View '+(i+1):i?'Orange salad':'Tomato toast';
    const name=stills?'Serving '+(i+1):i?'Mild oil':'Peppery oil';
    const words=stills?'Check the crop on a phone.':i?
      'Whisk a little oil into the juice left on the board after slicing the oranges. Pour it over the salad.':
      'Rub a ripe tomato into warm toast. A pinch of salt and a spoonful of oil are all you need.';
    const pack=sample&&!source[1]?'':'\n      <div class="tp-carry"><div class="tp-pack">'+
      (sample?photo(source[1],''): '<!-- Optional cutout.html or transparent img -->')+'</div></div>';
    return '  <article>\n    <h2 class="tp-name">'+(sample?title:'<!-- Dish -->')+'</h2>\n'+
      '    <div class="tp-stage">\n'+
      '      <div class="tp-order"><div class="tp-plate"><div class="tp-well">'+
      photo(source[0]??'dish-'+(i+1)+'.webp',sample&&!stills?title:'')+
      '</div></div></div>'+pack+'\n    </div>\n'+
      '    <div class="tp-text">\n      <h3>'+(sample?name:'<!-- What to use -->')+'</h3>\n'+
      '      <p>'+(sample?words:'<!-- Why this works -->')+'</p>\n      '+
      (sample?'<a href="#start">Back to the start</a>':'<!-- Link to this selection -->')+
      '\n    </div>\n  </article>';
  }
  const markup=sample=>'<div data-taste-scene="pairing">\n'+
    (sample?items:[0,1]).map(i=>row(i,sample)).join('\n')+'\n</div>\n';
  const hints='<!-- Use 1–5 articles outside .ts-flow. Link scene.css and defer scene.js.\n'+
    '  Use overhead food photos. Change the lettering and --tp-glaze to fit the brand.\n'+
    '  For a pack on plain ground try aperture.mjs pack.jpg --mode studio --largest.\n'+
    '  Link mask.css, insert cutout.html in .tp-pack, set photo paths and alt. Check the edges.\n'+
    '  Adjust --tp-width for the silhouette or remove .tp-carry if there is no pack.\n'+
    '  Keep each real action in .tp-text. On taste:pick use event.detail.index from 0.\n'+
    '  Send taste:detach to this wrapper before removal. -->\n';
  const script="(()=>{\n'use strict';\n"+serve+
    '\nfor(const el of document.querySelectorAll(\'[data-taste-scene="pairing"]\'))serve(el);\n})();\n';
  return {'scene.js':script,'scene.css':tableStyle(seed,rim(seed)),'scene-template.html':hints+markup(false),
    'scene.html':'<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'+
    '<title>Serving study</title><link rel="stylesheet" href="scene.css"><script defer src="scene.js"></script>\n'+
    '<style>body{margin:0;font:110%/1.45 system-ui;color:#183059;background:#f8efd6}main>p{margin:0;padding:7svh 5vw}'+
    'a{color:inherit}</style>\n<body><main id="start"><p>'+(stills?'Private picture preview. Use an overhead view.':
    'Study only. Replace the drawings and words.')+'</p>\n'+markup(true)+'</main></body></html>\n'};
}
