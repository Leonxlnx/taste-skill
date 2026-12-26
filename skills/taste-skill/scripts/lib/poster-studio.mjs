// Set new type, compare the actual line endings at three sizes, try the
// moving artwork and download the same files locally. No project requests.
import './help.mjs';
import { signature } from './mascot-stage.mjs';
import { bundle } from './style-export.mjs';
import { paintTools } from './paint-engine.mjs';
import { measuringCode } from './poster-source.mjs';
import { forms, engineCode } from './poster-engine.mjs';
import { printContrast, wording } from './poster-words.mjs';
import { printHTML, mountTastePoster, press, posterCSS, webPrint } from './poster-page.mjs';

function workbench(input,actor,alphabet,arrange) {
  const {picture,media,initial,order,settings,labels}=input;
  const {contrast}=paintTools();
  const el=id=>document.getElementById(id);
  const title=el('title'),weight=el('weight'),status=el('status');
  const paper=el('paper'),pen=el('ink'),sample=el('proof'),layout=el('layout');
  const save=el('save'),tryIt=el('motion'),set=el('set');
  let chosen,rows,base,fit,player,current,changes=0,invalid=false,waiting=false;
  let size=matchMedia('(max-width:640px)').matches?2:0;
  let thumbnails=[];
  const setStatus=message=>{status.textContent=message;};
  const label=key=>key[0].toUpperCase()+key.slice(1);
  function enable(){
    const dirty=current.title!==title.value||current.weight!==Number(weight.value);
    set.disabled=!dirty;
    save.disabled=dirty||invalid;
    el('points').textContent=weight.value;
    if(invalid)return;
    const wrapped=!waiting&&fit&&!sample.querySelector('[data-set]');
    setStatus(dirty?'Set the type to apply changes.':wrapped?'The title has switched to normal wrapping.':labels[chosen.key]);
  }
  function resize(){
    const w=[1280,768,390][size];
    const maxH=Math.max(340,Math.min(810,innerHeight-304));
    const s=Math.min(1,el('desk').clientWidth/w,maxH/Math.max(1,sample.offsetHeight));
    sample.style.transform='scale('+s+')';
    el('sheet').style.width=s*w+'px';
    el('sheet').style.height=s*sample.offsetHeight+'px';
    for(const {box,tile,v} of thumbnails) {
      const zoom=Math.min(box.clientWidth/1000,box.clientHeight/v.height);
      tile.style.transform='translate(-50%,-50%) scale('+zoom+')';
    }
  }
  function show(){
    el('caption').textContent=label(chosen.key)+' · '+[1280,768,390][size]+' px';
    sample.style.width=[1280,768,390][size]+'px';
    layout.textContent=posterCSS(chosen.views,current.weight);
    for(const {button,row} of thumbnails)button.setAttribute('aria-pressed',String(row===chosen));
    for(const b of el('sizes').children)b.setAttribute('aria-pressed',String(+b.value===size));
    fit.refresh();
    resize();
    enable();
  }
  function recolor(){
    const a=paper.value,b=pen.value;
    el('paper-hex').textContent=a;
    el('ink-hex').textContent=b;
    invalid=false;
    try{
      const ratio=printContrast(b,a,contrast);
      el('ratio').textContent=ratio+' to 1';
      el('canvas').style.setProperty('--paper',a);
      el('canvas').style.setProperty('--ink',b);
    }catch(error){
      invalid=true;
      el('ratio').textContent='Too close';
      setStatus(error.message);
    }
    enable();
  }
  // Real letters and artwork, scaled together. These controls have a
  // separate accessible name. Only the main preview is a heading.
  function mini(row) {
    const v=row.views[0],button=document.createElement('button');
    const box=document.createElement('span'),tile=document.createElement('span');
    button.type='button';
    button.setAttribute('aria-label',label(row.key)+'. '+labels[row.key]);
    button.title=labels[row.key];
    button.value=row.key;
    button.onclick=()=>{chosen=row;show();};
    box.className='mini';
    box.setAttribute('aria-hidden','true');
    tile.style.height=v.height+'px';
    for(let i=0;i<current.words.length;i++){
      const p=v.pieces[i],word=document.createElement('span');
      word.textContent=current.words[i];
      Object.assign(word.style,{left:p.x+'px',top:p.y+'px',fontSize:v.size+'px',
        fontVariationSettings:'"wdth" '+v.wdth+', "wght" '+current.weight});
      tile.append(word);
    }
    const pic=sample.querySelector('.ts-poster__art').firstElementChild.cloneNode(true);
    Object.assign(pic.style,{left:v.image.x+'px',top:v.image.y+'px',width:v.image.w+'px',height:v.image.h+'px'});
    tile.append(pic);
    box.append(tile);
    button.append(box,label(row.key));
    el('choices').append(button);
    return {box,tile,button,row,v};
  }
  function install(data,list,key) {
    fit?.destroy();player?.destroy();
    rows=list;
    current={...data,title:data.words.join(' ')};
    title.value=current.title;
    weight.value=current.weight;
    chosen=rows.find(r=>r.key===key)||rows[0];
    base=press({...data,picture,media},settings);
    el('face').textContent=base.css;
    const doc=new DOMParser().parseFromString(base.html,'text/html');
    const root=document.importNode(doc.body.firstElementChild,true);
    sample.replaceChildren(root);
    waiting=true;
    fit=mountTastePoster(root);
    tryIt.setAttribute('aria-pressed','false');
    if(actor)player=actor(root.querySelector('svg'),tryIt);
    el('choices').replaceChildren();
    thumbnails=rows.map(mini);
    el('choices').style.setProperty('--count',String(rows.length));
    recolor();
    show();
    const pending=fit;
    fit.ready.then(()=>{
      if(pending!==fit)return;
      waiting=false;
      fit.refresh();resize();enable();
    });
  }
  function reset(){
    changes++;
    paper.value=initial.paper;pen.value=initial.ink;
    install(initial,initial.rows,initial.key);
  }
  async function apply(event) {
    event.preventDefault();
    const ticket=++changes;
    try{
      const next=wording(title.value,weight.value);
      set.disabled=true;
      setStatus('Checking the letters…');
      const metrics=await alphabet({...next,font:settings.font});
      if(ticket!==changes)return;
      if(!metrics)throw Error('The font widths differ in this browser.');
      const list=arrange({...next,picture,metrics},order);
      install(next,list,chosen.key);
    }catch(error){
      if(ticket===changes){
        enable();
        setStatus(/^(Use a |Use the )/.test(error.message)?error.message:'Try a current Chrome to set new type.');
      }
    }
  }
  title.oninput=weight.oninput=()=>{changes++;enable();};
  paper.oninput=pen.oninput=recolor;
  el('edit').onsubmit=apply;
  el('reset').onclick=reset;
  for(const b of el('sizes').children)b.onclick=()=>{size=+b.value;show();};
  tryIt.hidden=!actor;
  tryIt.onclick=()=>tryIt.setAttribute('aria-pressed',String(tryIt.getAttribute('aria-pressed')!=='true'));
  save.onclick=()=>{
    if(save.disabled)return;
    const files=webPrint(base,layout.textContent,pen.value,paper.value);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(bundle(files));
    link.download='poster-'+chosen.key+'.zip';
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
  reset();
  const ro=new ResizeObserver(resize);
  for(const id of ['desk','proof','choices'])ro.observe(el(id));
  window.addEventListener('resize',resize);
}

export function studio(data,options,rows,key,order) {
  const {picture,media,words,weight}=data;
  const {ink,paper,font,alt,license}=options;
  const settings={font,license,alt,scriptHash:press(data,options).signature};
  const initial={words,weight,ink,paper,rows,key};
  const input={picture,media,settings,order,initial,labels:forms};
  const safe=JSON.stringify(input).replaceAll('<','\\u003c');
  const js=[
    '(()=>{',measuringCode(),engineCode(),paintTools,printContrast,wording,printHTML,mountTastePoster,
    press,posterCSS,webPrint,media.js,bundle,`(${workbench})(${safe},${media.name||'null'},alphabet,arrange);`,'})();'
  ].join('\n').replaceAll('</script','<\\/script').replaceAll('\r\n','\n');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${signature(js)}'; font-src data:; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Poster press</title>
<style>
*{box-sizing:border-box}
:root,.board{color:#172220;background:#f1f3f1;font:16px/1.4 Arial,sans-serif}
.board{min-height:100svh;margin:0 auto;width:min(100%,1650px);padding:0 clamp(16px,3vw,54px) 2rem}
body,h1,h2,p{margin:0}
button,input{font:inherit;color:inherit;max-width:100%}
button{border:0;border-radius:6px;min-height:44px;background:transparent;cursor:pointer;padding:.5rem .85rem}
button:disabled{opacity:.52;cursor:default}
button:not(:disabled):hover{background:#dce1dc}
:focus-visible{outline:3px solid #134ba6;outline-offset:3px}
header,.pair,.row,.foot,fieldset{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{padding:18px 0 24px;flex-wrap:wrap}
h1{font-size:clamp(23px,2.4vw,36px);line-height:1;letter-spacing:-.02em}
#save,#set{font-weight:bold;background:#183d33;color:white;padding-inline:1.15rem}
#save:hover,#set:not(:disabled):hover{background:#245d4e}
#canvas{display:grid;grid-template-columns:minmax(0,1fr) clamp(265px,23vw,324px);align-items:start;gap:0 clamp(20px,3vw,54px)}
figure{margin:0;min-width:0}
#desk{width:100%;display:grid;place-items:center;min-height:min(53svh,570px);background:#dce0dd;overflow:hidden;padding-block:12px}
#sheet{overflow:hidden;position:relative}
#proof{position:absolute;top:0;left:0;transform-origin:top left;color:var(--ink);background:var(--paper)}
.foot{flex-wrap:wrap;font-size:15px;margin-top:8px;gap:6px}
#motion{font-weight:bold;box-shadow:inset 0 0 0 1px #bcc5be}
#motion[aria-pressed=true]{color:#fff;background:#172220}
#sizes{display:flex;background:#dfe4df;padding:3px;border-radius:9px;min-width:0}
#sizes button{min-height:38px}
#sizes [aria-pressed=true]{background:white;box-shadow:0 1px 3px #0122}
form{min-width:0;display:grid;gap:20px}
label,h2,legend{font-size:1rem;font-weight:bold}
h2{font-size:1.25rem}
#reset{margin-right:-.75rem;text-decoration:underline;text-underline-offset:.19em}
#title{width:100%;height:46px;background:#fff;border:1px solid #8e9e95;border-radius:4px;padding:8px 10px;margin-top:6px;font-weight:400}
input[type=range]{width:100%;accent-color:#183d33;cursor:pointer;min-height:32px}
#points,.foot,#ratio,.pair span{font-variant-numeric:tabular-nums}
fieldset{gap:16px;flex-wrap:wrap;min-width:0;padding:0;border:0;margin:0}
legend{margin-bottom:10px}
fieldset>label{flex:1}
input[type=color]{display:block;width:100%;height:54px;margin-bottom:4px;border:1px solid #aeb8b2;padding:1px;cursor:pointer;border-radius:5px;background:white}
fieldset span{font-size:14px;font-weight:400;display:block}
small,#status{font-size:15px;color:#425650}
#status{min-height:3em}
#choices{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));margin-top:24px}
#choices button{padding:4px;line-height:2;font-size:15px;color:#36453f}
#choices button[aria-pressed=true]{box-shadow:inset 0 0 0 2px #172220;color:#172220;font-weight:bold}
.mini{display:block;width:100%;height:clamp(75px,7vw,118px);overflow:hidden;background:var(--paper);color:var(--ink);position:relative;border-radius:3px}
.mini>span{display:block;width:1000px;position:absolute;left:50%;top:50%;transform-origin:center}
.mini>span>*{display:block;position:absolute;object-fit:contain;pointer-events:none}
.mini>span>span{font:normal 400 112px/1 TastePoster,sans-serif;letter-spacing:normal;font-kerning:normal;white-space:pre}
@media(min-width:1200px){
  #choices{grid-template-columns:repeat(var(--count),minmax(0,1fr));gap:7px;margin-top:12px}
  .mini{height:clamp(72px,6vw,101px)}
}
@media(max-width:850px){
  #canvas{display:block}
  #desk{min-height:0}
  .foot{font-size:.875rem}
  #choices{margin:10px 0 18px;grid-template-columns:repeat(auto-fit,minmax(min(96px,100%),1fr));gap:6px}
  form{grid-template-columns:1fr 1fr;gap:12px 20px}
  .row,fieldset,#status{grid-column:1/-1}
  header{padding:15px 0}
}
@media(max-width:640px){
  #sizes{order:3;width:100%}
  #sizes button{flex:1;padding-inline:0}
  #save{padding-inline:10px}
  .foot{gap:8px}
  #choices{display:flex;max-width:100%;overflow-x:auto;padding:6px;scroll-snap-type:x proximity}
  #choices button{min-width:clamp(110px,36%,165px);scroll-snap-align:start}
  form{display:flex;flex-direction:column;gap:14px}
  #status{min-height:0}
}
</style><style id="face"></style><style id="layout"></style></head>
<body><div class="board"><header><h1>Poster press</h1>
<div id="sizes" role="group" aria-label="Page width"><button value="0">Desktop</button><button value="1">Tablet</button><button value="2">Phone</button></div>
<button id="save">Download ZIP</button></header>
<main id="canvas">
<section aria-label="Preview">
<figure><div id="desk"><div id="sheet"><div id="proof"></div></div></div>
<figcaption class="foot"><span id="caption"></span><button id="motion" aria-pressed="false" hidden>Test motion</button></figcaption></figure>
<div id="choices" role="group" aria-label="Desktop arrangements"></div>
</section>
<form id="edit">
<div class="row"><h2>Lettering</h2><button id="reset" type="button">Reset</button></div>
<label>Title<input type="text" id="title" maxlength="96" required autocomplete="off"></label>
<div><div class="row"><label for="weight">Weight</label><output id="points" for="weight"></output></div>
<input id="weight" type="range" min="280" max="840" step="1"></div>
<button id="set" type="submit">Set type</button>
<fieldset><legend>Colors</legend>
<label><input id="ink" type="color">Letters<span id="ink-hex"></span></label>
<label><input id="paper" type="color">Paper<span id="paper-hex"></span></label></fieldset>
<small class="row">Contrast <span id="ratio"></span></small>
<p role="status" id="status"></p></form>
</main></div><script>${js}</script></body></html>`;
}
