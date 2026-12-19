// An offline bench. Source previews stay in this document.
// Every exported file is derived from the chosen screens.
import './help.mjs';
import { createHash } from 'node:crypto';
import { castFonts } from './cast-source.mjs';
import { bundle } from './style-export.mjs';
import { isStill,preview } from './style-picture.mjs';
import { inkScreen } from './ink-screen.mjs';
import { inkSource } from './ink-source.mjs';

function bench(original,initial,inkScreen,inkSource,isStill,preview,bundle){
  'use strict';
  const tool=inkScreen(),kit=inkSource();
  const q=id=>document.getElementById(id);
  const K=['first','second','paper'];
  const control=q('controls'),status=q('status'),stage=q('stage'),page=q('proof');
  const readout=msg=>{status.textContent=msg};
  const screens=[...document.querySelectorAll('input[name=surface]')];
  let work,detail,busy,show=-1,timer,frames,key,thumbs,zoom=false;
  const say=()=>{
    try{
      return kit.options({
        inks:K.slice(0,2).map(k=>q(k).value),paper:q('paper').value,
        screen:screens.find(el=>el.checked).value,
        grain:q('grain').value,pitch:q('pitch').value,alt:q('alt').value,
        motion:q('motion').checked,size:initial.size,seed:initial.seed
      });
    }catch(error){readout(error.message);return null}
  };
  function lock(value){
    busy=value;
    q('file').disabled=busy;
    control.disabled=busy||!work;
    for(const id of ['flat','zip','zoom','reset'])q(id).disabled=control.disabled;
    for(const el of views)el.disabled=control.disabled;
    q('stage').setAttribute('aria-busy',String(value));
  }
  function fit(){
    if(!work)return;
    const {w,h}=work;
    const box=q('well');
    const scale=zoom?1:Math.min((box.clientWidth-24)/w,(box.clientHeight-24)/h,1);
    page.style.width=Math.max(1,w*scale)+'px';
    page.style.aspectRatio=w+'/'+h;
  }
  function changeZoom(value){
    zoom=value;
    q('zoom').setAttribute('aria-pressed',String(value));
    stage.classList.toggle('zoom',value);
    q('well').tabIndex=value?0:-1;
    fit();
    const box=q('well');
    box.scrollTo((box.scrollWidth-box.clientWidth)/2,(box.scrollHeight-box.clientHeight)/2);
  }
  new ResizeObserver(fit).observe(q('well'));
  q('zoom').onclick=()=>changeZoom(!zoom);
  document.addEventListener('keydown',e=>{if(zoom&&e.key==='Escape'){changeZoom(false);q('zoom').focus()}});
  const views=[...document.querySelectorAll('[data-layer]')];
  function view(n){
    show=n;
    views.forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.layer===n)));
    for(let i=0;i<2;i++)page.children[i].style.visibility=n===-1||n===i?'visible':'hidden';
  }
  views.forEach(el=>el.onclick=()=>view(+el.dataset.layer));
  // Use one patch of actual artwork in every choice. Prefer an edge
  // with some intermediate tones so line and dot spacing are visible.
  function crop({w,h,plates}){
    const size=Math.min(112,w,h);
    let at,best=-1;
    for(let x=1;x<8;x++)for(let y=1;y<8;y++){
      const left=Math.round((w-size)*x/8),top=Math.round((h-size)*y/8);
      let score=0;
      for(const src of plates)for(let i=0;i<size;i+=4)for(let j=1;j<size;j+=4){
        const k=(i+top)*w+j+left,t=src[k];
        score+=Math.abs(t-src[k-1])+t*(1-t)*.65;
      }
      score+=1/(1+(x-4)**2+(y-4)**2);
      if(score>best){at=top*w+left;best=score}
    }
    return {w:size,h:size,plates:plates.map(src=>{
      const piece=new Float32Array(size*size);
      for(let i=0;i<size;i++)piece.set(src.subarray(at+i*w,at+i*w+size),i*size);
      return piece;
    })};
  }
  function colors(spec){
    for(const [i,k]of K.entries()){
      const color=spec.inks[i]||spec.paper;
      q(k+'-well').value=color;
      document.body.style.setProperty(['--ts-ink-a','--ts-ink-b','--ts-stock'][i],color);
    }
    page.classList.toggle('ts-ink-pull',spec.motion);
    page.setAttribute('aria-label',spec.alt||'Ink preview');
  }
  function repaint(){
    const spec=say();
    if(!work||!spec)return;
    colors(spec);
    const {pitch,grain,screen}=spec;
    const tone=[pitch,grain,initial.seed].join(',');
    if(!thumbs||thumbs.key!==tone){
      thumbs={key:tone,steps:screens.map(el=>tool.draw(detail,{...spec,screen:el.value}))};
    }
    screens.forEach((el,i)=>{
      const sample=tool.combine(thumbs.steps[i],spec);
      el.parentElement.querySelector('canvas').replaceWith(sample);
      sample.setAttribute('aria-hidden','true');
    });
    const main=tone+screen;
    if(!frames||key!==main){
      key=main;
      frames=tool.draw(work,spec);
      frames.forEach((c,i)=>page.children[i].replaceChildren(c));
    }
    q('pitch').disabled=!['lines','dots'].includes(screen);
    q('grain').disabled=screen==='flat';
    q('pitch-n').textContent=pitch+' px';
    q('grain-n').textContent=grain+'%';
    q('size').textContent=work.w+' × '+work.h+' px';
    readout('');
  }
  function schedule(){
    clearTimeout(timer);
    timer=setTimeout(()=>{if(!busy)repaint()},65);
  }
  function restore(alt){
    for(const [i,k]of K.entries())q(k).value=initial.inks[i]||initial.paper;
    q('pitch').value=initial.pitch;
    q('grain').value=initial.grain;
    for(const el of screens)el.checked=el.value===initial.screen;
    q('motion').checked=initial.motion;
    q('alt').value=alt;
    colors(initial);
  }
  for(const k of K){
    const well=q(k+'-well'),field=q(k);
    well.oninput=()=>{field.value=well.value;colors(say()||initial);schedule()};
    field.oninput=()=>{if(/^#?[\da-f]{6}$/i.test(field.value))schedule()};
    field.onchange=()=>{
      if(!/^#?[\da-f]{6}$/i.test(field.value)){
        field.value=well.value;readout('Use six hex digits. Kept the last color.');return;
      }
      field.value='#'+field.value.slice(-6).toLowerCase();
      repaint();
    };
  }
  q('swap').onclick=()=>{
    [q('first').value,q('second').value]=[q('second').value,q('first').value];repaint();
  };
  for(const el of screens)el.onchange=repaint;
  for(const id of ['grain','pitch']){
    q(id).oninput=()=>{
      q(id+'-n').textContent=q(id).value+(id==='grain'?'%':' px');
      schedule();
    };
    q(id).onchange=repaint;
  }
  q('motion').onchange=repaint;
  q('alt').oninput=()=>page.setAttribute('aria-label',q('alt').value||'Ink preview');
  q('reset').onclick=()=>{restore(q('alt').value);view(-1);changeZoom(false);repaint()};
  async function place(stills,alt){
    const next=await tool.open(stills,initial.size);
    work=next;detail=crop(work);key=thumbs=null;
    restore(alt);
    stage.classList.remove('empty');
    page.hidden=false;
    q('blank').hidden=true;
    view(-1);repaint();changeZoom(false);
  }
  q('file').onchange=async function(){
    if(busy||!this.files.length)return;
    const selection=[...this.files];
    this.value='';
    lock(true);readout('Opening…');
    try{
      clearTimeout(timer);
      if(selection.length>2)throw Error('Choose one picture or two plates.');
      const inputs=[];
      for(const f of selection){
        // Some system file pickers leave the type blank for WebP and AVIF.
        const type=f.type||'image/'+f.name.split('.').pop().toLowerCase().replace(/^jpg$/,'jpeg');
        const mime=type.slice(6);
        if(!type.startsWith('image/')||!['jpeg','webp','avif','png'].includes(mime)||
          !f.size||f.size>12*2**20||!isStill(new Uint8Array(await f.slice(0,20).arrayBuffer()),mime))
          throw Error('Choose JPEG, PNG, WebP or AVIF up to 12 MiB each.');
        const url=URL.createObjectURL(f.type?f:f.slice(0,f.size,type));
        try{
          const pic=await preview(url);
          if(!pic)throw Error('Use a readable picture up to 50 megapixels.');
          inputs.push(pic);
        }finally{URL.revokeObjectURL(url)}
      }
      if(inputs.length===2&&inputs[0].original.join()!==inputs[1].original.join())
        throw Error('Both plates must have the same size.');
      await place(inputs.map(e=>e.src),'');
    }catch(error){readout(error.message||'Try another image.')}
    finally{lock(false)}
  };
  async function download(archive){
    if(busy||!work)return;
    const spec=say();
    if(!spec)return;
    clearTimeout(timer);repaint();
    readout('Preparing both inks…');lock(true);
    try{
      const blob=archive?bundle(kit.files(await tool.output(work,spec),spec))
        :await new Promise(resolve=>tool.combine(frames,spec).toBlob(resolve,'image/png'));
      if(!blob)throw Error('Try a smaller picture.');
      const a=document.createElement('a'),url=URL.createObjectURL(blob);
      a.href=url;
      a.download=archive?'two-inks.zip':'ink-print.png';
      a.hidden=true;document.body.appendChild(a);
      try{a.click();readout('Download requested. Both inks are included.')}
      finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)}
    }catch(error){readout(error.message||'Could not export. Try a smaller picture.')}
    finally{lock(false)}
  }
  q('flat').onclick=()=>download(false);
  q('zip').onclick=()=>download(true);
  restore(initial.alt);view(-1);
  if(original.length){
    lock(true);
    place(original,initial.alt).catch(()=>readout('Open a picture to continue.')).finally(()=>lock(false));
  }else lock(false);
}

export function inkBoard(images,spec){
  const encode=item=>JSON.stringify(item).replaceAll('<','\\u003c');
  const js='('+bench+')('+[encode(images),encode(spec),inkScreen,inkSource,isStill,preview,bundle].join(',')+');';
  const hash=createHash('sha256').update(js).digest('base64');
  const {font,notice}=castFonts([1])[1];
  const hex=(k,label)=>`<div class="hex"><label for="${k}">${label}</label>
    <input id="${k}-well" aria-label="Choose ${label.toLowerCase()}" type="color">
    <input id="${k}" maxlength="7" spellcheck="false" autocomplete="off"></div>`;
  const samples=['Dots','Lines','Grain','Flat'].map(name=>
    `<label><input type="radio" name="surface" value="${name.toLowerCase()}"><canvas width="112" height="112" aria-hidden="true"></canvas><span>${name}</span></label>`
  ).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Two inks · Taste Skill</title>
<style>
@font-face{font-family:Bench;src:url(data:font/woff2;base64,${font});font-weight:200 800;font-display:swap}
${inkSource().styles}
:root{font:1rem/1.3 Bench,system-ui,sans-serif;--ui:#151617;--quiet:#56575a;--edge:#d0d0ce;--accent:#1845dc;--white:#fff;--gap:clamp(1rem,2.4vw,2.6rem)}
*{box-sizing:border-box}
body,h1,p,fieldset{margin:0}
body{container:editor / inline-size;background:var(--white);color:var(--ui);overflow-wrap:anywhere;--ts-ink-a:#193da0;--ts-ink-b:#ff4c34;--ts-stock:#fffbef}
button,input{font:inherit;color:inherit;max-width:100%;margin:0;min-width:0;accent-color:var(--accent)}
button,.file{display:inline-flex;align-items:center;justify-content:center;gap:.56em;padding:.6em 1em;min-height:2.9rem;font-weight:595;cursor:pointer;background:var(--white);border:1px solid var(--edge);border-radius:.5rem;line-height:1.15}
button:disabled,fieldset:disabled,.file:has(:disabled){opacity:.5;cursor:default}
button:not(:disabled):hover,.file:hover{background:#efefed}
button:active{translate:0 1px}
:focus-visible,.file:focus-within,.surfaces label:has(:focus-visible){outline:3px solid var(--accent);outline-offset:3px}
#zip{background:var(--ui);color:var(--white);border-color:transparent}
#zip:not(:disabled):hover{background:var(--accent)}
svg{width:1.25em;height:1.25em;flex:none}
header,.tools,.group,.nav,.head,.slider > span{display:flex;align-items:center;flex-wrap:wrap}
header{padding:1rem var(--gap);justify-content:space-between;gap:1rem}
h1{font-size:clamp(1.6rem,2vw,2.2rem);font-weight:725;letter-spacing:-.043em;display:flex;align-items:center;gap:.37em}
h1 i{width:1.35em;height:.94em;position:relative;display:block;flex:none;isolation:isolate}
h1 i:before,h1 i:after{content:"";position:absolute;height:100%;aspect-ratio:1;border-radius:100%;background:var(--ts-ink-a)}
h1 i:after{right:0;background:var(--ts-ink-b);mix-blend-mode:multiply}
.tools{gap:.65rem}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(22.5rem,32vw,29rem);border-top:1px solid var(--edge)}
#stage{position:sticky;top:0;align-self:start;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:1.25rem;padding:var(--gap);height:max(29rem,calc(100svh - 5.2rem));background:#ebebe8}
#well{overflow:auto;display:flex;min-width:0;min-height:0}
#proof{margin:auto;box-shadow:0 2px 6px #0001,0 6px 12px #13192514;flex:none}
#proof canvas{width:100%;height:auto;display:block;mix-blend-mode:screen}
#blank{margin:auto;text-align:center;max-width:19em;line-height:1.42;color:var(--quiet);font-size:1.14rem}
.nav{gap:.7rem;justify-content:center}
.group{gap:2px;justify-content:center;border-radius:.56rem;background:var(--white);padding:3px}
.nav button{min-height:2.58rem;border-color:transparent;font-size:1rem;padding:.54em .82em;border-radius:.4rem}
.nav [aria-pressed=true]{color:white;background:var(--ui)}
.nav [aria-pressed=true]:hover{color:white;background:var(--accent)}
#size{font-size:.96rem;font-variant-numeric:tabular-nums;color:#4f5051}
aside{padding:var(--gap);min-width:0}
.file{position:relative;width:100%;font-size:1.04rem}
.file input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
aside p,details{font-size:.98rem;color:var(--quiet);margin-top:.65rem}
#status{color:var(--accent);font-weight:570}
#status:empty{margin:0}
fieldset{border:0;padding:0;min-inline-size:0}
.head{margin:1.6rem 0 .72rem;justify-content:space-between;gap:.5rem}
.head strong,.sub{font-size:1.22rem;letter-spacing:-.015em;font-weight:660}
#swap,#reset{background:transparent;min-height:2.56rem;padding:.42em .05em;border:0;text-decoration:underline;text-underline-offset:.19em}
#swap:not(:disabled):hover,#reset:not(:disabled):hover{color:var(--accent)}
.hex{display:grid;grid-template-columns:2.9rem 1fr 6.7rem;align-items:center;gap:.78em;margin:.5em 0}
.hex label{font-weight:555}
.hex input[type=color]{grid-column:1;grid-row:1;width:100%;height:2.8rem;border:1px solid #0002;border-radius:.45rem;background:none;cursor:pointer;padding:0;overflow:hidden}
::-webkit-color-swatch-wrapper{padding:0}
::-webkit-color-swatch{border:none;border-radius:.34rem}
::-moz-color-swatch{border:0}
input:not([type]){width:100%;background:white;border:1px solid var(--edge);border-radius:.46rem;padding:.58em .76em;min-height:2.73rem}
.hex input:not([type]){font-variant-numeric:tabular-nums;text-align:center}
.sub{margin:1.65rem 0 .9rem}
.surfaces{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.76rem}
.surfaces label{position:relative;cursor:pointer;display:grid;text-align:center;gap:.52em;font-weight:555}
.surfaces input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.surfaces canvas{width:100%;height:auto;border-radius:.4rem;outline:1px solid #0002;outline-offset:-1px}
.surfaces :checked+canvas{outline:2.5px solid var(--ui);outline-offset:2px}
.surfaces label:hover canvas{outline-color:var(--accent)}
.slider{display:block;margin:1.1rem 0 0}
.slider > span{gap:1rem;justify-content:space-between;font-weight:550;font-variant-numeric:tabular-nums}
.slider:has(input:disabled){opacity:.62}
.slider input{width:100%;display:block;cursor:pointer;height:1.86rem;accent-color:var(--ui)}
.tick{display:flex;align-items:center;gap:.53em;min-height:2.75rem;margin:.47rem 0 1.15rem;cursor:pointer}
.tick input{flex:none;width:1.21em;height:1.21em}
.description{display:block;margin:1rem 0 .53rem;font-weight:580}
.bottom{display:flex;justify-content:space-between;gap:.6rem;align-items:center;margin-top:1.24rem;flex-wrap:wrap}
details{margin:0}
details:not([open]) pre{display:none}
summary{cursor:pointer;padding:.68em 0}
pre{white-space:pre-wrap;font:inherit;overflow-wrap:anywhere}
[hidden]{display:none!important}
@container editor (max-width:59rem){
 main{grid-template-columns:minmax(0,1fr)}
 #stage{position:static;height:clamp(22rem,58svh,48rem);padding:1rem;gap:.74rem;z-index:2}
 aside{width:min(100%,36rem);margin-inline:auto;padding-block:1.6rem}
 .nav{gap:.5rem}
 .nav button{padding-inline:.65rem}
}
@media(max-width:59rem) and (min-height:46rem){
 #stage{position:sticky;top:0;height:min(46svh,33rem)}
 html{scroll-padding-top:min(48svh,34rem)}
}
@container editor (max-width:35rem){
 #size{display:none}
 header{gap:.7rem}
 .tools{width:100%}
 .tools button{flex:1;padding:.6rem .5rem}
 .nav button{padding-inline:.62rem}
 .surfaces{gap:.68rem}
}
@container editor (max-width:22rem){
 #stage{position:static;min-height:22rem}
 .surfaces{grid-template-columns:repeat(2,minmax(0,1fr))}
 .hex{grid-template-columns:2.8rem minmax(0,1fr);gap:.48rem;margin-block:1rem}
 .hex input:not([type]){grid-column:1/-1}
 .tools button{flex-basis:7rem}
 .nav button{flex-wrap:wrap}
 .tools button{flex-wrap:wrap}
 .file{flex-wrap:wrap}
}
@container editor (max-width:15rem){
 .surfaces{gap:.65rem}
 .surfaces label{font-size:.91rem}
 .nav button{font-size:.88rem;padding:.38em .55em}
 #stage{min-height:24rem}
}
@media (forced-colors:active){
 .surfaces :checked+canvas{outline-color:Highlight}
 .nav [aria-pressed=true]{outline:3px solid Highlight;outline-offset:-6px}
}
</style></head>
<body>
<header>
<h1><i aria-hidden="true"></i>Two inks</h1>
<div class="tools">
<button id="flat" disabled>Save PNG</button>
<button id="zip" disabled><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3V15M7 10l5 5 5-5M4 16v4h16v-4"/></svg>Save ZIP</button>
</div></header>
<main>
<div id="stage" class="empty">
 <div id="well">
   <p id="blank">Choose one picture to split it into two inks. You can also load a pair of greyscale plates.</p>
   <div id="proof" role="img" aria-label="Ink preview" class="ts-ink" hidden><span></span><span></span></div>
 </div>
 <div class="nav">
  <div class="group" role="group" aria-label="Show layers">
    <button data-layer="-1">Both</button><button data-layer="0">Ink A</button><button data-layer="1">Ink B</button>
  </div>
  <button id="zoom">100%</button>
  <span id="size"></span>
 </div>
</div>
<aside aria-label="Settings">
<label class="file"><input id="file" type="file" accept="image/png,image/jpeg,image/avif,image/webp" multiple>
<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linejoin="round"><path d="M3 19V5H9L11 7H21V10H6L3 19H19L22 10H19"/></svg>Open artwork</label>
<p>Choose one image or two matching plates. For plates, black prints and white stays clear. Files stay on this device.</p>
<p id="status" role="status"></p>
<fieldset id="controls" disabled>
<div class="head"><strong>Colors</strong><button id="swap">Swap inks</button></div>
${hex('first','Ink A')}${hex('second','Ink B')}${hex('paper','Paper')}
<div class="sub" id="screen">Screen</div>
<div class="surfaces" role="radiogroup" aria-labelledby="screen">${samples}</div>
<label class="slider"><span>Spacing <span id="pitch-n"></span></span><input id="pitch" type="range" min="4" max="28" value="8"></label>
<label class="slider"><span>Speckle <span id="grain-n"></span></span><input id="grain" type="range" min="0" max="100" value="24"></label>
<label class="tick"><input id="motion" type="checkbox">Pull inks apart on hover</label>
<label class="description" for="alt">Image description</label>
<input id="alt" maxlength="500" placeholder="Leave blank for decoration">
</fieldset>
<div class="bottom">
<button id="reset">Reset settings</button>
<details><summary>Font license</summary><pre>${notice.replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre></details>
</div>
<p>This is a web preview. Check a printed proof for accurate color.</p>
</aside>
</main>
<script>${js}</script>
</body></html>
`;
}
