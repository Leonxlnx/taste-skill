// A single-file lettering bench. Form controls stay on the main thread.
// The renderer works on the newest complete request and skips stale ones.
import './help.mjs';
import { createHash } from 'node:crypto';
import { castEngine,castFonts,printHTML } from './cast-source.mjs';
import { bundle } from './style-export.mjs';

function artist(kit) {
  self.onmessage=async({data:{config,font,sample}})=>{
    try { postMessage(await kit.render(config,font,sample)); }
    catch(error) { postMessage({error:error.message}); }
  };
}

function bench(initial,first,fonts,make,artist,bundle,proofHTML) {
  const kit=make();
  const el=id=>document.getElementById(id);
  const fields=el('fields'),stage=el('stage'),mark=el('mark'),picture=el('still');
  const save=el('save'),status=el('status'),error=el('error');
  const finish=[...document.querySelectorAll('[name="finish"]')];
  const ranges=['weight','stretch','tracking','round','depth','light'];
  const colors=['color','paper'];
  const edited=new Set();
  let follow=initial.motion;
  let serial=0,finished,last,worker,detach,pending,timer,active=false;
  const samples=Object.keys(kit.finishes);
  const fontFor=c=>fonts[kit.cuts[c.face][0]];

  function speaker(text) {
    status.textContent=text;
  }
  function show(config,proof) {
    const files=kit.files(config,proof);
    files['proof.html']=proofHTML(config,files,proof.w,proof.h);
    const zip=bundle(files);
    speaker(proof.w+' × '+proof.h+' px · '+Math.ceil(zip.size/1000)+' KB');
    detach?.();
    stage.style.background=config.paper;
    picture.alt=config.title;
    picture.width=proof.w;
    picture.height=proof.h;
    picture.src='data:image/webp;base64,'+proof.still;
    mark.style.setProperty('--ratio',proof.w/proof.h);
    detach=kit.preview(mark,proof.assets);
    finished=zip;
    last={config,proof};
    save.disabled=false;
    stage.setAttribute('aria-busy','false');
    error.textContent='';
  }
  function invalid(message) {
    error.textContent=message;
    stage.setAttribute('aria-busy','false');
    speaker('Showing the last valid word');
    save.disabled=true;
  }
  async function render(config,sample) {
    const font=fontFor(config);
    if(worker===undefined && globalThis.Worker && globalThis.OffscreenCanvas) {
      const code='('+artist+')(('+make+')());';
      const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
      try { worker=new Worker(url); }
      catch { worker=null; }
      finally { URL.revokeObjectURL(url); }
    }
    if(worker) {
      const result=await new Promise(ok=>{
        worker.onmessage=e=>ok(e.data);
        worker.onerror=()=>ok(null);
        worker.postMessage({config,font,sample});
      });
      if(result?.still)return result;
      worker.terminate();
      worker=null;
    }
    return await kit.render(config,font,sample);
  }
  async function next() {
    if(active)return;
    const job=pending;
    const sample=!job&&samples.shift();
    if(!job&&!sample)return;
    pending=null;
    active=true;
    try {
      if(sample) {
        const config=kit.recipe('a',{face:'solid',material:sample,weight:790});
        const proof=await render(config,true);
        el('sample-'+sample).src='data:image/webp;base64,'+proof.still;
      } else {
        const proof=await render(job.config,false);
        if(serial===job.serial) {
          const preload=new Image();
          preload.src='data:image/webp;base64,'+proof.still;
          await preload.decode();
          if(serial===job.serial)show(job.config,proof);
        }
      }
    } catch (e) {
      if(job&&serial===job.serial)invalid(e.message);
    } finally { active=false; setTimeout(next,0); }
  }
  function values() {
    const material=finish.find(f=>f.checked).value;
    const opts={material,face:el('face').value,width:el('width').value,motion:!el('motion').disabled&&el('motion').checked};
    for(const id of ranges)if(!el(id).disabled)opts[id]=el(id).value;
    for(const id of colors)opts[id]=el(id).value;
    return kit.recipe(el('word').value,opts);
  }
  function queue() {
    clearTimeout(timer);
    serial++;
    pending=null;
    save.disabled=true;
    let config;
    try { config=values(); }
    catch(e) { invalid(e.message); return; }
    error.textContent='';
    stage.style.background=config.paper;
    if(last&&JSON.stringify({...config,paper:null})===JSON.stringify({...last.config,paper:null})) {
      show(config,last.proof);
      return;
    }
    stage.setAttribute('aria-busy','true');
    speaker('Rendering…');
    timer=setTimeout(()=>{pending={config,serial};next();},125);
  }
  function setMotion(wool) {
    el('motion').disabled=wool;
    el('motion').checked=follow&&!wool;
    el('follow').textContent=wool?'Wool stays still':'Follow the pointer with light';
  }
  function axes() {
    const [index,weight,tracking,stretch]=kit.cuts[el('face').value];
    el('weight').disabled=index===2;
    el('stretch').disabled=!stretch;
    el('weight').max=index===1?800:900;
    if(index!==2&&!edited.has('weight'))el('weight').value=weight;
    if(stretch)el('stretch').value=stretch;
    const wool=finish.find(f=>f.checked).value==='wool';
    if(!edited.has('tracking'))el('tracking').value=tracking+(wool?28:0);
  }
  function showValue(id) {
    el(id+'-number').textContent=el(id).disabled?'Fixed':el(id).value+(id==='stretch'?'%':'');
  }
  function setColor(id,hex) {
    el(id).value=hex;
    el(id+'-well').value=hex;
  }
  function sync(config) {
    finish.forEach(f=>{f.checked=f.value===config.material;});
    el('word').value=config.title;
    el('face').value=config.face;
    el('width').value=config.width;
    edited.clear();
    follow=config.motion;
    setMotion(config.material==='wool');
    axes();
    for(const id of ranges) {
      if(!el(id).disabled)el(id).value=config[id];
      showValue(id);
    }
    for(const id of colors)setColor(id,config[id]);
  }
  for(const field of [...finish,fields])field.addEventListener('input',e=>{
    if(e.isComposing)return;
    const {id,value,name}=e.target;
    if(name==='finish') {
      const defaults=kit.recipe('a',{material:value});
      setMotion(value==='wool');
      for(const key of ['round','depth'])if(!edited.has(key))el(key).value=defaults[key];
      for(const key of colors)if(!edited.has(key))setColor(key,defaults[key]);
      if(!edited.has('tracking'))el('tracking').value=kit.cuts[el('face').value][2]+(value==='wool'?28:0);
    }
    if(id)edited.add(id.replace('-well',''));
    if(id==='face')axes();
    if(id==='motion')follow=el('motion').checked;
    for(const id of ranges)showValue(id);
    if(colors.includes(id)&&/^#?[\da-f]{6}$/i.test(value))el(id+'-well').value='#'+value.slice(-6);
    if(id.endsWith('-well'))el(id.slice(0,-5)).value=value;
    queue();
  });
  el('word').addEventListener('compositionend',queue);
  el('small').addEventListener('click',e=>{
    const yes=e.currentTarget.getAttribute('aria-pressed')!=='true';
    e.currentTarget.setAttribute('aria-pressed',String(yes));
    stage.classList.toggle('small',yes);
  });
  el('reset').addEventListener('click',()=>{
    clearTimeout(timer);
    serial++;
    pending=null;
    sync(initial);
    show(initial,first);
    if(stage.classList.contains('small'))el('small').click();
  });
  save.addEventListener('click',()=>{
    if(save.disabled||!finished)return;
    const link=document.createElement('a');
    link.href=URL.createObjectURL(finished);
    link.download='cast-'+last.config.material+'.zip';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),4000);
    speaker('ZIP prepared');
  });
  sync(initial);
  show(initial,first);
  next();
}

export function castBoard(config,proof) {
  const fonts=castFonts();
  const encode=item=>JSON.stringify(item).replaceAll('<','\\u003c').replaceAll('&','\\u0026');
  const source='('+bench+')('+[encode(config),encode(proof),encode(fonts.map(f=>f.font)),
    'function engine(){return '+castEngine()+';}',artist,bundle,printHTML].join(',\n')+');';
  const script=source.replaceAll('\r\n','\n').replace(/<\/script/gi,'<\\/script');
  const hash=createHash('sha256').update(script).digest('base64');
  const notices=fonts.map(f=>f.notice).join('\n\n').replaceAll('&','&amp;').replaceAll('<','&lt;');
  function slider(id,name,min,max) {
    return `<label class="row"><span>${name}</span><input id="${id}" type="range" min="${min}" max="${max}" aria-label="${name}"><span id="${id}-number" aria-hidden="true"></span></label>`;
  }
  function swatch(id,name) {
    return `<div role="group" aria-label="${name}"><span class="caption">${name}</span>
    <span class="hex"><input id="${id}-well" aria-label="Choose ${name.toLowerCase()}" type="color">
    <input id="${id}" aria-label="${name} hex" maxlength="7" spellcheck="false" autocomplete="off"></span></div>`;
  }
  const finishes=['Chrome','Lacquer','Glass','Wool'].map(m=>{
    const v=m.toLowerCase();
    return `<label><input type="radio" name="finish" value="${v}"><img width="66" height="56" alt="" id="sample-${v}"><span>${m}</span></label>`;
  }).join('\n');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; font-src data:; worker-src blob:; img-src data:; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cast · Material lettering</title>
<style>
@font-face{font-family:Bench;src:url(data:font/woff2;base64,${fonts[1].font});font-weight:200 800;font-display:swap}
:root{font:16px/1.26 Bench,system-ui,sans-serif;color:#202225;background:#f9f9f7;--line:#d6d7d4;--blue:#193dee;--ink:#202225;--quiet:#57595a}
*{box-sizing:border-box}
body,h1,p,fieldset{margin:0}
body{max-width:1760px;margin:auto;padding:0 clamp(18px,3.8vw,72px)}
button,input,select{font:inherit;color:inherit;min-width:0}
button,select,input[type=color],input[type=range],input[type=radio],input[type=checkbox]{cursor:pointer}
button{border:0;background:none;min-height:44px;font-weight:600;border-radius:10px;padding:0 16px}
:focus-visible,.hex:focus-within{outline:3px solid var(--blue);outline-offset:3px}
input:disabled,button:disabled{cursor:default}
svg{display:block;flex:none}
input{accent-color:var(--ink)}
h1,header,.tools,#save,footer,.hex,.motion,.swatch,.info{display:flex;align-items:center}
header,footer,.info{justify-content:space-between}
header{height:clamp(84px,11vh,118px);gap:10px}
h1{font-size:clamp(31px,2.7vw,45px);line-height:1;font-weight:760;letter-spacing:-.06em;gap:.22em}
h1 svg{color:#193dee;width:.98em;height:1.04em}
.tools{gap:9px}
#save{background:var(--ink);color:#fff;gap:12px;padding:0 20px;box-shadow:inset 0 1px 2px #fff3,0 1px 2px #15171717}
#save:disabled{background:#626669}
#save:active:enabled{box-shadow:inset 0 2px 6px #000b}
#save svg path{transition:transform 150ms ease-out}
#reset svg{display:none}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(315px,26vw,392px);gap:clamp(24px,3.2vw,58px)}
#display{min-width:0;display:grid;grid-template-rows:minmax(405px,1fr) auto auto}
#stage{min-width:0;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;position:relative;overflow:hidden;border-radius:17px;box-shadow:inset 0 0 0 1px #23201e0b;container-type:size}
#mark{display:block;position:relative;width:min(88%,calc(81cqh * var(--ratio)));line-height:0}
#stage.small #mark{max-width:320px}
#still,#mark canvas{display:block;width:100%;height:auto}
#mark canvas{position:absolute;inset:0;height:100%;pointer-events:none}
#stage[aria-busy=true]{cursor:progress}
#mark canvas[hidden]{display:none}
.info{padding:9px 0 11px;gap:12px;color:var(--quiet);font-size:15px;min-height:66px}
#small{font-size:15px;padding:6px 12px;color:var(--ink);border:1px solid var(--line);border-radius:8px;white-space:nowrap;display:flex;gap:8px;align-items:center}
#small[aria-pressed=true]{color:white;background:var(--ink);border-color:var(--ink)}
fieldset{padding:0;min-width:0;border:none}
#finishes{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
#finishes label{position:relative;display:flex;align-items:center;justify-content:center;min-height:95px;gap:clamp(6px,1.3vw,26px);border:1px solid var(--line);border-radius:12px;background:#fff;font-size:clamp(16px,1.34vw,21px);font-weight:580;letter-spacing:-.025em}
#finishes input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0}
#finishes label:has(:checked){box-shadow:inset 0 0 0 1.5px;border-color:var(--ink)}
#finishes label:has(:focus-visible){outline:3px solid var(--blue);outline-offset:3px}
#finishes img{object-fit:contain;display:block;width:clamp(42px,4.4vw,70px)}
#fields{display:flex;flex-direction:column;justify-content:space-between;gap:clamp(15px,2.45vh,32px);min-width:0}
#fields label{font-weight:520;min-width:0}
#fields label>span:first-child,.caption{display:block;font-size:15px;margin-bottom:7px}
#fields>label:not(.motion){display:block}
#word,select,#width,.hex{display:flex;width:100%;border:1px solid var(--line);border-radius:9px;background:white;min-height:46px;color:var(--ink);padding:9px 12px}
#word{font-size:24px;line-height:1.2;font-weight:610;letter-spacing:-.03em}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.pair>*{min-width:0}
.hex{padding:5px 6px;gap:8px}
.hex>input{min-width:0;margin:0;padding:0;outline:none;border:none;background:none;line-height:1.2;font-weight:560}
.hex input[type=color]{height:33px;width:33px;flex-shrink:0;border-radius:5px;overflow:hidden;box-shadow:0 0 0 1px #1f222213}
input[type=color]::-webkit-color-swatch-wrapper{padding:0}
input[type=color]::-webkit-color-swatch{border:none}
input[type=color]::-moz-color-swatch{border:none}
#color,#paper{width:100%;text-transform:uppercase;font-variant-numeric:tabular-nums}
.ranges{display:grid;gap:4px;padding-block:12px;border-block:1px solid var(--line)}
.row{display:grid;align-items:center;gap:12px;grid-template-columns:74px minmax(0,1fr) 44px}
.row input{width:100%;height:35px;margin:0}
#fields .row>span:first-child{margin:0}
.row>span:last-child{text-align:right;font-size:15px;font-variant-numeric:tabular-nums}
.row:has(:disabled){color:#757678}
.motion{gap:10px;cursor:pointer;min-height:44px}
.motion input{width:20px;height:20px;flex:none;margin:0}
.motion:has(:disabled){cursor:default;color:var(--quiet)}
#error{color:#a12718;font-weight:570;margin:14px 0 0}
#error:empty{display:none}
details{margin:24px 0 46px;max-width:74ch;color:var(--quiet)}
summary{cursor:pointer;width:max-content;max-width:100%;padding-block:10px}
details p{line-height:1.48}
pre{overflow-wrap:anywhere;white-space:pre-wrap;font-size:14px}
@media (hover:hover) {
  #save:enabled:hover{background:#33363a}
  #save:enabled:hover svg path{transform:translateY(2px)}
  #reset:hover,#small[aria-pressed=false]:hover{background:#eaebe7}
  #finishes label:has(input:hover){background:#f1f1ef}
}
@media(min-width:1200px) and (min-height:880px){#display{grid-template-rows:minmax(54vh,1fr) auto auto}}
@media(min-width:861px) and (max-width:1120px),(max-width:720px){
  #finishes label{flex-direction:column;gap:3px;font-size:15px;min-height:100px}
}
@media(max-width:860px){
  main{grid-template-columns:minmax(0,1fr)}
  #display{grid-template-rows:clamp(210px,41vh,435px) auto auto}
  #fields{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:18px}
  .ranges,.motion,.pair:has(.hex){grid-column:span 2}
  .ranges{gap:6px}
  .pair{display:flex}
  .pair>*{flex:1}
}
@media(max-width:650px){
  #fields{display:flex;align-items:stretch}
  .row input{height:40px}
  #display{grid-template-rows:clamp(196px,31vh,340px) auto auto}
  #finishes{gap:6px}
  #finishes label{font-size:14px;min-height:84px;gap:1px}
  #finishes img{height:49px}
  .info{font-size:14px}
  #small{font-size:14px;padding:5px 9px}
  .tools{gap:6px}
  #reset svg{display:block}
  #reset span{display:none}
  #reset{padding:9px}
  #save{padding:0 13px;gap:8px}
}
@media(max-width:380px){
  body{padding:0 12px}
  h1{font-size:28px}
  #save svg,#small svg{display:none}
  .pair{gap:8px}
  .hex{gap:6px;font-size:15px}
  .hex input[type=color]{height:27px;width:27px}
  #finishes label{font-size:13px}
}
@media(max-width:860px) and (min-height:620px){
  html{--proof:clamp(170px,28svh,330px);scroll-padding-top:calc(30px + var(--proof))}
  main{gap:0}
  #display{display:contents}
  #stage{height:var(--proof);position:sticky;top:8px;z-index:2;box-shadow:0 0 0 10px #f9f9f7,inset 0 0 0 1px #23201e0b}
  #fields{margin-top:24px}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
@media(forced-colors:active){
  #finishes label:has(:checked),#small[aria-pressed=true]{outline:2px solid Highlight;outline-offset:-3px}
  button{border:1px solid ButtonText}
  .hex input[type=color]{forced-color-adjust:none}
}
</style></head>
<body>
<header>
  <h1><svg aria-hidden="true" viewBox="0 0 42 46" fill="currentColor"><path d="M22 0C9 0 0 9 0 22s9 23 22 23c10 0 17-5 20-14H28a8 8 0 0 1-7 4C15 35 11 30 11 23s4-13 10-13a8 8 0 0 1 7 4h14C39 5 32 0 22 0Z"/><path d="m22 13 7 8h13l-6 7H23l-7-8z"/></svg>Cast</h1>
  <div class="tools">
    <button id="reset" aria-label="Reset to original"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9a9 9 0 1 1 1 8M3 3v6h6"/></svg><span>Reset</span></button>
    <button id="save" disabled><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2v13m-5-5 5 5 5-5"/><polyline points="3,15 3,21 21,21 21,15"/></svg>Save ZIP</button>
  </div>
</header>
<main>
<section id="display" aria-label="Letter proof">
  <div id="stage"><div id="mark"><img id="still" alt=""></div></div>
  <div class="info"><span role="status" id="status"></span>
    <button id="small" aria-pressed="false"><svg width="16" height="18" viewBox="0 0 16 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2.5" y="1" width="11" height="18" rx="2"/><path d="M6 16h4"/></svg>320 px</button>
  </div>
  <fieldset id="finishes" aria-label="Material">${finishes}</fieldset>
</section>
<section id="fields" aria-label="Lettering controls">
  <div><label><span>Text</span><input id="word" type="text" maxlength="24" autocomplete="off" spellcheck="false" aria-describedby="error"></label>
    <p role="alert" id="error"></p></div>
  <div class="pair">
    <label><span>Letterform</span><select id="face">
      <option value="wide">Wide</option><option value="solid">Solid</option><option value="condensed">Condensed</option><option value="rounded">Rounded</option><option value="poster">Poster</option>
    </select></label>
    <label><span>Output width</span><input id="width" type="number" min="720" max="2400" step="1"></label>
  </div>
  <div class="pair">
    ${swatch('color','Pigment')}
    ${swatch('paper','Backdrop')}
  </div>
  <div class="ranges">
    ${slider('weight','Weight',580,900)}
    ${slider('stretch','Width',64,140)}
    ${slider('tracking','Spacing',-36,120)}
    ${slider('round','Corners',0,100)}
    ${slider('depth','Depth',28,155)}
    ${slider('light','Light',-100,100)}
  </div>
  <label class="motion"><input id="motion" type="checkbox"><span id="follow">Follow the pointer with light</span></label>
</section>
</main>
<details><summary>Using the files</summary>
  <p>Use a short public name, up to three words. Each material brings its colors, depth and corners. Your edits carry over. Wool stays still. Preview the word at 320 pixels and check the accents. Spacing is in thousandths of an em. The output width is a target. Tall letters also have a height limit.</p>
  <p>The ZIP includes a proof. Copy the contents of mark.html into the heading, link cast.css and put the transparent WebP beside the page. Only the proof includes your backdrop. To use moving light, include the exported script once with defer. With reduced motion or without Blob workers the still remains.</p>
  <details><summary>Fonts and licenses</summary><pre>${notices}</pre></details>
</details>
<script>${script}</script>
</body></html>`;
}
