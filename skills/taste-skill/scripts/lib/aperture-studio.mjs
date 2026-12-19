// Self-contained controls. All edits stay in this document until the user saves a scene.
import './help.mjs';
import { createHash } from 'node:crypto';
import { aperture } from './aperture-mask.mjs';
import { plateFiles } from './aperture-plate.mjs';
import { isStill, preview } from './style-picture.mjs';

export function editor(data,style,script){
  const payload=JSON.stringify({...data,mask:undefined,style,script}).replace(/</g,'\\u003c').replace(/>/g,'\\u003e');
  const runner=`
${script}
const aperture=${aperture.toString()};
const plateFiles=${plateFiles.toString()};
const preview=${preview.toString()};
const isStill=${isStill.toString()};
(${operate.toString()})(${payload});
`.replace(/\r\n?/g,'\n');
  const hash=createHash('sha256').update(runner).digest('base64');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; base-uri 'none'; form-action 'none'; style-src 'unsafe-inline'; img-src data: blob:">
<title>Cut from light</title>
<style>
${style}
*{box-sizing:border-box}
:root,.board{font:450 16px/1.36 system-ui,sans-serif;background:#f3f4f4;color:#172125;--a:#16574c;--gap:clamp(20px,3vw,74px)}
body,h1,p,fieldset{margin:0}
.board{min-height:100svh;max-width:1980px;margin:auto;padding:0 var(--gap) 4rem}
header,.pair,.switch,.bar{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{padding-block:27px}
header div{display:flex;align-items:center;gap:1.55rem}
h1{font-size:clamp(25px,2.4vw,47px);letter-spacing:-.032em;font-weight:585;line-height:1.1}
h2{font-size:1.16rem;font-weight:610;margin:0}
button,input,select{font:inherit;color:inherit;min-width:0}
button{background:none;border:0;padding:0;text-underline-offset:.24em;min-height:40px;line-height:1.2;font-weight:530;cursor:pointer}
button:hover{text-decoration:underline}
button[disabled]{opacity:.6;cursor:default}
.primary{padding:10px 20px;min-height:46px;background:var(--a);color:white;border-radius:4px}
button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #d34414;outline-offset:3px}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(315px,26vw,450px);gap:var(--gap);align-items:start}
section{position:sticky;top:15px;min-width:0}
aside{display:grid;gap:1.2rem;min-width:0}
fieldset{border:none;padding:0;min-width:0}
#frame{height:min(68svh,51vw);display:grid;place-items:center;isolation:isolate;overflow:hidden}
#frame[data-tall] taste-aperture{width:min(100%,32.23svh,24.17vw)}
#frame:not([data-tall]) taste-aperture{height:100%;width:100%}
taste-aperture{--ts-cut-height:.78;--ts-cut-width:.78;background:var(--paper)}
#frame[data-tall] taste-aperture{--ts-cut-width:.94;--ts-pull:1.55}
#frame[data-tall]{background:#d9dedf}
.bar{margin-top:16px;flex-wrap:wrap}
.switch{gap:16px}
.switch [aria-pressed=true]{color:var(--a);text-decoration:underline;text-decoration-thickness:2px}
#progress{flex:1;min-width:6rem;width:100%;margin-inline:0}
.note,small,summary,.switch button,#reset,#undo,#auto{font-size:15px}
.note,small{color:#39494d}
#notes{max-width:55ch;margin-top:12px}
#alert{color:#96331b}
#count{font-variant-numeric:tabular-nums}
input,select{accent-color:var(--a)}
select,input[type=text],input[type=number]{background:#fff;border:1px solid #95a1a1;padding:8px 10px;width:100%;border-radius:4px;line-height:1.28;min-height:42px}
input[type=range]{width:100%;cursor:ew-resize}
input[type=checkbox]{width:1.2em;height:1.2em;vertical-align:middle;margin:0 .45rem 0 0}
input[type=color]{height:42px;width:58px;padding:0;border:none;background:none;cursor:pointer}
.tools{display:grid;gap:1.05rem}
.trip{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.trip label{display:grid;gap:7px;align-content:start}
#source{position:relative;max-width:100%;margin:auto}
#photo{display:block;width:100%;height:auto;max-height:24svh;object-fit:contain;touch-action:none;cursor:crosshair;user-select:none}
#box{position:absolute;border:2px solid #fff;outline:1px solid #15191f;pointer-events:none}
#point{position:absolute;width:14px;height:14px;translate:-50% -50%;border:3px solid white;outline:2px solid #15191f;border-radius:50%;pointer-events:none}
#source #box[hidden], [hidden]{display:none!important}
#summary{display:grid;gap:.22em;padding-top:.45rem}
#sample-note{margin-top:.7em}
#auto,#reset,#undo{color:var(--a)}
#pick{flex:1}
details{margin-top:1.1rem}
summary{cursor:pointer;min-height:32px}
details .trip{margin-top:10px}
code{font-size:14px;display:block;white-space:pre-wrap;overflow-wrap:anywhere;max-width:76ch;color:#344b53}
label[for=alt]{display:block;margin-bottom:8px}
@media(max-width:890px){
 main{grid-template-columns:1fr}
 section{position:static}
 #frame{height:min(55svh,60vw)}
 #frame[data-tall]{height:57svh}
 #frame[data-tall] taste-aperture{width:26.3svh}
 #photo{max-height:38svh}
 aside{max-width:640px;width:100%;margin-inline:auto}
 .bar{margin-top:.6rem}
}
@media(max-width:530px){
 header{padding-block:21px;align-items:flex-start;flex-wrap:wrap;gap:12px}
 header div{width:100%;justify-content:space-between}
 #frame{height:66vw;margin-inline:calc(-1 * var(--gap))}
 .bar{display:grid;grid-template-columns:1fr auto;gap:2px}
 .bar input{grid-column:span 2}
 .bar .switch{grid-area:1/2}
 #count{font-size:14px}
 .trip{gap:10px}
 button{min-height:44px}
}
</style></head>
<body><div class="board">
<header><h1>Cut from light</h1>
<div><button id="open" type="button">Open photo</button><input id="file" type="file" hidden accept="image/webp,image/png,image/jpeg,image/avif">
<button class="primary" id="save" type="button" disabled>Save scene</button></div></header>
<main>
<section aria-label="Preview">
 <div id="frame"><taste-aperture progress="0"><img id="image" alt=""></taste-aperture></div>
 <div class="bar"><label for="progress">Reveal</label><input id="progress" type="range" min="0" max="1000" value="0">
 <div class="switch" role="group" aria-label="Preview shape"><button type="button" id="wide" aria-pressed="true">Wide</button><button type="button" id="tall" aria-pressed="false">Tall</button></div></div>
 <div id="summary"><p role="status" id="count"></p><p id="notes" class="note"></p><p id="alert" role="alert"></p></div>
 <details><summary>Use these settings in your project</summary><code id="flags"></code></details>
</section>
<aside aria-label="Adjust the cut">
 <div>
  <div class="pair"><h2>Source</h2><button id="reset" type="button">Reset</button></div>
  <div id="source"><img alt="Source photo" id="photo" draggable="false"><div id="box" hidden></div><div id="point" hidden></div></div>
  <div class="switch" role="group" aria-label="Photo tool">
   <button id="crop" type="button" aria-pressed="true">Set area</button>
   <button id="pick" type="button" aria-pressed="false">Pick colour</button>
   <button id="drop" type="button" aria-pressed="false">Remove</button>
  </div>
  <p id="hint" class="note">Drag over the part you want to show first.</p>
 </div>
 <div class="tools">
  <div class="trip">
   <label>Keep<select id="mode"><option value="light">Light</option><option value="dark">Dark</option><option value="studio">Studio</option><option value="sample">Colour</option></select></label>
   <label>Edges<select id="fill"><option value="holes">Fill holes</option><option value="hull">Straighten</option><option value="none">Keep gaps</option></select></label>
  </div>
  <div><div class="pair"><label for="level"><span id="what">Light level</span> <output id="value" for="level"></output></label><button type="button" id="auto">Auto level</button></div>
   <input type="range" id="level" min="1" max="255" value="128"></div>
  <div class="pair">
   <label><input id="largest" type="checkbox">Largest piece only</label>
   <button id="undo" type="button">Undo</button>
  </div>
  <div class="pair">
   <label for="min">Minimum area (%)</label><input id="min" type="number" step=".01" min=".01" max="40" style="width:7.2em"></div>
  <div class="pair"><label for="paper">Background</label><input id="paper" type="color" value="#212632"></div>
  <div><label for="alt">Image description</label><input id="alt" type="text" maxlength="500" autocomplete="off"></div>
 </div>
 <details><summary>Set the area by hand</summary><div class="trip">
  <label>Left (%)<input type="number" class="coord" min="0" max="100" step=".01"></label>
  <label>Top (%)<input type="number" class="coord" min="0" max="100" step=".01"></label>
  <label>Right (%)<input type="number" class="coord" min="0" max="100" step=".01"></label>
  <label>Bottom (%)<input type="number" class="coord" min="0" max="100" step=".01"></label>
  <label>Sample X (%)<input type="number" class="sample" min="0" max="100" step=".01"></label>
  <label>Sample Y (%)<input type="number" class="sample" min="0" max="100" step=".01"></label>
 </div><button id="apply" type="button">Use coordinates</button></details>
 <p class="note">The scene is an HTML file with a copy of the photo. Use images you may share. Keep credits with your site.</p>
</aside>
</main></div><script>${runner}</script></body></html>`;
}

function operate(data){
  const one=id=>document.getElementById(id);
  const fields=kind=>[...document.querySelectorAll('.'+kind)];
  const plate=document.querySelector('taste-aperture');
  const {pixels,cut,matte}=aperture();
  const img=one('photo'),image=one('image');
  const prefs=matchMedia('(prefers-reduced-motion: reduce)');
  const page=one('frame');
  const alert=msg=>one('alert').textContent=msg;
  const box=one('box'),point=one('point');
  const tools=['crop','pick','drop'],history=[];
  const flags=({box,mode,fill,level,sample,min,largest,omit=[]})=>[
    '--box '+box.join(','),sample?'--sample '+sample.join(','):'--mode '+mode,
    '--fill '+fill,'--level '+level,'--min '+min,...(largest?['--largest']:[]),
    ...omit.map(pair=>'--omit '+pair.join(',')),'--paper '+data.paper.slice(1)
  ].join(' ');
  let frame=0,source,options={},tool='crop',drag=null,load=0,initial,valid=false;
  function showBox(bounds) {
    const [l,t,r,b]=bounds;
    box.hidden=!l&&!t&&r===100&&b===100;
    Object.assign(box.style,{left:l+'%',top:t+'%',width:r-l+'%',height:b-t+'%'});
  }
  function showPaper(){
    data.paper=one('paper').value;
    plate.style.setProperty('--paper',data.paper);
    one('flags').textContent='node "<skill>/scripts/aperture.mjs" photo.webp '+flags(data.report);
  }
  function controls(){
    const report=data.report;
    for(const key of ['level','fill','mode','min'])one(key).value=report[key];
    one('largest').checked=report.largest;
    one('paper').value=data.paper;showPaper();
    one('value').value=report.level;
    one('what').textContent=report.sample?'Tolerance':report.mode==='studio'?'Separation':'Light level';
    fields('coord').forEach((el,i)=>el.value=report.box[i]);
    fields('sample').forEach((el,i)=>el.value=report.sample?.[i]??'');
    point.hidden=!report.sample;
    if(report.sample){point.style.left=report.sample[0]+'%';point.style.top=report.sample[1]+'%'}
    showBox(report.box);
    const notes=[...report.review];
    if(prefs.matches)notes.unshift('Reduced motion is on. The scene shows the full photo.');
    if(report.omit?.length&&report.removed!==report.omit.length)notes.push('Select an intact area of the piece to remove it.');
    one('notes').textContent=notes.join(' ');
    one('count').textContent=report.parts+' '+(report.parts===1?'piece':'pieces')+' · '+report.percent+'% of the photo';
    one('save').disabled=!valid;
    one('undo').disabled=!history.length;
    one('progress').disabled=prefs.matches||!valid;
  }
  function measure(){
    frame=0;
    if(!source)return;
    const take=cut(source,options);
    const {report}=take;
    data.report=report;
    data.mask=matte(take);
    valid=!!report.bounds&&report.percent<100;
    if(!data.paper)data.paper=report.paper;
    plate.style.setProperty('--ts-mask',valid?'url("'+data.mask+'")':'');
    plate.setAttribute('bounds',report.bounds?.join(' ')||'');
    controls();
  }
  function action(patch,save=true){
    if(!source)return;
    if(save){history.push({options,paper:data.paper});if(history.length>60)history.shift()}
    alert('');
    options={...options,...patch};
    if(!frame)frame=requestAnimationFrame(measure);
  }
  function changeTool(name){
    tool=name;
    tools.forEach(id=>one(id).setAttribute('aria-pressed',name===id));
    one('hint').textContent={
      crop:'Drag over the part you want to show first.',
      pick:'Choose a colour in the photo. Adjust the tolerance below.',
      drop:'Click a connected piece in the source to hide it.'
    }[name];
  }
  tools.forEach(id=>one(id).onclick=()=>changeTool(id));
  function pointAt(event){
    const r=img.getBoundingClientRect();
    const pc=n=>Math.min(100,Math.max(0,Math.round(n*10000)/100));
    return [pc((event.clientX-r.left)/r.width),pc((event.clientY-r.top)/r.height)];
  }
  function area(event){
    const [a,b]=drag.start,[x,y]=pointAt(event);
    return [Math.min(a,x),Math.min(b,y),Math.max(a,x),Math.max(b,y)];
  }
  img.onpointerdown=e=>{
    if(!source||e.button||!e.isPrimary)return;
    img.setPointerCapture(e.pointerId);
    drag={start:pointAt(e),id:e.pointerId};
  };
  img.onpointermove=e=>{if(tool==='crop'&&drag?.id===e.pointerId)showBox(area(e))};
  img.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const [l,t,r,b]=area(e),at=pointAt(e);
    drag=null;
    if(tool==='crop'){
      if(r-l<.2||b-t<.2){showBox(options.box);return}
      action({box:[l,t,r,b],omit:[]});
    }else if(tool==='pick')action({sample:at,mode:undefined,level:48,omit:[]});
    else if((options.omit||[]).length<64)action({omit:[...options.omit||[],at]});
    else alert('Use up to 64 points.');
  };
  img.onpointercancel=()=>{drag=null;if(source)showBox(options.box)};
  one('apply').onclick=()=>{
    const read=kind=>fields(kind).map(el=>el.value===''?NaN:+el.value);
    const box=read('coord'),xy=read('sample');
    const correct=vals=>vals.every(v=>Number.isFinite(v)&&v>=0&&v<=100);
    if(!correct(box)||box[0]>=box[2]||box[1]>=box[3])return alert('Use a positive area inside the photo.');
    if(xy.some(Number.isFinite)&&!correct(xy))return alert('Use two sample coordinates from 0 to 100.');
    action({box,omit:[],...(correct(xy)?{sample:xy,mode:undefined,level:options.sample?options.level:48}:{mode:options.sample?'light':options.mode,sample:undefined})});
  };
  one('mode').onchange=e=>{
    if(e.target.value==='sample'){changeTool('pick');action({sample:options.sample||[50,50],level:48,mode:undefined,omit:[]})}
    else action({sample:undefined,mode:e.target.value,level:options.sample||e.target.value==='studio'||options.mode==='studio'?undefined:options.level,omit:[]});
  };
  one('auto').onclick=()=>action({level:undefined});
  let before=null;
  one('level').oninput=e=>{
    if(before===null)before=options;
    const n=Number(e.target.value);
    one('value').value=n;
    action({level:n},false);
  };
  one('level').onchange=()=>{
    if(before){history.push({options:before,paper:data.paper});before=null;one('undo').disabled=false}
  };
  one('min').onchange=e=>{
    const v=e.target.valueAsNumber;
    if(v>=.01&&v<=40)action({min:v});else{e.target.value=options.min;alert('Enter 0.01 to 40 percent.')}
  };
  one('fill').onchange=e=>action({fill:e.target.value});
  one('largest').onchange=e=>action({largest:e.target.checked});
  one('paper').oninput=showPaper;
  one('reset').onclick=()=>{
    if(!initial)return;
    data.paper=initial.paper;action(initial.options);options=initial.options;
    one('progress').value=0;plate.setAttribute('progress',0);changeTool('crop');
  };
  one('undo').onclick=()=>{
    const item=history.pop();
    if(item){options=item.options;data.paper=item.paper;action({},false)}
  };
  one('progress').oninput=e=>plate.setAttribute('progress',Number(e.target.value)/1000);
  for(const name of ['wide','tall'])one(name).onclick=()=>{
    page.toggleAttribute('data-tall',name==='tall');
    for(const id of ['wide','tall'])one(id).setAttribute('aria-pressed',id===name);
  };
  function fit(){
    if(!source)return;
    const ratio=source.width/source.height;
    const width=img.parentNode.parentNode.clientWidth;
    const max=parseFloat(getComputedStyle(img).maxHeight);
    one('source').style.width=Math.min(width,max*ratio)+'px';
  }
  new ResizeObserver(fit).observe(img.parentNode.parentNode);
  window.addEventListener('resize',fit);
  prefs.addEventListener('change',()=>{if(source)controls()});
  one('save').onclick=()=>{
    if(frame){cancelAnimationFrame(frame);measure()}
    if(!valid)return;
    data.alt=one('alt').value;
    const file=plateFiles(data,data.style,data.script).standalone();
    const url=URL.createObjectURL(new Blob([file],{type:'text/html;charset=utf-8'}));
    const a=document.createElement('a');a.download='scene.html';a.href=url;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
  const set=async(src,preset,ticket)=>{
    const still=new Image();
    still.src=src;await still.decode();
    if(ticket!==load)return;
    img.src=src;image.src=src;data.src=src;
    source=pixels(still);
    data.w=still.naturalWidth;data.h=still.naturalHeight;
    image.setAttribute('width',data.w);image.setAttribute('height',data.h);
    one('alt').value=image.alt=data.alt=preset?data.alt:'';
    if(!preset)data.paper='';
    history.length=0;before=null;drag=null;
    options=preset||{};
    changeTool('crop');fit();measure();
    options={...data.report};initial={options,paper:data.paper};
    one('progress').value=0;plate.setAttribute('progress',0);
  };
  one('open').onclick=()=>one('file').click();
  one('file').onchange=async e=>{
    const f=e.target.files?.[0];e.target.value='';
    if(!f)return;
    const ticket=++load;
    alert('');
    let uri;
    try{
      const mime=f.type.split('/')[1];
      if(!['jpeg','webp','avif','png'].includes(mime)||f.size>12*2**20||!isStill(new Uint8Array(await f.slice(0,16).arrayBuffer()),mime))throw Error();
      uri=URL.createObjectURL(f);
      const next=await preview(uri);
      if(!next?.src)throw Error();
      await set(next.src,null,ticket);
    }catch{if(load===ticket)alert('Use a readable JPEG, WebP, PNG or AVIF up to 12 MiB and 50 megapixels.')}
    finally{if(uri)URL.revokeObjectURL(uri)}
  };
  set(data.src,data.report,load).catch(()=>alert('The preview could not be opened.'));
}
