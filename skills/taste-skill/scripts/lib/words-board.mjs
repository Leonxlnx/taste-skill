// An offline pair of real viewports. Run the same measurement after edits.
// Only HTML and CSS go in the project. Test the final art and controls there.
import './help.mjs';
import { createHash } from 'node:crypto';
import { makeProof, openingWords, checkWords } from './words-fit.mjs';
import { isStill, preview } from './style-picture.mjs';
import { proofShapes } from './button-shapes.mjs';
import { proofAction, purpose } from './button-fit.mjs';
import { expose } from './paint-contrast.mjs';

async function edit(data, make, check, opening, isStill, decode, expose, action, purpose) {
  const item=id=>document.getElementById(id);
  const fields=['title','context','action','menu'];
  const panes=await Promise.all(['wide','phone'].map(id=>make(data,item(id))));
  const root=panes[0].root;
  const report=item('report'), load=item('file'), original=item('original');
  const get=id=>item(id).value;
  const links=item('html'), styles=item('css'), saved=item('saved');
  let receipt;
  function clearSaved(){
    clearTimeout(receipt);
    saved.replaceChildren();
  }
  if(!root.querySelector('.work'))load.closest('.row').parentElement.hidden=true;
  const first=data.photos?.[0];
  let words=data.words, css=data.css, result, picture=first, pending, shade;
  const values=()=>fields.map(get).join('\u0000');
  let initial;
  for(const [field,selector] of [['menu','.menu,.tools'],['action','.action,.actions'],['context','.context,.scope']]){
    if(!root.querySelector(selector))item(field).parentElement.hidden=true;
  }
  const face=data.type?.display || data.type;
  item('font').textContent=face?face.family+' '+(face.weight || face.title):'System font preview';
  item('layout').textContent=[data.id,data.position].filter(Boolean).join(' · ').replaceAll('-',' ');
  function look(pane) {
    const {frame}=pane, id=frame.id;
    const slot=frame.parentElement;
    const w=Number(get(id+'Size')), h=id==='wide'?900:844;
    pane.change.textContent=original.checked?'':result.patch+result.shade;
    const {lines,broken,around,size:font}=pane.review(w,h,true);
    const trouble=[...(broken?['title']:[]),...around];
    const used=Math.min(h,Math.ceil(pane.root.getBoundingClientRect().height));
    const size=item('actual').checked?1:Math.min(1,slot.clientWidth/w,slot.clientHeight/used);
    frame.style.transform='scale('+size+')';
    frame.style.clipPath='inset(0 0 '+(h-used)+'px 0)';
    frame.style.left=Math.max(0,(slot.clientWidth-w*size)/2)+'px';
    frame.style.top=Math.max(0,(slot.clientHeight-used*size)/2)+'px';
    item(id+'Width').textContent=w+' px';
    const note=item(id+'Note');
    note.textContent=trouble.length?'Check '+trouble.join(', '):
      Math.round(font)+' px · '+lines+(lines===1?' line':' lines');
    note.classList.toggle('warn',!!trouble.length);
  }
  function show() {
    if(!result || styles.disabled)return;
    for(const pane of panes)look(pane);
    const rows=original.checked?result.before:result.after;
    const wrong=rows.filter(r=>r.broken||r.around.length);
    report.classList.toggle('warn',!!wrong.length);
    if(wrong.length) {
      const bad=wrong[0];
      report.textContent='Check '+[...(bad.broken?['the title']:[]),...bad.around].join(', ')+' at '+bad.width+' px. Try a line break.';
    }else report.textContent=(result.patch?'Words checked at ':'No size changes needed at ')+rows.length+' widths. Check the finished page too.';
  }
  function apply() {
    clearTimeout(pending);
    clearSaved();
    try {
      const next={title:get('title')};
      if(words.lang)next.lang=words.lang;
      for(const field of fields.slice(1)) {
        const value=get(field);
        if(value.trim())next[field]=field==='menu'?value.split('\n'):value;
      }
      words=check(next);
      if(action)css=action(data,panes,words.action,purpose);
      for(const pane of panes)pane.supply(words);
      result=panes[0].test(data.widths,picture&&expose);
      const keep=!picture && data.shade && values()===initial;
      shade=keep?data.shade:result.shade;
      item('photoNote').textContent=first?'This proof contains photos. Keep it private.':picture?
        (result.shade?'Check text color on each crop.':'Your picture stays in the preview.'):
        keep?'Load the original photo to see the saved colors.':
        data.scene?'Load the cover to fit text colors.':'Your picture stays in the preview.';
      links.disabled=styles.disabled=false;
      show();
    }catch(error){
      links.disabled=styles.disabled=true;
      report.textContent=error.message;
      report.classList.add('warn');
    }
  }
  function populate() {
    for(const field of fields){
      const value=data.words[field];
      item(field).value=Array.isArray(value)?value.join('\n'):value||'';
    }
    initial=values();
    apply();
  }
  function save(content,type) {
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([content],{type:'text/'+type+';charset=UTF-8'}));
    a.download='opening.'+type;
    a.click();
    clearSaved();
    saved.textContent='Requested '+a.download;
    receipt=setTimeout(clearSaved,3200);
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }
  styles.onclick=()=>save(css+result.patch+shade,'css');
  links.onclick=()=>save(opening(data.fragment,words),'html');
  for(const field of fields)item(field).oninput=()=>{
    clearTimeout(pending);
    clearSaved();
    links.disabled=styles.disabled=true;
    pending=setTimeout(apply,200);
  };
  item('restore').onclick=populate;
  for(const id of ['original','fitted','actual'])item(id).onchange=show;
  for(const pane of panes){
    item(pane.frame.id+'Size').oninput=()=>look(pane);
    new ResizeObserver(()=>{if(result)look(pane)}).observe(pane.frame.parentElement);
  }
  async function place(src) {
    await Promise.all(panes.map(pane=>pane.material(src)));
    picture=src;
    item('clear').hidden=picture===first;
    apply();
  }
  if(first)item('clear').textContent='Restore';
  item('clear').onclick=()=>place(first);
  load.onchange=async()=>{
    const file=load.files[0];
    if(!file)return;
    load.disabled=true;
    load.value='';
    try{
      const mime=file.type.split('/')[1];
      if(file.size>12*2**20||!isStill(new Uint8Array(await file.slice(0,12).arrayBuffer()),mime))throw Error();
      const url=URL.createObjectURL(file);
      try{
        const image=await decode(url);
        if(!image)throw Error();
        await place(image.src);
      }finally{URL.revokeObjectURL(url)}
    }catch{
      item('photoNote').textContent='Use a JPEG, PNG, WebP or AVIF up to 12 MiB and 50 MP.';
    }finally{load.disabled=false}
  };
  populate();
}

export function proofBoard(data,notice) {
  if(data.button&&data.button===purpose(data.words.action))data={...data,pair:proofShapes(data.id,data.button)};
  const json=JSON.stringify(data).replaceAll('<','\\u003c').replaceAll('&','\\u0026');
  const js=('('+edit+')('+[json,makeProof,checkWords,openingWords,isStill,preview,data.scene?expose:'null',...(data.pair?[proofAction,purpose]:[])].join(',')+
    ').catch(()=>document.getElementById("report").textContent="Try Chrome or Edge.");').replaceAll('\r\n','\n');
  const hash=createHash('sha256').update(js).digest('base64');
  const license=notice?.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  function pane(id,label,min,max,width) {
    return `<figure>
      <figcaption><label for="${id}Size">${label}</label><span id="${id}Width"></span></figcaption>
      <div class="paper"><iframe id="${id}" title="${label} preview"></iframe></div>
      <input type="range" id="${id}Size" min="${min}" max="${max}" value="${width}">
      <p id="${id}Note"></p>
    </figure>`;
  }
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; frame-src 'self'; img-src data: blob:; font-src data:; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Type proof</title><style>
*{box-sizing:border-box}
:root{color:#172223;background:#e4e9e9;font:15px/1.35 system-ui,sans-serif;--ink:#193fbd;accent-color:var(--ink)}
body,h1,p,figure{margin:0}
header,.row,.pair,figcaption,.toggle,label:has([type=checkbox]){display:flex;align-items:center;gap:12px}
header,figcaption,.row{justify-content:space-between}
header,.row{flex-wrap:wrap}
header{padding:18px 26px;background:#fff;box-shadow:0 1px #ccd3d4;position:relative}
h1{font-size:23px;letter-spacing:-.04em;font-weight:650}
.pair{flex-wrap:wrap}
button,input,textarea{font:inherit;color:inherit}
button,[type=range],[type=checkbox],.toggle label,summary,.file{cursor:pointer}
button,.file{padding:9px 14px;border:1px solid #bac2c2;border-radius:6px;background:white;font-weight:560}
#css{background:var(--ink);border-color:transparent;color:white}
@media(hover:hover) and (pointer:fine){
  button:enabled:hover,.file:not(:has(:disabled)):hover{box-shadow:0 2px 6px #19344a22}
}
button:disabled,.file:has(:disabled){opacity:.55;cursor:default}
header button:enabled:active{box-shadow:inset 0 2px 2px #0f173a30}
@media(prefers-reduced-motion:no-preference){
  header button{transition:transform 160ms cubic-bezier(.23,1,.32,1)}
  header button:enabled:active:not(:focus-visible){transform:scale(.97);transition-duration:100ms}
}
#saved{position:fixed;inset:auto 16px 16px auto;pointer-events:none;z-index:2}
#saved:not(:empty){background:#172223;color:white;padding:10px 16px;border-radius:6px;max-width:calc(100vw - 32px)}
@media(forced-colors:active){#saved:not(:empty){border:1px solid CanvasText}}
:focus-visible,.file:focus-within,.toggle label:focus-within{outline:3px solid #2279d7;outline-offset:3px}
main{min-height:calc(100svh - 80px);display:grid;grid-template-columns:clamp(270px,24vw,340px) minmax(0,1fr)}
aside{background:white;display:grid;gap:15px;align-content:start;padding:22px 26px 32px}
aside>label{font-weight:550}
input[type=text],textarea{display:block;width:100%;margin-top:5px;border:1px solid #b6c1c1;border-radius:5px;line-height:1.35;padding:9px;font-weight:400;background:#fff}
textarea{resize:vertical;min-height:48px}
#title{font-size:18px}
#font{font-size:18px;font-weight:600;letter-spacing:-.02em}
#layout{color:#475354}
#restore,#clear{border:0;padding:5px 0;color:var(--ink);font-weight:550}
small,#photoNote,summary,.help{font-size:13px;font-weight:400;color:#475354}
#photoNote{margin-top:7px}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;max-height:12rem;overflow:auto}
main>section{min-width:0;padding:25px clamp(16px,2.4vw,48px) 36px}
.toggle{gap:0;padding:3px;border-radius:7px;background:#ccd5d5}
.toggle label{padding:7px 13px;border-radius:5px;font-weight:550}
.toggle label:has(:checked){background:white;box-shadow:0 1px 3px #28333325}
.toggle input,#file{position:absolute;width:1px;height:1px;opacity:0}
#actual{width:18px;height:18px;margin:0}
.sheets{display:grid;grid-template-columns:minmax(0,1fr) clamp(200px,19vw,365px);gap:clamp(18px,2.2vw,40px);margin:26px 0}
figure{min-width:0;font-variant-numeric:tabular-nums}
figcaption{margin-bottom:12px;font-weight:550}
figcaption span{font-weight:400}
.paper{position:relative;height:clamp(345px,54svh,765px);overflow:clip}
body:has(#actual:checked) .paper{overflow:auto}
iframe{position:absolute;display:block;transform-origin:top left;border:0;background:white;box-shadow:0 6px 25px #0e23271a}
input[type=range]{width:100%;margin:12px 0 3px;min-height:25px}
figure p{font-size:14px;color:#425354}
#report{font-weight:550;min-height:1.4em}
.warn{color:#a12707}
[hidden]{display:none}
@media(max-width:980px){
  main{display:flex;flex-direction:column}
  aside{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
  aside>.row,aside>.help,aside>details{grid-column:1/-1}
  main>section{order:-1}
}
@media(max-width:640px){
  .sheets{grid-template-columns:1fr;gap:32px}
  figure:last-child{order:-1}
  figure:first-child .paper{height:65vw}
  aside{grid-template-columns:minmax(0,1fr)}
  header,aside{padding:15px}
  main>section{padding-block:18px}
  .pair{gap:8px}
  button,.file{padding:9px 10px}
  .paper{height:59svh}
  .toggle label{padding:7px 10px}
}
</style></head>
<body><header><h1>Type proof</h1>
<div class="pair"><button id="html" disabled>Save HTML</button><button id="css" disabled>Save fitted CSS</button></div></header>
<p id="saved" role="status"></p>
<main><aside>
<div class="row"><div><p id="font"></p><p id="layout"></p></div><button id="restore">Reset text</button></div>
<label>Title<textarea id="title" rows="2" maxlength="140" placeholder="One optional line break"></textarea></label>
<label>Context<textarea id="context" rows="2" maxlength="240"></textarea></label>
<label>Menu <small>One label per line</small><textarea id="menu" rows="3"></textarea></label>
<label>Action<input type="text" maxlength="80" id="action"></label>
<div>
<div class="row"><label class="file">Try a picture<input type="file" id="file" accept="image/jpeg,image/png,image/webp,image/avif"></label><button id="clear" hidden>Remove</button></div>
<p id="photoNote">Your picture stays in the preview.</p></div>
<p class="help">Add your controls and images to the exported files. ${license?'Link font.css and keep OFL.txt.':'Check again with your own font.'}</p>
${license?'<details><summary>Font license</summary><pre>'+license+'</pre></details>':''}
</aside>
<section aria-label="Compare sizes">
<div class="row"><div class="toggle">
<label><input name="version" id="original" type="radio">Original</label>
<label><input name="version" id="fitted" type="radio" checked>Fitted</label></div>
<label><input type="checkbox" id="actual">Actual size</label></div>
<div class="sheets">${pane('wide','Desktop',761,1920,1440)}${pane('phone','Phone',320,760,390)}</div>
<p id="report" role="status">Measuring the title…</p>
</section>
</main><script>${js}</script></body></html>`;
}
