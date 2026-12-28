import { trace,stencil } from './outline.mjs';

// Mark the original crop, then proof the same guide on wide and narrow screens.
// The only input included in this markup is a verified local WebP data URL.
export function controls(src){
  if(typeof src!=='string'||!/^data:image\/webp;base64,[a-zA-Z0-9+/]+=*$/.test(src))
    throw Error('Missing local preview.');
  return `<title>Photo layers</title><style>
:root{color:#20211e;background:#efefeb;font:16px/1.45 system-ui,sans-serif;--line:#d5d6d1;--accent:#1334bc}
*{box-sizing:border-box}
body,h1,h2,p{margin:0}
body{min-width:0}
[hidden]{display:none!important}
h1{font-size:1.28rem;letter-spacing:-.055em;font-weight:660;display:flex;align-items:center;gap:.45rem}
h2{font-size:1rem;letter-spacing:-.03em}
header{display:flex;justify-content:space-between;align-items:center;gap:.9rem;flex-wrap:wrap;padding:.8rem 1.4rem;background:#fff;border-bottom:1px solid var(--line)}
header svg{width:1.55rem;height:1.65rem;fill:currentColor}
button,input,textarea,select{font:inherit;color:inherit;min-width:0;max-width:100%}
button,select{border:1px solid #c5c6c3;border-radius:.42rem;background:white;padding:.45rem .72rem;font-weight:550;min-height:2.55rem;cursor:pointer}
button:hover:enabled,select:hover{background:#eeefea}
button:active:enabled{background:#dcded6}
button:disabled,select:disabled{opacity:.42;cursor:default}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
button,input,select{accent-color:var(--accent)}
.primary{color:white;background:#20211e;border-color:transparent}
.primary:hover:enabled,.primary:active:enabled{background:var(--accent)}
.switch{display:flex;align-items:stretch;gap:.18rem;background:#eff0ec;border-radius:.57rem;padding:.2rem}
.switch button{border:1px solid transparent;background:transparent;flex:1;min-height:2.15rem;padding:.3rem .9rem}
.switch button[aria-pressed=true]{background:white;border-color:#d9dad6;box-shadow:0 1px 2px #191a1914}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(18rem,25vw,23.5rem);min-height:calc(100svh - 4.25rem)}
aside{padding:1.4rem;display:flex;flex-direction:column;gap:1.3rem;background:#fff;min-width:0;border-left:1px solid var(--line)}
#area{padding:clamp(.65rem,2.1vw,2.1rem);min-width:0;align-self:start;position:sticky;top:0}
#frame{height:max(22rem,calc(100svh - 11.6rem));display:flex;align-items:center;justify-content:center;gap:1.1rem;min-width:0}
#frame:focus-within canvas:focus-visible{outline-color:#1363ee}
#picture{position:relative;max-width:100%;isolation:isolate;line-height:0}
#picture>img{width:100%;height:100%;object-fit:fill;display:block}
#picture #canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
#trial{width:100%;height:100%;min-width:0;display:flex;align-items:center;justify-content:center;gap:1rem}
#trial figure{margin:0;container-type:inline-size}
#trial [data-ts-behind]>span{position:absolute;left:50%;top:var(--y);transform:translate(-50%,-50%);white-space:nowrap;line-height:1;font-family:Arial,sans-serif;font-weight:750;letter-spacing:-.045em;padding-right:.045em;font-size:var(--size);color:var(--ink)}
.bar,.group{display:flex;gap:.5rem;align-items:center;flex-wrap:wrap}
.bar{margin-top:1rem;justify-content:center;column-gap:1.25rem;font-size:.92rem;font-variant-numeric:tabular-nums}
#size{color:#5d5e59}
.controls,.inputs{display:grid;gap:.88rem;min-width:0}
.controls>div{min-width:0}
.controls>.group{gap:.44rem}
.group button,.group select{padding-inline:.4rem;font-size:.95rem;flex:1 1 max-content}
#coords{flex:0 0 auto;min-width:3.85em;text-align:center}
#zoom{display:inline-flex;align-items:center;gap:.55rem;min-height:1.75rem;justify-content:flex-start;cursor:pointer;font-size:.92rem}
#zoom input{width:1.15rem;height:1.15rem;margin:0}
#lens{position:absolute;top:.45rem;left:.45rem;width:clamp(5rem,25%,10.5rem);max-height:70%;aspect-ratio:1;border:2px solid white;box-shadow:0 0 0 1px #0005,0 6px 26px #0002;pointer-events:none}
#lens[data-right]{left:auto;right:.45rem}
#placing label[for=word]{margin-bottom:.4rem}
#word{font-size:1rem}
#placing label output{white-space:nowrap}
.group>*{flex:1}
h2+small,#hint,.help,#status{font-size:.92rem;color:#555854}
#hint{min-height:2.8em}
#status{min-height:1.45em}
#status[data-error]{color:#a11622}
label{display:flex;justify-content:space-between;align-items:center;gap:.4rem;font-size:.94rem;font-weight:580}
output{font-variant-numeric:tabular-nums;font-weight:450}
input[type=range]{margin:.25rem 0 0;width:100%;cursor:pointer;min-height:1.7rem}
input[type=text],textarea{width:100%;background:#fafbf8;border:1px solid #bcbfb9;border-radius:.45rem;padding:.53rem .65rem}
input[type=color]{height:2.35rem;width:3.1rem;padding:0;border:0;background:#fff;cursor:pointer}
select{max-width:100%}
hr{margin:0;width:100%;border:0;border-top:1px solid var(--line)}
#coords{font-size:.9rem;white-space:nowrap;font-variant-numeric:tabular-nums}
details{border-top:1px solid var(--line);padding-top:1rem}
details[open]>*+*{margin-top:.7rem}
summary{font-weight:550;cursor:pointer}
textarea{display:block;font: .85rem/1.42 ui-monospace,monospace;resize:vertical;min-height:6rem}
#export .controls{gap:.65rem}
#straight{display:grid;gap:.8rem}
#straight button{width:100%}
label.fit{justify-content:flex-start;gap:.55rem;align-items:center;font-weight:550}
#pick{padding:.52rem .6rem;width:100%;font-size:1rem}
#trial-info {margin-top:.5rem}
#export #status{min-height:2rem}
@media(min-width:1450px){header,aside{padding-inline:1.65rem}}
@media(max-width:850px){
 main{display:block}
 #area{position:relative;top:auto}
 #frame{height:clamp(16rem,53svh,32rem)}
 aside{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));align-items:start;border:0;border-top:1px solid var(--line);padding:1.2rem}
 aside>hr{display:none}
}
@media(max-width:650px){
 header{padding:.75rem;gap:.65rem}
 h1{font-size:1.2rem}
 .switch{order:3;flex:0 0 100%}
 .switch button{padding-inline:.4rem}
 #trial{gap:.5rem}
 #frame{height:min(77vw,50svh)}
 .bar{margin-top:.65rem;font-size:.86rem}
}
@media(forced-colors:active){button[aria-pressed=true]{outline:2px solid Highlight}button:disabled{opacity:1;color:GrayText}}
</style><style id="preview-css"></style></head>
<body>
<header>
 <h1><svg viewBox="0 0 28 28" aria-hidden="true"><path fill-rule="evenodd" d="M1 11a10 10 0 1 1 20 0 10 10 0 1 1-20 0M7 17a10 10 0 1 1 20 0 10 10 0 1 1-20 0"/></svg>Photo layers</h1>
 <div role="group" class="switch" aria-label="View">
  <button id="edit" aria-pressed="true">Outline</button><button id="preview" aria-pressed="false" disabled>Preview</button><button id="pair" aria-pressed="false" disabled>Compare</button>
 </div>
 <button class="primary" data-save="css" disabled>Save CSS</button>
</header>
<main>
 <div id="area">
  <div id="frame">
   <div id="picture">
    <img id="image" alt="Photo to trace" src="${src}">
    <canvas id="canvas" tabindex="0" aria-label="Outline points" aria-describedby="hint"></canvas>
    <canvas id="lens" width="360" height="360" hidden aria-hidden="true"></canvas>
   </div>
   <div id="trial" hidden></div>
  </div>
  <div class="bar"><span id="size"></span><span id="stat"></span></div>
 </div>
 <aside>
  <div class="inputs">
   <div id="markers" class="controls">
    <h2>Trace the subject</h2>
    <p id="hint">Click around the edge. The last point connects to the first. Drag a point to adjust it or click a line to insert one.</p>
    <div class="group">
     <select id="loop" aria-label="Active outline"></select>
     <button id="add">Add outline</button>
    </div>
    <div class="group">
     <button id="prev" aria-label="Previous point">Prev</button>
     <span id="coords"></span>
     <button id="next" aria-label="Next point">Next</button>
    </div>
    <div class="group"><button id="undo">Undo</button><button id="remove">Delete point</button></div>
    <label id="zoom"><input type="checkbox" id="magnify">Magnify selected point</label>
    <div><label for="reach">Edge search<output id="reach-value" for="reach"></output></label>
     <input id="reach" type="range" min="0" max="5" step="any" value="1.5">
     <p class="help">Set to zero for straight edges. Add a smaller outline inside the first for a hole.</p>
    </div>
   </div>
   <div id="placing" class="controls" hidden>
    <h2>Check the crop</h2>
    <div><label for="word">Test lettering<input id="ink" aria-label="Letter colour" type="color" value="#ffffff"></label>
     <input type="text" id="word" maxlength="24" value="SAMPLE" autocomplete="off"></div>
    <label class="fit"><input type="checkbox" id="arc">Fit word and include in HTML</label>
    <div id="art" hidden>
      <label for="pick">Placement</label>
      <select id="pick"><option value="0">First fit</option><option value="1">Second fit</option><option value="2">Third fit</option></select>
      <p class="help" id="trial-info" role="status"></p>
    </div>
    <div id="straight">
    <div><label for="level">Height<output id="level-value" for="level"></output></label><input id="level" type="range" min="-10" max="110" value="29"></div>
    <button id="sweep">Move through the frame</button>
    <div><label for="scale">Type size<output id="scale-value" for="scale"></output></label><input id="scale" type="range" min="4" max="56" value="24"></div>
    </div>
    <div><label for="x">Crop X<output id="x-value" for="x"></output></label><input id="x" type="range" min="0" max="100" step="any"></div>
    <div><label for="y">Crop Y<output id="y-value" for="y"></output></label><input id="y" type="range" min="0" max="100" step="any"></div>
    <p class="help">Use the fitted word as decoration. Keep a readable heading and links in front. With fitting off, the test word stays here.</p>
   </div>
   <details>
    <summary>Guide points and keyboard</summary>
    <p class="help">Enter x,y percentages from the top left. One outline per line. Use the point buttons, then arrow keys on the picture. Hold Shift to move faster.</p>
    <textarea id="points" rows="4" aria-label="Guide points" spellcheck="false" maxlength="6500"></textarea>
    <button id="apply">Apply points</button>
   </details>
  </div>
  <hr>
  <div id="export">
   <div class="controls">
    <h2>Use in a project</h2>
    <p class="help">Pair the CSS and HTML with photo.webp. The mask is inside the CSS. Set the image description before use.</p>
    <div class="group"><button data-save="html" disabled>Save HTML</button><button data-save="css" disabled>Save CSS</button></div>
    <div class="group"><button data-save="front" disabled>Subject SVG</button><button data-save="back" disabled>Inverse SVG</button></div>
    <div id="status" role="status">Reading picture…</div>
   </div>
  </div>
 </aside>
</main>`;
}

// Serialized together with trace() and stencil(). Images stay in this document.
export async function editor(config){
  const el=id=>document.getElementById(id);
  const c=el('canvas'),img=el('image'),host=el('picture'),frame=el('frame'),trial=el('trial');
  const g=c.getContext('2d'),save=[...document.querySelectorAll('[data-save]')];
  const message=(text,error=false)=>{
    el('status').textContent=text;
    el('status').toggleAttribute('data-error',error);
  };
  try{await img.decode()}catch{message('Open the editor with a readable picture.',true);return}
  const width=img.naturalWidth,height=img.naturalHeight,ratio=width/height;
  const raw=document.createElement('canvas');
  raw.width=width;raw.height=height;
  const ctx=raw.getContext('2d');
  ctx.drawImage(img,0,0);
  const {data}=ctx.getImageData(0,0,width,height);
  raw.width=raw.height=0;
  let paths=config.paths.length?config.paths:[[]],active=0,point=0,drag,mode='edit',base,files,shapes=[];
  let cache,queued=0;
  const undo=[],views=[],limit=t=>Math.max(0,Math.min(100,t));
  const len=()=>paths.reduce((sum,p)=>sum+p.length,0);
  const round=n=>Number(n.toFixed(3));
  const current=()=>paths[active];
  const remember=()=>{
    if(undo.length>=24)undo.shift();
    undo.push({paths:paths.map(p=>p.slice()),active,point});
  };
  el('size').textContent=width+' × '+height;
  if(config.word){
    el('word').value=config.word;
    if(config.ink)el('ink').value=config.ink;
    el('arc').checked=true;
    el('pick').value=String(config.index||0);
  }
  el('reach').value=config.reach;
  el('x').value=config.x;el('y').value=config.y;
  for(let i=0;i<2;i++){
    const fig=document.createElement('figure'),photo=img.cloneNode(false),mask=document.createElement('div'),word=document.createElement('span');
    photo.removeAttribute('id');
    photo.alt='';
    fig.setAttribute('data-ts-layers',config.name);
    mask.setAttribute('data-ts-behind',''); mask.setAttribute('aria-hidden','true');
    mask.append(word); fig.append(photo,mask); trial.append(fig);
    views.push({fig,word,mask});
  }
  function size(target,w,h){
    target.style.width=w+'px';target.style.height=h+'px';
  }
  function layout(){
    const w=frame.clientWidth,h=frame.clientHeight;
    const value=Math.min(w,h*ratio);
    size(host,value,value/ratio);
    const d=Math.min(2,window.devicePixelRatio||1);
    c.width=Math.round(value*d);c.height=Math.round(value*d/ratio);
    if(mode==='pair'){
      const wide=16/10,narrow=390/844;
      const v=Math.min(h,Math.max(0,w-18)/(wide+narrow));
      size(views[0].fig,v*wide,v);
      size(views[1].fig,v*narrow,v);
    }else size(views[0].fig,value,value/ratio);
    views[1].fig.hidden=mode!=='pair';
    draw();
  }
  function draw(){
    if(!c.width||!c.height)return;
    const r=c.width/Math.max(1,c.clientWidth);
    g.setTransform(1,0,0,1,0,0);
    g.clearRect(0,0,c.width,c.height);
    const line=(p,closed)=>{
      g.beginPath();
      p.forEach(([x,y],i)=>{if(!i)g.moveTo(x,y);else g.lineTo(x,y)});
      if(closed)g.closePath();
    };
    g.lineJoin='round';
    g.lineCap='round';
    g.setLineDash([]);
    for(let path of shapes){
      line(path.map(([x,y])=>[x*c.width/width,y*c.height/height]),true);
      g.strokeStyle='#09091b9e';g.lineWidth=r*3.4;g.stroke();
      g.strokeStyle='#f9ff8c';g.lineWidth=r*1.65;g.stroke();
    }
    const lens=el('lens'),at=current()[point];
    lens.hidden=!el('magnify').checked||!at;
    if(!lens.hidden){
      lens.toggleAttribute('data-right',at[0]<50);
      const zoom=lens.getContext('2d');
      const dim=lens.width;
      const px=Math.max(width/c.clientWidth,height/c.clientHeight);
      const span=dim/Math.max(15,Math.min(dim/2,Math.min(56,c.clientWidth/6)*px));
      zoom.fillStyle='#242627';zoom.fillRect(0,0,dim,dim);
      zoom.drawImage(img,dim*.5-span*at[0]*width/100,dim*.5-span*at[1]*height/100,span*width,span*height);
      zoom.strokeStyle='#edff74';zoom.lineWidth=2;
      for(const path of shapes){
        zoom.beginPath();
        path.forEach(([x,y])=>zoom.lineTo(dim*.5+span*(x-width*at[0]/100),dim*.5+span*(y-height*at[1]/100)));
        zoom.closePath();zoom.stroke();
      }
      zoom.beginPath();zoom.arc(dim/2,dim/2,9,0,Math.PI*2);
      zoom.strokeStyle='black';zoom.lineWidth=5;zoom.stroke();
      zoom.strokeStyle='white';zoom.lineWidth=3;zoom.stroke();
    }
    const marks=current().map(([x,y])=>[x*c.width/100,y*c.height/100]);
    if(marks.length>1){
      line(marks,marks.length>=3);
      g.setLineDash([3*r,5*r]);
      g.strokeStyle='white';g.lineWidth=r;g.stroke();
      g.setLineDash([]);
    }
    marks.forEach(([x,y],i)=>{
      g.beginPath();g.arc(x,y,(i===point?6:3.6)*r,0,Math.PI*2);
      g.fillStyle=i===point?'#f9ff8c':'white';g.fill();
      g.strokeStyle='#152139';g.lineWidth=1.5*r;g.stroke();
    });
  }
  function refresh(){
    const count=current().length;
    el('loop').replaceChildren(...paths.map((_,i)=>new Option('Outline '+(i+1),i,false,i===active)));
    el('add').disabled=paths.length===8||paths.some(p=>p.length<3)||len()>253;
    el('prev').disabled=el('next').disabled=count<2;
    el('remove').disabled=!count&&paths.length===1;
    el('remove').textContent=count?'Delete point':'Delete outline';
    el('undo').disabled=!undo.length;
    el('coords').textContent=(count?point+1:0)+' / '+count;
    el('stat').textContent=len()+' point'+(len()===1?'':'s')+' · '+paths.length+' outline'+(paths.length===1?'':'s');
    el('points').value=paths.map(p=>p.map(a=>a.join(',')).join(' ')).join('\n');
    const a=current()[point];
    c.setAttribute('aria-label',a?'Point '+(point+1)+' at '+a[0]+', '+a[1]+' percent':'Mark outline');
    draw();
  }
  function proof(){
    clearTimeout(queued);
    files=base;
    const arc=el('arc').checked,rank=Number(el('pick').value);
    const word=el('word').value,info=el('trial-info');
    el('art').hidden=!arc;
    el('straight').hidden=arc;
    for(const v of views){v.mask.replaceChildren(v.word);v.word.hidden=arc}
    if(base&&arc){
      const x=+el('x').value,y=+el('y').value;
      try{
        if(!cache||cache.shapes!==shapes||cache.word!==word||cache.x!==x||cache.y!==y){
          cache={shapes,word,x,y,fits:fitWord({width,height,loops:shapes,word,x,y})};
        }
        const spec={name:config.name,word,index:rank,ink:el('ink').value,options:cache.fits};
        const line=setWord(spec);
        const limit=Math.max(...line.choice.map(f=>f.most));
        files={...base,css:base.css+line.css,html:base.html.replace(/<!-- Move .*?-->/,()=>line.html)};
        for(const [i,v] of views.entries())setWord({...spec,proof:i+1},v.mask);
        info.textContent=limit>35?'A letter may be hard to read. Try another fit or crop.':
          'The files include wide, square and upright layouts. Check the word in each crop.';
      }catch(error){
        files=undefined;
        info.textContent=error.message;
      }
    }
    el('preview-css').textContent=files?.css??base?.css??'';
    for(const b of save)b.disabled=!files;
    for(const b of [el('preview'),el('pair')])b.disabled=!base;
  }
  function queue(){
    if(!base||!el('arc').checked)return;
    for(const b of save)b.disabled=true;
    clearTimeout(queued);
    queued=setTimeout(proof,220);
  }
  function update(){
    base=undefined;
    const completed=paths.filter(a=>a.length>=3);
    shapes=[];
    try{
      shapes=trace({width,height,data,paths:completed,reach:Number(el('reach').value)});
      if(completed.length===paths.length){
        base=stencil({width,height,name:config.name,loops:shapes,x:+el('x').value,y:+el('y').value});
        message('Check the edges in both crops.');
      }else message('Mark at least three points on each outline.');
    }catch(error){message(error.message,true)}
    proof();refresh();
    if(!base&&mode!=='edit')change('edit');
  }
  el('magnify').onchange=draw;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let step=0;
  function stop(){
    cancelAnimationFrame(step);
    step=0;el('sweep').textContent='Move through the frame';
    el('sweep').hidden=reduced.matches;
  }
  stop();
  reduced.addEventListener('change',stop);
  el('level').addEventListener('input',stop);
  el('sweep').onclick=()=>{
    if(step||reduced.matches){stop();return}
    const start=performance.now();
    const last=Number(el('level').value);
    el('sweep').textContent='Pause';
    const play=t=>{
      const phase=Math.min(1,Math.max(0,(t-start)/3400));
      el('level').value=phase<.72?50+60*Math.cos(phase/.72*Math.PI):-10+(last+10)*(.5-.5*Math.cos((phase-.72)/.28*Math.PI));
      paint();
      if(phase<1)step=requestAnimationFrame(play);else stop();
    };
    step=requestAnimationFrame(play);
  };
  function change(key){
    stop();
    if(key!=='edit'&&!base)return;
    mode=key;
    for(let id of ['edit','preview','pair'])el(id).setAttribute('aria-pressed',String(id===key));
    host.hidden=el('markers').hidden=mode!=='edit';
    trial.hidden=el('placing').hidden=mode==='edit';
    layout();
  }
  for(let key of ['edit','pair','preview'])el(key).onclick=()=>change(key);
  function paint(){
    for(let id of ['x','y','reach','scale','level'])el(id+'-value').textContent=round(Number(el(id).value))+'%';
    for(let {fig,word} of views){
      word.textContent=el('word').value;
      fig.style.setProperty('--ts-crop',el('x').value+'% '+el('y').value+'%');
      fig.style.setProperty('--y',el('level').value+'%');
      fig.style.setProperty('--size',el('scale').value+'cqw');
      fig.style.setProperty('--ink',el('ink').value);
    }
  }
  for(let id of ['x','y','word','ink','level','scale','reach'])el(id).oninput=paint;
  for(let id of ['x','y'])el(id).onchange=()=>{
    if(base)base=stencil({width,height,name:config.name,loops:shapes,x:+el('x').value,y:+el('y').value});
    proof();
  };
  el('arc').onchange=()=>{stop();proof()};
  el('pick').onchange=proof;
  el('word').addEventListener('input',queue);
  el('word').addEventListener('change',proof);
  el('ink').addEventListener('input',()=>{if(el('arc').checked)proof()});
  el('reach').onchange=update;
  function location(event){
    const r=c.getBoundingClientRect();
    return [round(limit(100*(event.clientX-r.left)/r.width)),round(limit(100*(event.clientY-r.top)/r.height))];
  }
  function hit(v,pad){
    const w=c.clientWidth/100,h=c.clientHeight/100,q=current();
    let closest=pad,select=-1,insert=-1;
    for(let i=0;i<q.length;i++){
      const a=q[i],d=Math.hypot((v[0]-a[0])*w,(v[1]-a[1])*h);
      if(d<closest){closest=d;select=i}
    }
    if(select<0&&q.length>=3){
      closest=pad*.7;
      for(let i=0;i<q.length;i++){
        const a=q[i],b=q[(i+1)%q.length];
        const dx=(b[0]-a[0])*w,dy=(b[1]-a[1])*h,rx=(v[0]-a[0])*w,ry=(v[1]-a[1])*h;
        const t=(dx*rx+dy*ry)/(dx*dx+dy*dy||1);
        const d=Math.hypot(rx-dx*t,ry-dy*t);
        if(t>0&&t<1&&d<closest){closest=d;insert=i+1}
      }
    }
    return {select,insert};
  }
  c.onpointerdown=e=>{
    if(drag||!e.isPrimary||e.button!==0)return;
    const p=location(e);
    const {select,insert}=hit(p,e.pointerType==='touch'?16:8);
    if(select===-1&&len()>=256){message('Up to 256 points.',true);return}
    c.focus({preventScroll:true});c.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,changed:select<0};
    if(select>=0)point=select;
    else{
      remember();point=insert<0?current().length:insert;current().splice(point,0,p);
      base=undefined;proof();
    }
    refresh();
  };
  c.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    if(!drag.changed){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<2)return;
      remember();drag.changed=true;base=undefined;proof();
    }
    current()[point]=location(e);draw();
  };
  const finish=e=>{
    if(drag?.id!==e.pointerId)return;
    const {changed}=drag;drag=undefined;
    if(changed)update();else refresh();
  };
  c.onpointerup=c.onpointercancel=c.onlostpointercapture=finish;
  el('loop').onchange=()=>{active=Number(el('loop').value);point=0;refresh()};
  for(let [key,dir] of [['prev',-1],['next',1]])el(key).onclick=()=>{
    point=(point+dir+current().length)%current().length;refresh();c.focus({preventScroll:true});
  };
  el('remove').onclick=()=>{
    remember();
    if(!current().length&&paths.length>1){paths.splice(active,1);active=Math.max(0,active-1)}
    else current().splice(point,1);
    point=Math.max(0,Math.min(current().length-1,point));
    update();
  };
  el('add').onclick=()=>{
    remember();active=paths.length;paths.push([]);point=0;update();
  };
  el('undo').onclick=()=>{
    const last=undo.pop();if(!last)return;
    ({paths,active,point}=last);update();
  };
  c.onkeydown=e=>{
    if(drag)return;
    if(['Backspace','Delete'].includes(e.key)){e.preventDefault();el('remove').click();return}
    if(e.key==='z'&&(e.ctrlKey||e.metaKey)){e.preventDefault();el('undo').click();return}
    const a=current()[point];
    const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(!a||!Object.hasOwn(moves,e.key))return;
    e.preventDefault();remember();
    current()[point]=moves[e.key].map((v,i)=>round(limit(a[i]+v*(e.shiftKey?1:.1))));
    update();
  };
  el('apply').onclick=()=>{
    const raw=el('points').value.trim();
    try{
      const items=raw?raw.split(/\n+/).map(line=>line.trim().split(/\s+/).map(token=>{
        if(!/^(?:\d{1,3}(?:\.\d{1,4})?|\.\d{1,4}),(?:\d{1,3}(?:\.\d{1,4})?|\.\d{1,4})$/.test(token))
          throw Error('Use pairs like 30,25 with spaces between points.');
        return token.split(',').map(Number);
      })):[];
      trace({width,height,data,paths:items,reach:0});
      remember();paths=items.length?items:[[]];active=point=0;change('edit');update();
    }catch(e){message(e.message,true)}
  };
  for(let b of save)b.onclick=()=>{
    const k=b.dataset.save;
    if(!files)return;
    const [name,type]={
      front:['front.svg','image/svg+xml'],back:['behind.svg','image/svg+xml'],
      css:['layers.css','text/css'],html:['fragment.html','text/html']
    }[k];
    const link=document.createElement('a');
    link.download=name;
    const url=link.href=URL.createObjectURL(new Blob([files[k]],{type}));
    link.click();setTimeout(()=>URL.revokeObjectURL(url),12000);
  };
  new ResizeObserver(layout).observe(frame);
  paint();update();layout();
  if(config.word&&files)change('pair');
}
