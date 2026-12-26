// An offline editor for the same joints, stops and paths in both exports.
// Keep the original drawings immutable. The inspector edits one copy at a time.
import './help.mjs';
import { keys,stops,rig,checkArt } from './mascot-rig.mjs';
import { pose,draw } from './mascot-svg.mjs';
import { control,mountName,script } from './mascot-player.mjs';
import { sampleScript,signature,webFiles } from './mascot-stage.mjs';
import { riveTools } from './mascot-rive.mjs';
import { bundle } from './style-export.mjs';

function run(bank,initial){
  const el=id=>document.getElementById(id);
  const add=(parent,tag,text)=>{
    const node=document.createElement(tag);parent.append(node);
    if(text)node.textContent=text;
    return node;
  };
  const names=['Rest','Notice','Contact','Lift','Settle','Hold'];
  const labels={x:'Move right',y:'Move down',r:'Turn',sx:'Width',sy:'Height',alpha:'Opacity'};
  const one=k=>k==='sx'||k==='sy'||k==='alpha';
  const unit=k=>k==='r'?'°':one(k)?'%':'px';
  const cap=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const clone=structuredClone;
  const {project,contour}=riveTools(rig);
  const sheets=[],fields={};
  let sheet,art,joints,current,target,player,svg,drag,beats;
  const time=el('time');
  const status=text=>{el('status').textContent=text;};
  const action=el('play'),rule=el('timeline'),artbox=el('drawing'),part=el('part');
  const round=n=>Math.round(n*100)/100;
  const option=(parent,label,value)=>{const o=add(parent,'option',label);o.value=value;};
  const words=s=>s[0].toUpperCase()+s.slice(1).replace(/[A-Z]/g,c=>' '+c.toLowerCase());
  const nearest=at=>beats.reduce((i,x,k)=>Math.abs(at-x)<Math.abs(at-beats[i])?k:i,0);
  const snapshot=()=>({art:clone(art),frame:target,key:part.value});
  const remember=()=>{
    sheet.redo.length=0;
    sheet.undo.push(snapshot());
    if(sheet.undo.length>32)sheet.undo.shift();
    enable();
  };
  function enable(){
    el('undo').disabled=!sheet.undo.length;
    el('redo').disabled=!sheet.redo.length;
  }
  function restore(from,to){
    if(!from.length)return;
    const saved=from.pop();
    to.push(snapshot());
    sheet.art=saved.art;
    load(sheet,saved.frame,saved.key);
  }
  function layers(parts){
    return parts.flatMap(p=>p.key?[p,...layers(p.parts)]:[]);
  }
  function value(k,i){
    const row=current.tracks[k];
    if(!row)return Number(one(k));
    if(row.length===6)return row[i];
    return i?row[i-1]:Number(one(k));
  }
  function write(k,i,n){
    const row=beats.map((_,j)=>value(k,j));
    row[i]=round(n);
    current.tracks[k]=row;
  }
  function paintPose(at) {
    rule.value=String(at);
    const idx=nearest(at),snapped=Math.abs(at-beats[idx])<.001;
    el('frame').textContent=Math.round(at)+' / '+beats.at(-1);
    const position=snapped?names[idx]:'Between poses';
    el('where').textContent=position;
    rule.setAttribute('aria-valuetext',position+' at frame '+Math.round(at));
    time.disabled=!snapped||!idx;
    time.min=idx?beats[idx-1]+1:0;
    time.max=idx?(beats[idx+1]??181)-1:0;
    if(document.activeElement!==time)time.value=Math.round(at);
    el('seconds').textContent=(at/60).toFixed(2)+' s';
    el('fields').disabled=!snapped;
    keys.forEach(k=>fields[k].disabled=!snapped);
    el('guide').hidden=snapped;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(snapped&&idx===i)));
    action.textContent=target===beats.at(-1)?'Reverse':'Play';
    if(snapped){
      for(const k of keys)if(document.activeElement!==fields[k])
        fields[k].value=round(value(k,idx)*(one(k)?100:1));
    }
    marker();
  }
  function marker(){
    const pin=el('pin');
    pin.hidden=!el('pivot').checked;
    if(pin.hidden||!current||!svg)return;
    const node=svg.querySelector('[data-joint="'+current.key+'"]');
    const matrix=node?.getScreenCTM();
    if(!matrix)return;
    const pt=new DOMPoint(current.x,current.y).matrixTransform(matrix);
    const box=artbox.getBoundingClientRect();
    if(pt.x<box.left||pt.x>box.right||pt.y<box.top||pt.y>box.bottom){pin.hidden=true;return;}
    pin.style.left=(pt.x-box.x)+'px';pin.style.top=(pt.y-box.y)+'px';
  }
  function still(i=0){
    const doc=new DOMParser().parseFromString(draw(art,i),'image/svg+xml');
    if(doc.documentElement.localName!=='svg')throw Error('Check the drawing.');
    return document.importNode(doc.documentElement,true);
  }
  function strip(i){
    const b=buttons[i];
    b.replaceChildren(still(i),names[i]);
  }
  function rebuild(one=false){
    player?.destroy();
    beats=art.frames||stops;
    rule.max=beats.at(-1);
    svg=still();
    if(one)strip(nearest(target));else buttons.forEach((b,i)=>strip(i));
    el('paper').replaceChildren(svg);
    player=control(svg,null,{onFrame:paintPose},rig(art),pose);
    player.seek(target);
  }
  function seek(at){
    target=at;
    player.seek(target);
  }
  function choose(key){
    current=joints.find(j=>j.key===key)||joints[0];
    part.value=current.key;
    seek(beats[nearest(player.frame)]);
  }
  function swatches(){
    el('colors').replaceChildren();
    art.colors.forEach((c,i)=>{
      const label=add(el('colors'),'label');
      const box=add(label,'input');
      box.type='color';box.value=c;
      box.setAttribute('aria-label','Paint '+(i+1));
      label.title=c;
      let saved=false;
      box.oninput=()=>{
        if(!saved){remember();saved=true;}
        label.title=art.colors[i]=box.value;
        rebuild();
      };
      box.onchange=()=>{saved=false;};
    });
  }
  function load(active,at=0,key=''){
    drag=undefined;
    sheet=active;art=sheet.art;target=at;
    el('select').value=sheets.indexOf(active);
    el('purpose').textContent=sheet.use;
    joints=layers(art.parts);part.replaceChildren();
    for(const j of joints)option(part,words(j.key),j.key);
    current=joints.find(j=>j.key===key)||joints[0];part.value=current.key;
    artbox.style.setProperty('--ratio',art.width/art.height);
    enable();swatches();rebuild();status('');
  }
  function append(item){
    checkArt(item.art,contour);
    option(el('select'),item.art.name,sheets.length);
    sheets.push({...item,source:clone(item.art),undo:[],redo:[]});
  }

  const buttons=names.map((name,i)=>{
    const b=add(el('poses'),'button',name);b.setAttribute('aria-label',name);
    b.onclick=()=>seek(beats[i]);
    return b;
  });
  rule.oninput=()=>seek(+rule.value);
  time.onchange=()=>{
    const i=nearest(target),n=time.valueAsNumber;
    if(!i||!Number.isInteger(n)||n<+time.min||n>+time.max||n===beats[i]){
      time.value=beats[i];
      return;
    }
    remember();
    art.frames=beats.slice();
    art.frames[i]=n;
    target=n;
    rebuild(true);
  };
  action.onclick=()=>{
    target=target===player.end?0:player.end;
    player.play(target);
  };
  part.onchange=()=>choose(part.value);
  new ResizeObserver(marker).observe(artbox);
  for(const k of keys){
    const label=add(el('fields'),'label',labels[k]),wrap=add(label,'span');
    const f=fields[k]=add(wrap,'input');
    const scale=one(k)?100:1,limit={x:8192,y:8192,r:540,sx:400,sy:400,alpha:100}[k];
    const min=k==='alpha'?0:-limit;
    f.type='number';f.min=min;f.max=limit;f.step='any';
    add(wrap,'span',unit(k));
    let before;
    f.onfocus=()=>{before=false;};
    f.oninput=()=>{
      if(f.value===''||!Number.isFinite(+f.value)||+f.value<min||+f.value>limit)return;
      if(!before){remember();before=true;}
      write(k,nearest(target),+f.value/scale);
      rebuild(true);
    };
    f.onblur=()=>{f.value=round(value(k,nearest(target))*scale);};
  }
  // Only grab a pointer inside the active artwork. A phone keeps native
  // scrolling until the user explicitly enables manipulation on the drawing.
  artbox.onpointerdown=e=>{
    if(e.button||!e.isPrimary||!el('pivot').checked)return;
    const j=e.target.closest('[data-joint]');
    if(!j)return;
    choose(j.dataset.joint);
    const parent=j.parentElement.getScreenCTM()?.inverse();
    if(!parent||!Number.isFinite(parent.a))return;
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(parent);
    const idx=nearest(target);
    drag={idx,parent,point,x:value('x',idx),y:value('y',idx),id:e.pointerId};
    artbox.setPointerCapture(e.pointerId);
  };
  artbox.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(drag.parent);
    const dx=pt.x-drag.point.x,dy=pt.y-drag.point.y;
    if(!drag.moved){
      if(Math.hypot(dx,dy)<1)return;
      drag.moved=true;remember();
    }
    write('x',drag.idx,cap(drag.x+dx,-8192,8192));
    write('y',drag.idx,cap(drag.y+dy,-8192,8192));
    rebuild(true);
  };
  artbox.onlostpointercapture=()=>{drag=undefined;};
  el('pivot').onchange=()=>{
    drag=undefined;
    artbox.classList.toggle('editing',el('pivot').checked);marker();
  };
  el('undo').onclick=()=>restore(sheet.undo,sheet.redo);
  el('redo').onclick=()=>restore(sheet.redo,sheet.undo);
  el('reset').onclick=()=>{
    remember();sheet.art=clone(sheet.source);load(sheet);
  };
  el('select').onchange=e=>load(sheets[+e.target.value]);
  el('open').onclick=()=>el('input').click();
  el('input').onchange=async e=>{
    const f=e.target.files[0];e.target.value='';
    if(!f)return;
    try{
      if(f.size>98304)throw Error('Use a drawing up to 96 KiB.');
      const item=JSON.parse(await f.text());
      append({art:item,use:'Your own drawing. Check the corners as the joints move.'});
      load(sheets.at(-1));
    }catch{status('Use a drawing JSON with valid paths and joints, up to 96 KiB.');}
  };
  function save(blob,name){
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);link.download=name;
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  async function hash(js){
    const value=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(js));
    return btoa(String.fromCharCode(...new Uint8Array(value)));
  }
  el('save').onclick=async()=>{
    const choice=el('format').value;
    const file=clone(art);
    try{
      checkArt(file,contour);
      if(choice==='svg'){
        const source=new XMLSerializer().serializeToString(svg);
        save(new Blob([source],{type:'image/svg+xml'}),file.id+'.svg');
      }else if(choice==='json'){
        const source=JSON.stringify(file);
        const blob=new Blob([source],{type:'application/json'});
        if(blob.size>98304)throw Error('Keep the drawing within 96 KiB.');
        save(blob,file.id+'.json');
      }else if(choice==='web'){
        const files=webFiles(file,await hash(sampleScript(file)));
        save(bundle(files),file.id+'-web.zip');
      }else{
        save(bundle(project(file,choice==='tap')),file.id+'-rive.zip');
      }
      status('Download requested. Your open drawing stays here.');
    }catch{
      status('Could not export. Try a local file or a secure browser tab.');
    }
  };
  function format(){
    const hints={
      svg:'Save the current frame with a transparent background.',
      json:'Keep the poses and colors. Open this file to edit the drawing again.',
      web:'Get an inline SVG, a small script, a working example and setup notes.',
      rive:'Edit scene.rml and rive.yaml locally. Let your app set the selected property.',
      tap:'Edit scene.rml and rive.yaml locally. A click on the artboard toggles selection.'
    };
    el('hint').textContent=hints[el('format').value];
  }
  el('format').onchange=format;
  el('mat').oninput=e=>{el('canvas').style.background=e.target.value;};
  bank.forEach(append);
  load(sheets[initial]);
  format();
}


export function studio(bank,initial){
  if(!Number.isInteger(initial)||!bank[initial])throw Error('Choose a drawing to open.');
  const literal=JSON.stringify(bank).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
  const js=[
    "'use strict';",
    'const keys='+JSON.stringify(keys)+',stops='+JSON.stringify(stops)+';',
    rig,checkArt,pose,draw,control,mountName,script,sampleScript,webFiles,riveTools,bundle,run,
    'run('+literal+','+initial+');'
  ].join('\n').replaceAll('\r\n','\n').replaceAll('</script','<\\/script');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${signature(js)}'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Motion studio · Taste</title>
<style>
*{box-sizing:border-box}
body,header,main{margin:0;font:16px/1.35 Arial,Helvetica,sans-serif;background:#fff;color:#16161a}
button,input,select{font:inherit;color:inherit;min-width:0}
button,select{cursor:pointer;min-height:42px}
button{border:none;background:none;padding:0 6px;touch-action:manipulation}
button:hover:not(:disabled){text-decoration:underline;text-underline-offset:.19em}
button:disabled,fieldset:disabled{opacity:.5;cursor:default}
button:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid #1855bf;outline-offset:3px}
h1,h2,p,fieldset{margin:0;padding:0;border:0}
h1{font-size:clamp(23px,2.4vw,36px);line-height:1;letter-spacing:-.045em}
h2{font-size:17px}
header,.pair,.commands,footer{display:flex;align-items:center;justify-content:space-between;gap:12px}
header{height:74px;padding:0 max(2vw,18px)}
#open{padding:10px 14px;background:#ededed;border-radius:4px}
.commands{gap:16px}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(315px,25vw,396px);align-items:start}
#workspace{min-height:550px;height:calc(100svh - 74px);display:flex;flex-direction:column;position:sticky;top:0}
#canvas{flex:1;background:#e4e6f4;display:grid;place-items:center;min-height:0;container-type:size}
#drawing{position:relative;width:min(94cqw,calc(92cqh * var(--ratio)));aspect-ratio:var(--ratio)}
#paper,#paper svg{display:block;width:100%;height:100%}
#drawing.editing{touch-action:none}
.editing [data-joint]{cursor:move}
#pin{position:absolute;pointer-events:none;width:21px;height:21px;border-radius:50%;box-shadow:0 0 0 1px #111,inset 0 0 0 1px #111;
border:3px solid white;transform:translate(-50%,-50%);background:#125fe1}
#poses{display:grid;grid-template-columns:repeat(6,1fr);margin:14px 0 8px;gap:5px}
#poses button{border-radius:5px;font-size:14px;padding:8px;display:grid;place-items:center;gap:4px;color:#43434b}
#poses svg{width:100%;height:clamp(36px,6svh,68px);pointer-events:none}
#poses button:hover{background:#edf0fc}
#poses [aria-pressed=true]{background:#e2e5f7;color:#1c3387;font-weight:bold}
#timeline{width:100%;height:26px;margin:0;accent-color:#243ccd;cursor:pointer}
#transport{padding:6px max(2vw,18px) 20px}
footer{padding-top:8px;gap:24px}
#play,#save{min-width:100px;border-radius:4px;background:#20212a;color:white;font-weight:600;padding:11px 17px}
#frame{font-variant-numeric:tabular-nums;margin-right:auto}
#mat{width:44px;height:38px;cursor:pointer;padding:0;border:none;background:none}
footer label{display:flex;align-items:center;gap:10px}
aside{padding:8px max(2vw,18px) 44px;display:grid;gap:26px;min-width:0}
aside .pair{margin-bottom:9px}
select{background:white;border:1px solid #b5b5bb;border-radius:4px;padding:9px 10px;width:100%;text-overflow:ellipsis}
#select{font-size:18px;font-weight:bold}
aside p{font-size:14px;color:#494955;line-height:1.45;margin-top:8px}
#colors{display:grid;grid-template-columns:repeat(auto-fit,minmax(34px,1fr));gap:4px}
#colors input{height:41px;width:100%;cursor:pointer;padding:0;background:none;border:none}
::-webkit-color-swatch{border:1px solid #0002;border-radius:4px}
::-webkit-color-swatch-wrapper{padding:0}
#part{margin:0 0 8px}
.timing{display:flex;align-items:center;gap:8px;font-size:15px;margin-top:14px}
#time{width:5em;border:1px solid #b5b5bb;border-radius:4px;padding:4px 6px;min-height:36px;font-size:16px}
#seconds{margin-left:auto;font-variant-numeric:tabular-nums}
#fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 14px;font-size:14px}
#fields label{display:block;min-width:0}
#fields label>span{display:flex;align-items:center;gap:3px;margin-top:4px;border-radius:4px;background:#f2f2f5;padding:0 9px}
#fields label>span>span{color:#595963}
#fields input{width:100%;border:0;background:none;height:38px;font-size:16px}
#fields input:focus-visible{outline:0}
#fields label>span:focus-within{outline:2px solid #1855bf}
.move{display:flex;align-items:center;gap:6px;padding-top:12px;font-size:15px;cursor:pointer}
#pivot{width:18px;height:18px;margin:0;accent-color:#253ed7}
#save{background:#263bc4}
#status{color:#20212a}
[hidden]{display:none!important}
@media(min-width:1350px){
  aside{gap:30px}
  #poses button{font-size:15px}
  aside p,#fields{font-size:15px}
}
@media(max-width:890px){
  header{height:66px}
  main{display:block}
  #workspace{display:contents}
  #canvas{width:100%;height:clamp(235px,min(50svh,54vw),565px);position:sticky;top:0;z-index:2}
  html{scroll-padding-top:calc(clamp(235px,min(50svh,54vw),565px) + 10px)}
  #transport{background:#fafafa}
  aside{padding-top:20px;grid-template-columns:1fr 1fr}
  #edit{grid-column:2;grid-row:1/4}
}
@media(max-width:620px){
  header{height:auto;min-height:58px;padding:10px 15px;flex-wrap:wrap}
  h1{font-size:21px}
  .commands{gap:7px}
  .commands button{font-size:14px;padding:0 3px}
  #open{padding:7px 10px}
  #canvas{height:clamp(160px,min(36svh,67vw),365px)}
  html{scroll-padding-top:calc(clamp(160px,min(36svh,67vw),365px) + 8px)}
  #transport{padding:4px 14px 14px}
  #poses{gap:1px;margin:5px 0 2px}
  #poses button{padding:0;font-size:13px;font-weight:normal}
  footer{gap:14px;padding-top:2px}
  footer label,#frame{font-size:14px}
  #play{min-width:84px;padding:9px}
  aside{display:flex;flex-direction:column;gap:17px;padding:14px 17px 30px}
  #fields input{height:44px}
}
@media(max-width:424px){
  header{gap:2px}
  #open span{display:none}
  #poses button{font-size:clamp(11px,3vw,13px);min-height:45px;padding:4px 0}
  #poses svg{height:35px}
  footer{gap:10px}
  footer label{font-size:13px}
}
@media(max-height:500px){
  #canvas{position:relative}
  html{scroll-padding-top:8px}
}
</style></head><body>
<header><h1>Motion studio</h1>
<div class="commands"><button id="undo">Undo</button><button id="redo">Redo</button>
<input type="file" id="input" hidden accept=".json"><button id="open" aria-label="Open drawing">Open<span> drawing</span></button></div></header>
<main>
<section id="workspace" aria-label="Motion preview">
<div id="canvas"><div id="drawing"><div id="paper"></div><span id="pin" hidden></span></div></div>
<div id="transport">
<div id="poses" role="group" aria-label="Poses"></div>
<input type="range" min="0" step="1" value="0" id="timeline" aria-label="Frame">
<footer><button id="play">Play</button><output for="timeline" id="frame"></output>
<label>Background <input type="color" value="#e4e6f4" id="mat"></label></footer>
</div></section>
<aside aria-label="Edit and export">
<section><select id="select" aria-label="Drawing"></select><p id="purpose"></p></section>
<section><div class="pair"><h2>Colors</h2><button id="reset">Reset drawing</button></div><div id="colors"></div></section>
<section id="edit">
<div class="pair"><h2>Moving part</h2><span id="where"></span></div>
<select id="part" aria-label="Moving part"></select>
<fieldset id="fields" aria-label="Edit pose"></fieldset>
<label class="timing">Frame <input type="number" id="time" step="1"><span id="seconds"></span></label>
<label class="move"><input type="checkbox" id="pivot">Show pivot and drag parts</label>
<p id="guide" hidden>Select a pose to change the drawing.</p>
</section>
<section>
<div class="pair"><select id="format" aria-label="File type">
<option value="web">Web files</option><option value="svg">Still SVG</option><option value="json">Drawing JSON</option>
<option value="rive">Rive for an app</option><option value="tap">Rive with clicks</option></select>
<button id="save">Save</button></div>
<p id="hint"></p><p id="status" role="status"></p></section>
</aside>
</main><script>${js}</script></body></html>`;
}
