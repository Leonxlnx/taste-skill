// Offline color editor. The only image is a re-encoded preview.
// Run the very same palette function for manual picks, automatic picks and CSS.
import './help.mjs';
import { createHash } from 'node:crypto';
import { colorCSS } from './paint-css.mjs';
import { paintTools } from './paint-engine.mjs';
import { isStill, preview } from './style-picture.mjs';
import { measure } from './paint-source.mjs';
import { roles } from './paint-roles.mjs';

function run(input,roles,paintTools,colorCSS,isStill,preview,measure) {
  let {samples}=input;
  const {palette,hex,collect}=paintTools();
  const el=id=>document.getElementById(id);
  const css=(e,o)=>{for(const k in o)e.style.setProperty('--'+k,o[k]);};
  const add=(e,tag,text)=>{
    const node=document.createElement(tag);
    if(text)node.textContent=text;
    e.append(node);
    return node;
  };
  const names={paper:'White', shadow:'Shadow', wash:'Tint', field:'Solid', edge:'Edge', reverse:'Reverse'};
  const stage=el('stage'),photo=el('photo'),art=el('art'),sample=el('title');
  const data=document.createElement('canvas'),ctx=data.getContext('2d',{willReadFrequently:true});
  let mode=input.mode,pin,at,active,ready=false;

  const modes=Object.keys(roles).map(id=>{
    const row=add(el('roles'),'label');
    const radio=add(row,'input');
    radio.type='radio';radio.name='role';radio.value=id;
    const chip=add(row,'span');
    chip.setAttribute('aria-hidden','true');
    add(chip,'b','A');
    add(row,'span',names[id]);
    radio.onchange=()=>{mode=id;update();};
    return {id,row,radio,chip};
  });

  function makeChips(){
    el('samples').replaceChildren();
    return samples.map((s,i)=>{
      const token=add(el('samples'),'button');
      token.style.background=s.color;
      token.title=s.color;
      token.setAttribute('aria-label','Use '+s.color+', sample '+(i+1));
      token.onclick=()=>{pin=s.color;at=s;update();};
      return token;
    });
  }
  let chips=makeChips();

  function fit(){
    const heading=el('heading');
    const width=heading.clientWidth;
    let lo=15,hi=Math.min(170,width*.30);
    heading.textContent=sample.value.trim()||input.title;
    heading.style.fontSize=lo+'px';
    heading.style.overflowWrap='normal';
    if(heading.scrollWidth>width)heading.style.overflowWrap='anywhere';
    const target=stage.classList.contains('wide') ? Math.min(256,stage.clientHeight*.235) :
      Math.max(100,Math.min(310,stage.clientHeight*.344));
    for(let i=0;i<9;i++){
      const n=(lo+hi)/2;
      heading.style.fontSize=n+'px';
      if(heading.scrollHeight<=target&&heading.scrollWidth<=width+1)lo=n;
      else hi=n;
    }
    heading.style.fontSize=lo+'px';
  }
  function update(){
    for(const {radio,id,chip} of modes){
      radio.checked=id===mode;
      const {colors}=palette(samples,id,pin);
      css(chip,colors);
    }
    active=palette(samples,mode,pin);
    const {colors,ratios,source}=active;
    css(stage,colors);
    const point=at||samples.find(s=>s.color===source);
    el('pin').style.left=point.x*100+'%';
    el('pin').style.top=point.y*100+'%';
    chips.forEach((b,i)=>b.setAttribute('aria-pressed',String(samples[i].color===source)));
    el('auto').disabled=!pin;
    el('source').textContent=source;
    el('use').textContent=roles[mode];
    el('color').textContent=colors.paper;
    el('ink').textContent=colors.ink;
    el('mark').textContent=colors.mark;
    el('next').textContent=colors.next;
    el('other').textContent=colors.other;
    const ratio=n=>n.toFixed(2)+'∶1';
    el('normal').textContent=ratio(ratios[0]);
    el('accent').textContent=ratio(ratios[1]);
    el('lower').textContent=ratio(ratios[2]);
    el('live').textContent=(pin?'Picked ':'Automatic ')+source+'. Text '+ratio(ratios[0])+'.';
    const code=colorCSS(colors);
    el('code').value=code;
    el('save').href='data:text/css;charset=utf-8,'+encodeURIComponent(code);
  }

  function pick(x,y){
    if(!ready)return;
    const cap=(u,v)=>Math.min(v-1,Math.max(0,Math.floor(u*v)));
    const a=cap(x,data.width),b=cap(y,data.height);
    const pixel=ctx.getImageData(a,b,1,1).data;
    if(pixel[3]<216){
      el('live').textContent=el('tip').textContent='That spot is transparent. Try another part.';
      return;
    }
    at={x:(a+.5)/data.width,y:(b+.5)/data.height};
    pin=hex(Array.from(pixel.slice(0,3)));
    el('tip').textContent='Pick a detail in the picture or use the arrow keys.';
    update();
  }
  const pointer=ev=>{
    const box=art.getBoundingClientRect();
    pick((ev.clientX-box.x)/box.width,(ev.clientY-box.y)/box.height);
  };
  let drag;
  art.onpointerdown=e=>{
    if(e.button||!e.isPrimary||e.pointerType==='touch')return;
    drag=e.pointerId;art.setPointerCapture(drag);pointer(e);
  };
  art.onpointermove=e=>{if(e.pointerId===drag)pointer(e);};
  art.onlostpointercapture=()=>{drag=undefined;};
  art.onclick=e=>{
    if(e.detail)pointer(e);
    else {const p=at||samples.find(s=>s.color===active.source);pick(p.x,p.y);}
  };
  art.onkeydown=e=>{
    const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(!Object.hasOwn(directions,e.key))return;
    e.preventDefault();
    const [dx,dy]=directions[e.key],p=at||samples.find(s=>s.color===active.source);
    const step=e.shiftKey ? .10 : .016;
    pick(p.x+step*dx,p.y+step*dy);
  };
  photo.onload=()=>{
    data.width=photo.naturalWidth;
    data.height=photo.naturalHeight;
    ctx.drawImage(photo,0,0);
    css(stage,{ratio:data.width/data.height});
    stage.classList.toggle('wide',data.width>data.height*1.12);
    ready=true;art.disabled=false;fit();
  };
  photo.src=input.src;
  const auto=()=>{
    pin=at=undefined;
    el('tip').textContent='Pick a detail in the picture or use the arrow keys.';
    update();
  };
  el('auto').onclick=()=>{auto();art.focus({preventScroll:true});};
  let request=0;
  async function local(file){
    const number=++request;
    const message=el('notice');
    message.textContent='Reading the image…';
    try{
      const names={jpeg:'jpeg',jpg:'jpeg',avif:'avif',png:'png',webp:'webp'};
      const ext=file.name.split('.').at(-1).toLowerCase();
      if(!Object.hasOwn(names,ext)||!file.size||file.size>12*2**20||
         !isStill(new Uint8Array(await file.slice(0,12).arrayBuffer()),names[ext]))
        throw Error('Use a JPEG, PNG, WebP or AVIF up to 12 MiB.');
      const uri=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=()=>reject(Error('Could not read the file.'));
        reader.readAsDataURL(new Blob([file],{type:'image/'+names[ext]}));
      });
      const still=await preview(uri);
      if(!still)throw Error('Use a readable image up to 50 megapixels.');
      const {pixels,w,h}=await measure(still.src);
      const points=collect(pixels,w,h);
      if(request!==number)return;
      setImage(still.src,points);
      message.textContent='Using your image in this tab. Reset brings the first one back.';
    }catch(error){
      if(request===number)message.textContent=error.message;
    }
  }
  function setImage(src,points){
    samples=points;
    chips=makeChips();
    ready=false;art.disabled=true;
    photo.src=src;
    auto();
  }
  el('open').onclick=()=>el('file').click();
  el('file').onchange=e=>{
    const f=e.target.files[0];e.target.value='';
    if(f)local(f);
  };
  document.ondragover=e=>{e.preventDefault();};
  document.ondrop=e=>{
    e.preventDefault();
    const f=e.dataTransfer.files[0];
    if(f)local(f);
  };
  el('reset').onclick=()=>{
    request++;
    el('notice').textContent='';
    mode=input.mode;sample.value=input.title;
    if(samples===input.samples)auto();
    else setImage(input.src,input.samples);
    fit();
  };
  sample.value=input.title;
  sample.oninput=fit;
  new ResizeObserver(fit).observe(el('title-area'));
  update();
  fit();
}

export function paintBoard(input) {
  const clean=obj=>JSON.stringify(obj).replaceAll('<','\\u003c').replaceAll('>','\\u003e')
    .replaceAll('&','\\u0026').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');
  const js=`(${run})(${clean(input)},${clean(roles)},${paintTools},${colorCSS},${isStill},${preview},${measure});`.replaceAll('\r\n','\n');
  const hash=createHash('sha256').update(js).digest('base64');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; img-src data:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pigment · Page colors</title>
<style>
*{box-sizing:border-box}
body{margin:0;color:#141512;background:white;font:16px/1.35 Arial,Helvetica,sans-serif}
button,a,input,textarea{font:inherit;color:inherit}
button,a,summary,label:has([type=radio]){cursor:pointer;touch-action:manipulation}
button{border:none;background:none;padding:0}
button:disabled{opacity:.52;cursor:default}
:focus-visible{outline:3px solid #1855bf;outline-offset:3px}
h1,h2,p,fieldset{margin:0;padding:0;border:0}
h1{font-size:clamp(23px,2.4vw,36px);line-height:1;letter-spacing:-.05em}
h2,legend{font-weight:bold;font-size:17px;padding:0}
header,.pair{display:flex;align-items:center;justify-content:space-between;gap:14px}
header{padding:0 2.2vw;min-height:72px}
header .pair{gap:24px}
#notice:not(:empty){font-size:15px;line-height:1.35;margin-top:8px;font-weight:bold}
header button{min-height:44px}
#save{display:block;color:white;text-decoration:none;background:#181a16;font-weight:bold;padding:11px 20px;border-radius:4px}
#save:active{background:black}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(315px,26vw,410px)}
#stage{--seam:70%;--ratio:1;background:linear-gradient(to bottom,var(--paper) var(--seam),var(--next) var(--seam));
height:max(600px,calc(100svh - 72px));position:sticky;top:0;display:grid;align-items:center;
grid-template-columns:52% 48%;grid-template-rows:var(--seam) 1fr;color:var(--ink);container-type:size}
#art{grid-row:1/3;position:relative;justify-self:center;cursor:crosshair;touch-action:pan-y pinch-zoom;
width:min(44cqw,calc(76cqh * var(--ratio)));aspect-ratio:var(--ratio);margin-left:3cqw}
#art:focus-visible{outline:3px solid var(--ink);box-shadow:0 0 0 8px var(--paper)}
img{display:block;width:100%;height:100%;position:absolute;inset:0;pointer-events:none;user-select:none}
#pin{position:absolute;width:24px;height:24px;transform:translate(-50%,-50%);border-radius:50%;
border:3px solid white;box-shadow:inset 0 0 0 1px #111,0 0 0 1px #111,0 2px 6px #0005;pointer-events:none}
#title-area,.after{width:calc(100% - 8cqw);min-width:0;margin-left:2cqw;overflow-wrap:anywhere}
#title-area{align-self:end;margin-bottom:min(5.5cqh,4cqw)}
#heading{font-weight:600;line-height:1.02;letter-spacing:-.032em;text-wrap:balance;overflow-wrap:normal;word-break:normal;hyphens:manual}
.reading{display:flex;align-items:baseline;gap:5px 16px;flex-wrap:wrap;font-size:clamp(13px,1.5cqw,20px)}
.reading+ .reading{margin-top:7px}
#heading+.reading{margin-top:3cqh}
.reading b{font-weight:500;min-width:7ch}
.reading span,.paper,#source{font-variant-numeric:tabular-nums}
.reading span:last-child{margin-left:auto}
.em{color:var(--mark)}
.paper{font-size:clamp(13px,1.5cqw,20px);margin-bottom:2cqh}
.after{align-self:start;margin-top:min(5.5cqh,4cqw);color:var(--other)}
.after .paper{font-size:clamp(16px,2.2cqw,34px);line-height:1.1;letter-spacing:-.022em}
aside{min-width:0;padding:16px 2.2vw 44px;display:grid;align-content:start;gap:30px}
#source{font-size:15px;margin-left:8px;font-weight:400}
#auto{font-size:15px;min-height:36px}
#samples{display:flex;margin:9px 0 12px}
#samples button{min-width:0;height:60px;flex:1;position:relative}
#samples button[aria-pressed=true]:after{content:'';position:absolute;inset:5px;
border:2px solid white;box-shadow:inset 0 0 0 1px #181916,0 0 0 1px #181916}
#samples button:focus-visible{z-index:1}
#samples button:active:before{content:'';position:absolute;inset:23% 38%;background:white;box-shadow:0 0 0 1px #181916}
#tip,#use,details p{font-size:15px;color:#50534f;line-height:1.42}
#roles{display:grid;grid-template-columns:repeat(3,1fr);margin:14px 0;gap:14px}
#roles label{position:relative;display:grid;text-align:center;gap:6px;min-width:0;font-size:14px}
#roles input{position:absolute;inset:0;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}
#roles label>span:first-of-type{background:linear-gradient(to bottom,var(--paper) 71%,var(--next) 71%);color:var(--ink);
border-radius:2px;box-shadow:inset 0 0 0 1px #12141224;padding:1px 0 14px;font-size:28px;line-height:1.45}
#roles input:checked+span{outline:2px solid #181916;outline-offset:2px}
#roles input:focus-visible+span{outline:3px solid #1855bf;outline-offset:3px}
#roles input:checked~span{font-weight:bold}
@media(hover:hover) and (pointer:fine){
  button:enabled:hover,summary:hover,#roles label:hover span:last-child{text-decoration:underline;text-underline-offset:.2em}
  #save:hover:not(:active){background:#353830}
  #samples button[aria-pressed=false]:hover:not(:active):before{
    content:'';position:absolute;inset:auto 25% 7px;height:3px;background:white;box-shadow:0 0 0 1px #181916
  }
}
#title,textarea{display:block;margin:10px 0 0;min-width:0;width:100%;background:white;border:1px solid #aeb1ab;border-radius:3px;padding:12px}
textarea{white-space:pre;font:13px/1.5 monospace;resize:vertical}
summary{font-weight:bold;min-height:32px}
details p{margin-top:5px}
#live{position:absolute;clip-path:inset(50%);height:1px;width:1px;overflow:hidden}
@media(max-width:1110px){
  #stage{grid-template-columns:47% 53%}
  #art{width:min(39cqw,calc(72cqh * var(--ratio)))}
  .reading{gap:5px 10px}
}
@media(max-width:880px){
  main{display:block}
  #stage{position:relative;height:min(74svh,85vw);min-height:420px;grid-template-columns:51% 49%}
  #art{width:min(44cqw,calc(76cqh * var(--ratio)));margin-left:2cqw}
  header{min-height:64px;padding:0 5vw}
  aside{grid-template-columns:1fr 1fr;gap:22px 6%;padding:20px 5vw 36px}
  fieldset{grid-row:1/4;grid-column:2;min-width:0}
  .reading{font-size:14px}
}
@media(max-width:580px){
  #stage{--seam:72%;height:clamp(335px,92vw,462px);min-height:0;grid-template-columns:49% 51%}
  #art{width:min(43cqw,calc(76cqh * var(--ratio)));margin-left:1cqw}
  #title-area,.after{width:calc(100% - 6cqw)}
  #title-area{margin-bottom:3.5cqh}
  #heading{letter-spacing:-.025em}
  .after{margin-top:3.5cqh}
  .reading,.paper{font-size:13px;gap:3px 6px}
  .reading b{min-width:0}
  .reading span:last-child{margin-left:0}
  .reading span:last-child:before{content:'· '}
  .paper,.after .paper{font-size:14px;margin-bottom:1.6cqh}
  .reading+.reading{margin-top:4px}
  aside{display:flex;flex-direction:column;gap:21px;padding-top:12px}
  #roles{grid-template-columns:repeat(6,1fr);gap:10px}
  #roles label{font-size:13px}
  #roles label>span:first-of-type{font-size:23px}
  #samples button{height:45px}
  header .pair{gap:16px}
  #save{padding:11px 14px}
  header{gap:8px}
  header .pair{gap:14px;font-size:15px}
  #pin{width:18px;height:18px}
}
@media(max-width:420px){
  #roles{grid-template-columns:repeat(3,1fr);gap:11px 16px}
  header h1{font-size:20px}
  header .pair{gap:12px;font-size:14px}
  header{padding:0 12px}
  #save{padding:11px 9px}
  #roles label>span:first-of-type{font-size:20px}
  .reading span:nth-child(2){display:none}
  .reading span:last-child{margin-left:auto}
  .reading span:last-child:before{content:none}
}
/* Let horizontal photographs set the width of the composition. */
#stage.wide{--seam:65%;grid-template-columns:100%;grid-template-rows:30% 54% 16%}
.wide #title-area,.wide .after{grid-column:1;align-self:center;display:grid;align-items:center;
grid-template-columns:minmax(0,1fr) clamp(210px,28cqw,310px);margin:0 6cqw;width:88cqw;gap:4px 4cqw}
.wide #title-area{grid-row:1;grid-template-rows:repeat(3,auto)}
.wide .paper{margin:0}
.wide .after .paper{margin-right:12px}
.wide #heading{grid-area:1/1/4/2;min-width:0}
.wide .reading{margin:0}
.wide #art{grid-row:2;grid-column:1;margin:0;width:min(88cqw,calc(54cqh * var(--ratio)))}
.wide .after{grid-row:3}
@media(max-width:710px){
  .wide #title-area,.wide .after{grid-template-columns:minmax(0,1fr) 118px;column-gap:4cqw}
  .wide .reading span:nth-child(2){display:none}
  .wide .reading span:last-child{margin-left:auto}
  .wide .reading span:last-child:before{content:none}
}
@media(max-width:580px){
  #stage.wide{height:clamp(400px,106vw,480px)}
  .wide .after .paper span{display:block}
  .wide #title-area,.wide .after{grid-template-columns:minmax(0,1fr) 104px;margin:0 5cqw;width:90cqw}
  .wide .reading{gap:4px}
  .wide .paper{font-size:13px}
  .wide #art{width:min(90cqw,calc(54cqh * var(--ratio)))}
}
@media(max-width:360px){
  #open span{display:none}
  header .pair{gap:9px}
  #save{white-space:nowrap}
}
@media(forced-colors:active){
  #samples button,#roles label>span:first-of-type,#stage{forced-color-adjust:none}
  #samples button:focus-visible,#roles input:focus-visible+span{outline-color:Highlight}
  #save{border:1px solid ButtonText}
}
</style></head>
<body>
<header><h1>Pigment</h1><div class="pair"><input hidden type="file" id="file" accept=".jpg,.jpeg,.png,.webp,.avif"><button id="open" aria-label="Open image">Open<span> image</span></button><button id="reset">Reset</button><a id="save" download="palette.css">Save CSS</a></div></header>
<main>
<section id="stage" aria-label="Two page sections">
<button id="art" type="button" disabled aria-label="Pick a color in the image" aria-describedby="tip">
<img id="photo" alt="" draggable="false"><span id="pin"></span></button>
<div id="title-area">
<p class="paper">Page <span id="color"></span></p>
<h2 id="heading" dir="auto"></h2>
<p class="reading"><b>Text</b> <span id="ink"></span> <span id="normal"></span></p>
<p class="reading em"><b>Accent</b> <span id="mark"></span> <span id="accent"></span></p>
</div>
<div class="after"><p class="paper">Next section <span id="next"></span></p>
<p class="reading"><b>Text</b> <span id="other"></span> <span id="lower"></span></p></div>
</section>
<aside aria-label="Colors">
<section><div class="pair"><h2>Source <span id="source"></span></h2><button id="auto">Auto pick</button></div>
<div id="samples"></div><p id="notice" role="status"></p>
<p id="tip">Pick a detail in the picture or use the arrow keys.</p></section>
<fieldset><legend>Where to use color</legend>
<div id="roles"></div><p id="use"></p></fieldset>
<label>Preview title<input id="title" maxlength="52" autocomplete="off" dir="auto"></label>
<details><summary>CSS and contrast</summary>
<p>The ratios compare text with solid backgrounds. Check text over images separately.</p>
<textarea id="code" spellcheck="false" readonly rows="13" aria-label="Palette CSS"></textarea></details>
<p id="live" role="status"></p>
</aside>
</main><script>${js}</script></body></html>`;
}
