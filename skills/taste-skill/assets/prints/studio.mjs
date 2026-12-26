// This function runs inside the local, script-hashed editor. It uses
// the exact same paper.mjs module that the project receives.
export function studio(start) {
  const node=id=>document.getElementById(id);
  const scene=node('preview'),group=node('poses');
  const dialog=node('dialog'),status=node('status');
  const titles={arc:'Arc',sleeve:'Sleeve',pleat:'Pleat',wave:'Wave',turn:'Turn',spiral:'Spiral',loop:'Loop'};
  // Pitch, camera, roll, curvature, moving fold and fold count.
  const poses={
    arc:[25,0,-12,.87,0,6], sleeve:[28,-14,9,1,0,8],
    pleat:[24,-16,-7,.69,0,6], wave:[19,6,9,.68,.77,10],
    turn:[34,0,8,1,.43,6], spiral:[40,-22,5,.96,0,6],loop:[30,-5,-16,1,0,6]
  };
  const sliders=[
    ['amount','Bend',0,1,.01],['turn','Turn',-180,180,1],
    ['tilt','Tilt',-75,75,1],['bank','Rotation',-180,180,1],
    ['phase','Position',0,1,.01],['folds','Panels',2,14,1],
    ['offset','Print shift',0,1,.01],['shade','Shade',0,1,.01]
  ];
  const controls={},buttons={},thumbs={};
  let artwork,front,back,current,active=0,request=0,drag,frame,marked;
  function info(text='',error=false) {
    status.classList.toggle('alert',error);
    status.textContent=text;
  }
  function preset(form) {
    const [tilt,turn,bank,amount,phase,folds]=poses[form];
    return {form,tilt,turn,bank,amount,phase,folds,offset:0,shade:.71,gloss:.16};
  }
  function canvas(w,h) {
    const t=document.createElement('canvas');
    t.width=Math.max(1,Math.round(w));t.height=Math.max(1,Math.round(h));
    return t;
  }
  function graphic(form,reverse=false) {
    if(artwork)return artwork;
    const multiple=['sleeve','loop','spiral'].includes(form);
    const r=multiple?2:1, w=1920, h=multiple?476:750;
    const c=canvas(w,h),g=c.getContext('2d');
    const ink=node('ink').value, stock=node('stock').value;
    const label=node('text').value.trim()||'Paper';
    g.fillStyle=reverse?ink:stock;
    g.fillRect(0,0,w,h);
    g.fillStyle=reverse?stock:ink;
    g.font='900 430px Arial, sans-serif';
    if('letterSpacing' in g)g.letterSpacing='-24px';
    const m=g.measureText(label);
    const natural=m.actualBoundingBoxLeft+m.actualBoundingBoxRight||m.width||1;
    const tall=(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)||430;
    const sx=Math.min(w/r*.91/natural,h*1.65/tall);
    const sy=Math.min(h*.83/tall,sx*1.55);
    for(let i=multiple?-1:0;i<=(multiple?1:0);i++) {
      g.save();
      g.translate(w/2+i*w/2,h/2);
      g.scale(sx,sy);
      g.fillText(label,m.actualBoundingBoxLeft-natural*.5,m.actualBoundingBoxAscent-tall*.5);
      g.restore();
    }
    return c;
  }
  function projection(c,print,p,pad=.12) {
    const config={...p,width:print.width,height:print.height};
    return {...p,...fitSheet(c.width,c.height,config,pad)};
  }
  function output(c,p) {
    const ctx=c.getContext('2d');
    ctx.clearRect(0,0,c.width,c.height);
    return paper(ctx,front,{...p,back});
  }
  function size() {
    const r=scene.getBoundingClientRect();
    const d=Math.min(2,window.devicePixelRatio||1,2100/Math.max(r.width,r.height));
    const w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));
    if(scene.width!==w||scene.height!==h){scene.width=w;scene.height=h}
  }
  function draw(view=current) {
    marked=projection(scene,front,{...view,facets:160});
    output(scene,marked);
  }
  function refresh() {
    if(request)return;
    request=requestAnimationFrame(()=>{request=0;draw()});
  }
  function samples() {
    const originals=new Map();
    for(const form of forms) {
      const c=thumbs[form],g=c.getContext('2d'),full=preset(form);
      const key=artwork?0:['loop','spiral','sleeve'].includes(form)?1:2;
      if(!originals.has(key))originals.set(key,[graphic(form),artwork?null:graphic(form,true)]);
      const [ink,other]=originals.get(key);
      g.clearRect(0,0,c.width,c.height);
      paper(g,ink,{...projection(c,ink,{...full,facets:58},.06),back:other||ink});
    }
  }
  function art(redraw=true) {
    front=graphic(current.form);
    back=artwork?front:graphic(current.form,true);
    if(redraw)samples();
    refresh();
  }
  function show() {
    for(const [key] of sliders) {
      const {p,label,result}=controls[key];
      label.hidden=key==='phase'&&!['wave','turn'].includes(current.form)||key==='folds'&&current.form!=='pleat';
      p.value=String(current[key]);
      const value=Number(p.value);
      result.value=['tilt','turn','bank'].includes(key)?value+'°':key==='folds'?String(value):Math.round(value*100)+'%';
      p.setAttribute('aria-valuetext',result.value);
    }
  }
  function stop() {
    if(!frame)return;
    cancelAnimationFrame(frame);frame=null;node('play').textContent='Animate';draw();
  }
  function pick(form) {
    stop();
    current=preset(form);
    for(const name of forms)buttons[name].setAttribute('aria-pressed',String(name===form));
    scene.setAttribute('aria-label',titles[form]+' print. Use the shape controls to turn it.');
    show();art(false);
  }
  function play() {
    if(frame){stop();return}
    const begin=performance.now();
    function step(time) {
      const t=Math.max(0,(time-begin)/4200);
      if(t>=1){stop();return}
      const wave=Math.sin(t*Math.PI*2),part=(1-Math.cos(t*Math.PI*2))/2;
      const p={...current};
      if(p.form==='loop'||p.form==='sleeve'){p.offset-=t;p.tilt+=wave*6}
      else if(p.form==='wave')p.phase+=t;
      else if(p.form==='turn')p.phase+=wave*.34;
      else {p.amount*=1-.88*part;p.turn+=wave*20}
      draw(p);
      frame=requestAnimationFrame(step);
    }
    node('play').textContent='Stop';frame=requestAnimationFrame(step);
  }
  function save(c,name) {
    c.toBlob(blob=>{
      if(!blob){info('Could not export. Try a smaller picture.',true);return}
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download=name+'.png';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),40000);
    });
  }
  async function load(file) {
    stop();
    if(!file)return;
    const serial=++active;
    if(file.size>12582912||!/^image\/(png|jpeg|webp|avif)$/.test(file.type)){
      info('Choose a PNG, JPEG, WebP or AVIF under 12 MiB.',true);
      return;
    }
    const src=URL.createObjectURL(file);
    try {
      const pic=new Image();pic.src=src;await pic.decode();
      if(serial!==active)return;
      if(!pic.naturalWidth||pic.naturalWidth*pic.naturalHeight>25000000)throw Error();
      // Freeze animated images at one decoded frame.
      const k=Math.min(1,2400/Math.max(pic.naturalWidth,pic.naturalHeight));
      const still=canvas(pic.naturalWidth*k,pic.naturalHeight*k);
      const g=still.getContext('2d');
      g.fillStyle='#fff';g.fillRect(0,0,still.width,still.height);
      g.drawImage(pic,0,0,still.width,still.height);
      artwork=still;
      node('lettering').hidden=true;node('discard').hidden=false;
      node('choose').textContent='Change image';info('Local image · '+pic.naturalWidth+' × '+pic.naturalHeight);
      art();
    } catch {if(serial===active)info('Try a different image under 25 megapixels.',true)}
    finally {URL.revokeObjectURL(src)}
  }
  for(const name of forms) {
    const button=document.createElement('button'),c=canvas(180,116);
    c.setAttribute('aria-hidden','true');
    button.append(c,titles[name]);button.onclick=()=>pick(name);
    buttons[name]=button;thumbs[name]=c;group.append(button);
  }
  for(const [key,title,lo,hi,step] of sliders) {
    const p=document.createElement('input'),label=document.createElement('label');
    p.type='range';p.min=lo;p.max=hi;p.step=step;p.id=key;
    p.setAttribute('aria-label',title);
    const row=document.createElement('span'),result=document.createElement('output');
    row.className='row';row.append(title,result);result.setAttribute('for',key);
    label.append(row,p);node('sliders').append(label);controls[key]={p,label,result};
    p.oninput=()=>{stop();current[key]=p.valueAsNumber;show();refresh()};
  }
  node('play').onclick=play;
  node('reset').onclick=()=>pick(current.form);
  node('choose').onclick=()=>node('file').click();
  node('file').onchange=e=>{const f=e.target.files[0];e.target.value='';load(f)};
  node('discard').onclick=()=>{
    stop();active++;artwork=null;node('discard').hidden=true;node('lettering').hidden=false;
    node('choose').textContent='Use an image';info();art();node('text').focus();
  };
  let update;
  for(const key of ['text','ink','stock'])node(key).oninput=()=>{
    stop();clearTimeout(update);art(false);update=setTimeout(samples,125);
  };
  scene.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    stop();scene.setPointerCapture(e.pointerId);
    drag={x:e.clientX,angle:current.turn,id:e.pointerId};
  };
  scene.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    const next=Math.round(drag.angle+(e.clientX-drag.x)*320/Math.max(scene.clientWidth,1));
    current.turn=((next+180)%360+360)%360-180;
    show();refresh();
  };
  scene.onlostpointercapture=()=>drag=null;
  node('save').onclick=()=>{
    stop();
    const k=2600/Math.max(scene.width,scene.height);
    const c=canvas(scene.width*k,scene.height*k);
    output(c,projection(c,front,{...current,facets:320}));
    save(c,'paper-'+current.form);
  };
  node('front').onclick=()=>save(front,'front');
  node('back').onclick=()=>save(back,'back');
  node('use').onclick=()=>{
    stop();draw();
    const setup=JSON.stringify(marked,null,2);
    node('copied').textContent='';
    node('code').value=[
      "import { paper } from './paper.mjs';",
      "const ctx = document.querySelector('#print').getContext('2d');",
      "ctx.canvas.width = "+scene.width+";",
      "ctx.canvas.height = "+scene.height+";",
      'const front = new Image(), back = new Image();',
      "front.src = new URL('./front.png', import.meta.url).href;",
      "back.src = new URL('./back.png', import.meta.url).href;",
      'await Promise.all([front.decode(), back.decode()]);',
      'const view = '+setup+';',
      'paper(ctx, front, { ...view, back });'
    ].join('\n');
    dialog.showModal();
  };
  node('copy').onclick=async()=>{
    try {
      await navigator.clipboard.writeText(node('code').value);
      node('copied').textContent='Copied.';
    } catch {
      node('code').select();node('code').focus();
      node('copied').textContent='Code selected. Use your keyboard to copy.';
    }
  };
  node('close').onclick=()=>dialog.close();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  node('preview').addEventListener('wheel',stop,{passive:true});
  size();pick(start);samples();
  new ResizeObserver(()=>{size();refresh()}).observe(scene);
}

export function page(hash,script) {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none'">
<title>Paper · Taste Skill</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:light;--type:#181918;--sky:#f1f2f1;--ink:#2726df;--line:#d8d9d7;font:100%/1.35 Arial,Helvetica,sans-serif;color:var(--type)}
body,h1,h2,p{margin:0}
main,body,aside,form{min-width:0}
button,input,textarea{font:inherit;color:inherit}
button,input{accent-color:var(--ink)}
button{cursor:pointer;min-height:44px;background:white;padding:.5rem 1rem;border:1px solid var(--line);border-radius:8px;font-size:.9375rem;font-weight:600;letter-spacing:-.02em}
button:not(:disabled):hover{background:#e8e9e9}
button:disabled{opacity:.55;cursor:default}
.primary{color:white;background:var(--type);border-color:transparent}
.primary:not(:disabled):hover{background:var(--ink)}
:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
header{display:flex;align-items:center;justify-content:space-between;gap:.7rem;flex-wrap:wrap;padding:16px clamp(16px,2.4vw,48px)}
h1{font-size:clamp(1.6rem,2.3vw,2.25rem);letter-spacing:-.062em;display:flex;align-items:center;gap:.32em}
h1 svg{width:1.04em;height:1.04em;color:var(--ink)}
.tools,.row,.pair{display:flex;align-items:center;gap:8px}
.row{justify-content:space-between}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(315px,24vw,420px);gap:clamp(24px,3vw,64px);padding:0 clamp(16px,2.4vw,48px) 28px}
.art{min-width:0}
.field{position:relative;background:var(--sky);border-radius:14px;overflow:hidden}
#preview{width:100%;height:clamp(420px,calc(100svh - 255px),86vw);display:block;cursor:grab;touch-action:pan-y}
#preview:active{cursor:grabbing}
.playback{position:absolute;inset:auto 16px 16px;justify-content:space-between;display:flex;align-items:center;gap:12px;pointer-events:none}
#play{pointer-events:auto;background:#fff;border-color:#fff;min-width:6.7rem}
#play:hover{border-color:var(--type)}
.hint,.note,.status{font-size:.875rem;line-height:1.4;color:#565955}
.hint{background:var(--sky);border-radius:4px;padding:.26rem .44rem}
.status{color:var(--ink)}
.alert{color:#8e2700}
#poses{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:clamp(6px,.65vw,16px);margin-top:16px}
#poses button{border:2px solid transparent;display:grid;align-content:center;justify-items:center;gap:5px;font-weight:500;min-width:0;padding:8px 0}
#poses button:hover{background:#f4f4f3}
#poses [aria-pressed=true]{border-color:var(--type);font-weight:bold}
#poses canvas{width:100%;height:auto;max-height:88px;object-fit:contain;display:block;min-width:0}
aside{padding:10px 0 0;align-content:start}
h2{font-size:1.3rem;letter-spacing:-.044em}
#text,#code{display:block;width:100%;border-radius:8px;background:#fff;border:1px solid #babcbd;padding:.64rem .8rem}
#text{font-size:1.5rem;font-weight:bold;letter-spacing:-.04em}
.fieldname{font-size:.9rem;font-weight:bold;display:block;margin:18px 0 6px}
.pair{gap:12px;margin:12px 0}
.swatch{display:flex;align-items:center;gap:9px;min-width:0;cursor:pointer;flex:1;font-size:.94rem}
.swatch input{height:44px;width:44px;padding:3px;border:1px solid var(--line);background:white;cursor:pointer;border-radius:8px}
input[type=color]::-webkit-color-swatch{border:0;border-radius:4px}
input[type=color]::-webkit-color-swatch-wrapper{padding:1px}
.choose{display:flex;align-items:center;gap:10px;margin-top:12px}
#choose{flex:1}
#discard{max-width:45%}
.plain{font-weight:500;background:transparent;border-color:transparent;padding-inline:5px}
.sliders{margin-top:clamp(20px,4.2vh,60px);padding-top:16px;border-top:1px solid var(--line)}
#sliders label{display:block;margin-top:clamp(8px,1.56vh,26px)}
input[type=range]{display:block;margin:3px 0 0;width:100%;height:30px;cursor:pointer}
output{color:#4d514f;font-variant-numeric:tabular-nums}
.status:not(:empty){margin-top:.75rem}
dialog{max-width:min(660px,92vw);width:100%;border:0;border-radius:16px;padding:clamp(16px,2.6vw,36px);color:var(--type)}
dialog::backdrop{background:#12162077}
dialog p{margin-block:14px}
#code{resize:vertical;min-height:12rem;background:#f8f8f6;font:14px/1.48 monospace;white-space:pre-wrap;overflow-wrap:anywhere;margin-bottom:12px}
dialog .tools{flex-wrap:wrap}
[hidden]{display:none!important}
@media(min-width:1650px){#preview{max-height:1040px}}
@media(max-width:990px){main{grid-template-columns:minmax(0,1fr) 270px}#poses{grid-template-columns:repeat(4,1fr)}#preview{height:clamp(360px,calc(100svh - 370px),60vw)}}
@media(max-width:790px){main{grid-template-columns:minmax(0,1fr);gap:16px}#preview{height:clamp(300px,45svh,600px)}#poses{grid-template-columns:repeat(7,1fr);gap:4px;margin-top:8px}
 aside{padding-top:0}#poses button{font-size:.875rem;padding-block:5px}.sliders{margin-top:24px}#sliders{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 24px}}
@media(max-width:560px){header{gap:6px;padding-block:12px}h1{font-size:1.4rem}#poses{display:flex;overflow-x:auto;scrollbar-width:thin;padding:4px;scroll-padding:4px;scroll-snap-type:x proximity}#poses button{flex:0 0 24%;scroll-snap-align:start}
 .tools{gap:4px}.tools button{padding-inline:.72em}.playback{inset:auto 8px 8px}#preview{height:clamp(265px,42svh,460px)}
 #play{min-width:5rem}.hint{font-size:.8rem}#sliders{gap:0 15px}#sliders label{font-size:.9rem}}
@media(max-width:359px){.tools button{font-size:.85rem;padding-inline:.5em}h1{font-size:1.22rem}#sliders{grid-template-columns:1fr}}
@media(forced-colors:active){#poses [aria-pressed=true]{border:2px solid Highlight}button{border-color:ButtonText}}
</style></head>
<body>
<header><h1><svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><path d="M1 7 15 1v31L1 39zm16-6 10 5v31L17 32zm12 5 10-5v31l-10 5z"/></svg>Paper</h1>
<div class="tools"><button id="use">Get code</button><button id="save" class="primary">Save PNG</button></div></header>
<main>
<div class="art">
  <div class="field"><canvas id="preview" role="img" aria-label="Folded paper preview"></canvas>
    <div class="playback"><button id="play">Animate</button><p class="hint">Drag to turn the print</p></div>
  </div>
  <div role="group" id="poses" aria-label="Paper shape"></div>
</div>
<aside aria-label="Settings">
  <h2>Artwork</h2>
  <div id="lettering">
    <label class="fieldname" for="text">Text</label><input id="text" type="text" maxlength="24" autocomplete="off" value="Paper" spellcheck="false">
    <div class="pair">
      <label class="swatch"><input type="color" id="ink" value="#fafff6">Ink</label>
      <label class="swatch"><input type="color" id="stock" value="#2120ec">Stock</label>
    </div>
  </div>
  <div class="choose">
    <button id="choose">Use an image</button>
    <input id="file" type="file" accept="image/png,image/jpeg,image/webp,image/avif" hidden>
    <button hidden id="discard">Use text</button>
  </div>
  <p class="status" id="status" role="status"></p>
  <div class="sliders">
    <div class="row"><h2>Shape</h2><button class="plain" id="reset">Reset view</button></div>
    <div id="sliders"></div>
  </div>
</aside>
</main>
<dialog id="dialog" aria-labelledby="dialogTitle">
<div class="row"><h2 id="dialogTitle">Use this view</h2><button class="plain" id="close">Close</button></div>
<p>Save both textures next to <code>paper.mjs</code>. Add <code>&lt;canvas id="print"&gt;&lt;/canvas&gt;</code> to the page. Run the snippet in a browser module.</p>
<textarea id="code" aria-label="JavaScript" rows="11" spellcheck="false" readonly></textarea>
<div class="tools"><button id="front">Front PNG</button><button id="back">Back PNG</button><button id="copy" class="primary">Copy code</button></div>
<p class="status" id="copied" role="status"></p>
</dialog>
<script>${script}</script>
</body></html>`;
}
