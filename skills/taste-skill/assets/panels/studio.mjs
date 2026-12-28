export function page(head,script,{icons,headers,css}){
  return head+`
<title>Panels</title>
<style>
${css}
:root{color:#18191a;background:#fafaf9;font:100%/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;--rule:#d8d8d6}
*{box-sizing:border-box}
body{margin:0 auto;padding:0 clamp(16px,3vw,48px) 2rem;max-width:1736px}
button,input,select{font:inherit;color:inherit;min-width:0}
button,select{background:transparent;cursor:pointer;border:none}
button{display:inline-flex;align-items:center;justify-content:center;gap:.48rem;padding:0 .9rem;min-height:44px;font-weight:520;letter-spacing:-.02em}
button:not(.pane){border-radius:8px}
button:hover{background:#e8e8e6}button:active{background:#dededb}
button:disabled{opacity:.57;cursor:progress}
button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid #075bd8;outline-offset:3px}
svg{display:block;width:1.26rem;height:1.26rem;flex-shrink:0}
h1,h2,p{margin:0}
header,.head,.inline,.line,header>div{display:flex;align-items:center;gap:.7rem;flex-wrap:wrap}
header,.line{justify-content:space-between}
header{margin-bottom:clamp(20px,3vh,36px);padding:1.2rem 0;border-bottom:1px solid var(--rule)}
h1{font-size:clamp(1.7rem,2.1vw,2.2rem);font-weight:620;letter-spacing:-.065em}
.brand{font-size:2rem;width:1em;height:1em;display:grid;grid-template-columns:52% 42%;grid-template-rows:53% 41%;gap:6%}
.brand i{background:currentColor;border-radius:.04em}
.brand i:first-child{grid-row:span 2}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(17rem,21vw,21rem);align-items:start;gap:clamp(1.4rem,3vw,3rem)}
section,aside{min-width:0}
#save{background:#1b1b1b;color:white;min-width:8rem}
#save:hover{background:#414141}
#upload{border:1px solid var(--rule)}
#art{--ts-radius:9px;min-height:80px}
#art>.pane{background:#e6e6e6;padding:0;cursor:zoom-in}
#art>.pane[aria-pressed=true]{cursor:zoom-out}
.dot{position:absolute;bottom:.86rem;right:.86rem;display:grid;place-items:center;width:2.55rem;height:2.55rem;color:#101111;background:#fff;border-radius:50%;box-shadow:0 1px 5px #0001;transform:scale(calc(.91 + .09 * var(--ts-weight,0)));opacity:var(--ts-split,1)}
.dot svg{width:1.4rem;height:1.4rem}
.pane:hover .dot,.pane:focus-visible .dot,.pane[aria-pressed=true] .dot{opacity:1;background:#131414;color:white}
.pane[aria-pressed=true] .dot [data-glyph=plus],.pane:not([aria-pressed=true]) .dot [data-glyph=minus]{display:none}
#art>.pane:focus-visible{outline:3px solid white;outline-offset:-6px;box-shadow:inset 0 0 0 9px #111}
.transport:has(#play[hidden]){display:none}.transport{display:grid;align-items:center;grid-template-columns:auto minmax(0,1fr) auto;gap:1.25rem;margin:1.14rem 0}
#play{padding-inline:.4rem;justify-content:flex-start}
input[type=range]{display:block;width:100%;margin:0;accent-color:#222;cursor:pointer;min-height:36px}
#picture{color:#4d5152;font-size:.95rem;text-decoration:underline;text-underline-offset:.2em}
.note{font-size:.96rem;line-height:1.5;color:#505151}
#info{min-height:1.5em}
h2{font-size:1.25rem;letter-spacing:-.04em;font-weight:600}
aside{display:grid;gap:1.2rem}aside>section+section{padding-top:1.22rem;border-top:1px solid var(--rule)}
.line{gap:.65rem}
.line+.note{margin-top:.65rem}
.inline{gap:4px}
select,#another,.sample,#unfocus{border:1px solid var(--rule);min-height:40px;padding:.4rem .67rem;border-radius:7px;background-color:white}
#another{padding:0;width:2.6rem}
#another:hover,#unfocus:hover{background:#ededeb}
#layouts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem;margin-top:.95rem}
#layouts button{padding:6px;aspect-ratio:1.34;border:1px solid #e1e1dd;background:#fff}#layouts button:hover{border-color:#888}
#layouts [aria-pressed=true]{border-color:#151615;box-shadow:inset 0 0 0 1px}
.map{display:grid;gap:2px;width:100%;height:100%;pointer-events:none}
.map i{background:#9e9f9e;border-radius:1.5px}
[aria-pressed=true] .map i{background:#181818}
.control{display:grid;gap:3px;margin-top:.75rem}
label,output,select,button{font-size:.96rem}
.amount{font-variant-numeric:tabular-nums;color:#555}
#palette{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;margin-top:.9rem}
.sample{position:relative;display:grid;place-items:center;width:100%;border-radius:7px;padding:4px;box-shadow:none}
.sample:after{content:"";position:absolute;inset:4px;background:var(--sample);border-radius:4px}
.sample:hover{border-color:#777}.sample[aria-pressed=true]{border-color:#111;box-shadow:inset 0 0 0 1px}
#crop[hidden], [hidden]{display:none!important}
#texture{display:flex;align-items:center;gap:1rem;flex-wrap:wrap;margin-top:.7rem}
#texture>*{flex:1}
#texture button{min-width:8rem;border:1px solid var(--rule)}
#clear{display:flex;align-items:center;gap:.5rem}
#info:empty{min-height:0}
#finder{display:block;position:relative;max-width:100%;margin:1rem auto 0;padding:0;cursor:crosshair;touch-action:none;overflow:hidden;border:0}
#finder img{display:block;width:100%;height:auto;max-height:12.5rem;user-select:none;pointer-events:none}
#lens{position:absolute;box-shadow:0 0 0 999px #0007,inset 0 0 0 1.5px white;pointer-events:none}
#finder:focus-visible{outline:2px solid #095cc9}
#crop .control{gap:0;margin-top:.4rem}
[aria-busy=true]{cursor:progress}
@media(min-width:55rem){
 .monitor{position:sticky;top:1.5rem}
}
@media(max-width:54.99rem){
 header{padding:.75rem 0;gap:.5rem}
 main{grid-template-columns:100%;gap:1.2rem}
 aside{grid-template-columns:repeat(2,minmax(0,1fr));gap:1.6rem}
 aside>section:nth-child(2){border-top:none;padding-top:0}
 .transport{gap:.65rem;margin:.75rem 0}
}
@media(max-width:38rem){
 header>div{gap:.45rem}
 h1{font-size:1.56rem}.brand{font-size:1.5rem}
 #save{min-width:0}#upload,#save{padding:0 .64rem}
 .act .extra{display:none}
 .dot{width:2.15rem;height:2.15rem;bottom:.57rem;right:.57rem}
 aside{grid-template-columns:100%}
 aside>section:nth-child(2){border-top:1px solid var(--rule);padding-top:1.22rem}
 #layouts button{max-height:4.7rem}
 .note{font-size:.91rem}
}
@media(max-width:21rem){.act svg{display:none}header{justify-content:center}}
@media(forced-colors:active){
 button:not(.pane){border:1px solid ButtonText}
 [aria-pressed=true]{outline:3px solid Highlight;outline-offset:2px}
 .map i,.brand i{background:CanvasText;forced-color-adjust:none}
 .sample:after{forced-color-adjust:none}
}
</style></head>
<body>${headers}
<header>
 <div class="head"><span class="brand" aria-hidden="true"><i></i><i></i><i></i></span><h1>Panels</h1></div>
 <div class="act">
  <button id="upload">${icons.photo}<span>Use<span class="extra"> a</span> photo</span></button>
  <input hidden type="file" id="file" accept="image/png,image/jpeg,image/webp,image/avif">
  <button id="save" disabled>${icons['arrow-down-tray']}<span>Save<span class="extra"> starter</span></span></button>
 </div>
</header>
<main>
 <section class="monitor" aria-label="Preview">
  <div id="art" data-panels></div>
  <div class="transport"><button id="play">${icons.play}<span>Play split</span></button>
   <input type="range" min="0" max="1000" value="1000" id="split" aria-label="Separation">
   <button id="picture">Join</button>
  </div>
  <div class="line"><p class="note">Select a panel to change its crop.</p><p class="note" role="status" id="info"></p></div>
 </section>
 <aside>
  <section>
   <div class="line"><h2>Layout</h2><div class="inline"><select id="count" aria-label="Number of panels">${[3,4,5,6,7,8].map(n=>'<option value="'+n+'">'+n+' panels</option>').join('')}</select><button id="another" aria-label="More layouts" title="More layouts">${icons['arrow-path']}</button></div></div>
   <div id="layouts" aria-label="Layouts" role="group"></div>
   ${slider('gap','Gap',0,40,12)+slider('corner','Corner radius',0,64,10)+slider('pull','Expansion',0,100,74)}
  </section>
  <section id="crop" hidden>
   <div class="line"><h2 id="target">Crop</h2><button id="unfocus">Show all</button></div>
   <button id="finder" aria-label="Crop centre, use arrow keys to move"><img id="scene" alt="" draggable="false"><span id="lens"></span></button>
   ${slider('x','Horizontal',0,100,50)+slider('y','Vertical',0,100,50)+slider('zoom','Zoom',100,500,130)}
  </section>
  <section id="sample">
   <div class="line"><h2>Sample material</h2><select aria-label="Sample shape" id="shape"><option>Loop</option><option>Link</option><option>Wave</option><option>Star</option></select></div>
   <div id="palette"></div>
   <div id="texture"><button id="download" disabled>Save PNG</button></div>
   <p class="note" style="margin-top:.75rem">Your photo stays on this device. The starter includes a working HTML example and a React component.</p>
  </section>
 </aside>
</main>
<template id="field"><span data-field aria-hidden="true"></span><span class="dot">${icons.plus}${icons.minus}</span></template>
<template id="play-label">${icons.play}<span>Play split</span></template>
<template id="pause-label">${icons.pause}<span>Pause</span></template>
<script>${script}</script>
</body></html>\n`;
}

function slider(id,label,min,max,value){
  return '<label class="control"><span class="line">'+label+'<span class="amount" id="range-'+id+'"></span></span><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+value+'"></label>';
}

// The generated file contains only constant markup, verified row data
// and numeric settings. Do not copy the path or metadata of a local image.
export function starter(config,assets){
  const n=config.views.length;
  const {icons,headers,css,runtime,types,component}=assets;
  const setup=JSON.stringify(config.options,null,2);
  const prefix=runtime.replace(/^export /gm,'');
  const controls=icons.plus+icons.minus;
  const fields=config.views.map((v,i)=>'  <button type="button" data-pane data-panel-toggle data-view="'+v.join(',')+'" aria-label="Enlarge view '+(i+1)+'">\n    <span data-field aria-hidden="true"></span>\n    <span class="zoom">'+controls+'</span>\n  </button>');
  const html='<div data-panels class="views">\n'+fields.join('\n')+'\n</div>';
  const look=`.views{
  --ts-picture:url("./field.png");
  --ts-radius:${config.radius}px;
  --ts-grid-gap:${config.options.gap}px;
}
.views [data-pane]{font:inherit;border:0;padding:0;cursor:zoom-in;background:#ebebeb}
.views [aria-pressed=true]{cursor:zoom-out}
.views button .zoom{position:absolute;bottom:.85rem;right:.85rem;display:grid;place-items:center;height:2.5rem;width:2.5rem;background:white;color:#131313;border-radius:50%}
.views [data-glyph]{width:1.35rem}
.views [aria-pressed=true] [data-glyph=plus],.views :not([aria-pressed=true])>.zoom>[data-glyph=minus]{display:none}
.views [data-pane]:focus-visible{outline:3px solid #fff;outline-offset:-5px;box-shadow:inset 0 0 0 8px #111}
`;
  const page='<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n'+
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n'+
    '<title>Picture details</title><link rel="stylesheet" href="panels.css">\n'+
    '<link rel="stylesheet" href="picture.css">\n<style>body{margin:0;padding:3vw}main{max-width:84rem;margin:auto}</style>\n'+
    '<script src="example.js" defer></scr'+'ipt></head>\n<body><main>\n'+headers+html+'\n</main></body></html>\n';
  const example=prefix+'\nconst options='+setup+';\npanels(document.querySelector("[data-panels]"),options);\n';
  const app=`import { PanelGrid } from './PanelGrid';
import './picture.css';

// Replace the numbered labels with the subject of each detail.
// Supply a description for meaningful content outside the decorative layers.
const views=${JSON.stringify(config.views)};
export function Picture(){
  return (
    <PanelGrid className="views" {...${setup}}>
      {views.map((target,i)=>(
        <button key={i} type="button" data-pane="" data-panel-toggle="" data-view={target.join(',')}
          aria-label={'Enlarge view '+(i+1)}>
          <span data-field="" aria-hidden="true" />
          <span className="zoom">${controls.replaceAll('stroke-width','strokeWidth').replaceAll('stroke-linecap','strokeLinecap').replaceAll('stroke-linejoin','strokeLinejoin')}</span>
        </button>
      ))}
    </PanelGrid>
  );
}
`;
  return {'index.html':page,'picture.css':look,'example.js':example,'panels.css':css,'panel-run.mjs':runtime,
    'panel-run.d.mts':types,'PanelGrid.tsx':component,'picture.tsx':app,'icons.txt':assets.notice+'\n',
    'readme.txt':'Open index.html locally. Keep icons.txt with this starter.\n\n'+
    'For React copy picture.tsx, PanelGrid.tsx, both CSS files, panel-run.mjs, its declaration, field.png and icons.txt. Import Picture from picture.tsx.\n\n'+
    'Replace all '+n+' labels with the subject of each view. Name the subject of a meaningful picture in a caption. Keep the pane order in the DOM.\n\n'+
    'To animate the split with scroll, connect the component and use view.seek(t) from 0 to 1. A press takes over. Respect reduced motion.\n'};
}


// Included verbatim in a self-contained, offline editor. Row definitions,
// code and icons come only from the shipped modules.
export function edit(initial,assets){
  const $=s=>document.getElementById(s);
  const el=tag=>document.createElement(tag);
  const wall=$('art'),info=$('info');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const finishes=['Silver','Poppy','Cobalt','Graphite'];
  const colors=['linear-gradient(112deg,#aaaeb6,#fcfcfc 29%,#59606b 68%,#ddd)','#db3c19','#1c32b3','#131416'];
  let {rows,kinds,seed}=initial,views=[];
  let run=0,deck,active=-1,choices=[],folio=0;
  let picture=null,url='',drawId=0,thread=null,material=0,source=null,ratio;

  function options(){
    return {rows,picture:ratio,gap:+$('gap').value,minWidth:134,minHeight:116,pull:+$('pull').value/100,ratio:rows.length===1?2.45:rows.length===2?1.56:1.28};
  }
  function stop(){
    cancelAnimationFrame(run);run=0;
    $('play').replaceChildren($('play-label').content.cloneNode(true));
  }
  function progress(t){
    $('split').value=String(Math.round(t*1000));
    $('picture').textContent=t<.5?'Split':'Join';
  }
  function read(name){
    $('range-'+name).textContent=$(name).value+(['gap','corner'].includes(name)?' px':'%');
  }
  function crop(i){
    active=i;
    $('crop').hidden=i<0;
    if(i<0)return;
    $('finder').hidden=!picture;
    lens();
    $('target').textContent='Panel '+(i+1);
    for(const [j,id] of ['x','y','zoom'].entries()){
      $(id).value=String(Math.round(views[i][j]*100));read(id);
    }
  }
  function select(index){
    stop();progress(1);crop(index);
  }
  function show(keep=false){
    stop();deck?.destroy();
    const opt=options();
    if(!keep){
      crop(-1);
      const chart=sheet(rows,1200,opt),boxes=chart.frame(0);
      const hints=source?locate(source,chart):[];
      wall.replaceChildren();
      views=boxes.map((b,i)=>{
        const target=[(b.x+b.w/2)/chart.width,(b.y+b.h/2)/chart.height];
        const point=hints[i]||[...target.map(u=>Math.round(100*(.12+u*.76))/100),[1.37,1.14,1.65,1.28,1.72,1.24,1.49,1.36][i]];
        const pane=el('button');
        pane.type='button';pane.className='pane';pane.setAttribute('data-pane','');
        pane.setAttribute('data-panel-toggle','');pane.setAttribute('data-view',point.join(','));
        pane.setAttribute('aria-label','Enlarge panel '+(i+1));
        pane.append($('field').content.cloneNode(true));
        wall.append(pane);return point;
      });
      progress(1);
    }
    deck=panels(wall,{...opt,open:+$('split').value/1000,onSelect:select});
    if(active>=0)deck.select(active,true);
    read('gap');read('pull');
    wall.style.setProperty('--ts-radius',$('corner').value+'px');read('corner');
  }
  function library(){
    const n=kinds.length,all=new Map();
    const add=parts=>all.set(parts.join('/'),parts);
    add(rows);
    if([3,4,6,8].includes(n))add(arrangeTiles(kinds,seed,true).rows);
    for(let i=0;i<42&&all.size<12;i++){
      const types=i%3===0?kinds:i<12?kinds.map(()=>'auto'):kinds.map((_,j)=>['tall','short','wide','auto','square'][(i+j*3)%5]);
      add(arrangeTiles(types,(seed+Math.imul(i,1831565813))>>>0).rows);
    }
    choices=Array.from(all.values());folio=0;
    $('another').disabled=choices.length<=4;
    layouts();
  }
  function layouts(){
    $('layouts').replaceChildren();
    for(let i=0;i<Math.min(4,choices.length);i++){
      const index=(folio+i)%choices.length,layout=choices[index];
      const button=el('button'),map=el('span');
      map.className='map';
      map.style.gridTemplateColumns='repeat('+layout[0].length+',1fr)';
      map.style.gridTemplateRows='repeat('+layout.length+',1fr)';
      button.setAttribute('aria-label','Layout '+(index+1));
      button.setAttribute('aria-pressed',String(layout.join()===rows.join()));
      for(const c of new Set(layout.join(''))){
        const line=layout.find(row=>row.includes(c)),top=layout.indexOf(line);
        const cell=el('i');
        cell.style.gridColumn=(line.indexOf(c)+1)+' / '+(line.lastIndexOf(c)+2);
        cell.style.gridRow=(top+1)+' / '+(top+1+layout.filter(row=>row.includes(c)).length);
        map.append(cell);
      }
      button.append(map);
      button.onclick=()=>{
        rows=layout;show();
        for(const b of $('layouts').children)b.setAttribute('aria-pressed',String(b===button));
      };
      $('layouts').append(button);
    }
  }
  function focus(t){
    if(deck.current>=0||!deck.seek(t)){deck.release();crop(-1);deck.seek(t)}
    progress(motion.matches?1:t);
  }
  function sweep(){
    if(run){stop();return}
    deck.release();crop(-1);
    if(motion.matches){focus(1);return}
    const start=performance.now();
    const from=+$('split').value/1000;
    $('play').replaceChildren($('pause-label').content.cloneNode(true));
    function tick(now){
      const t=(now-start)/1830;
      focus(t<.34?from*(1-ease(Math.max(0,t/.34))):ease(Math.max(0,Math.min(1,(t-.48)/.52))));
      if(t<1)run=requestAnimationFrame(tick);else stop();
    }
    run=requestAnimationFrame(tick);
  }
  function reduce(){
    stop();progress(1);
    if(deck.current<0)focus(1);
    $('play').hidden=$('split').hidden=$('picture').hidden=motion.matches;
  }
  $('another').onclick=()=>{folio=(folio+4)%choices.length;layouts()};
  $('count').value=String(kinds.length);
  $('count').onchange=()=>{
    kinds=Array(+$('count').value).fill('auto');
    rows=arrangeTiles(kinds,seed).rows;
    library();show();
  };
  for(const name of ['gap','pull'])$(name).oninput=()=>show(true);
  $('corner').oninput=()=>{read('corner');wall.style.setProperty('--ts-radius',$('corner').value+'px')};
  for(const [k,id]of ['x','y','zoom'].entries())$(id).oninput=()=>{
    if(active<0)return;
    read(id);views[active][k]=+$(id).value/100;
    wall.children[active].setAttribute('data-view',views[active].join(','));
    deck.view(active,views[active]);lens();
  };
  function lens(){
    if(active<0||!wall.clientWidth||!ratio)return;
    const chart=sheet(rows,wall.clientWidth,options());
    const b=chart.frame(1,views.map((v,i)=>Number(i===active)))[active];
    const framing=chart.crop(active,b,1,1,views[active]);
    const ww=chart.artWidth*framing.scale/100,hh=chart.artHeight*framing.scale/100;
    Object.assign($('lens').style,{left:-framing.x/ww+'%',top:-framing.y/hh+'%',width:b.w/ww+'%',height:b.h/hh+'%'});
  }
  function aim(x,y){
    if(active<0)return;
    views[active]=[x,y].map(v=>Math.max(0,Math.min(100,Math.round(v)))/100).concat(views[active][2]);
    for(const [i,name] of ['x','y'].entries()){$(name).value=String(Math.round(views[active][i]*100));read(name)}
    wall.children[active].setAttribute('data-view',views[active].join(','));
    deck.view(active,views[active]);lens();
  }
  function point(e){
    const r=$('scene').getBoundingClientRect();
    aim(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height);
  }
  $('finder').onpointerdown=e=>{
    if(e.isPrimary&&e.button===0){$('finder').setPointerCapture(e.pointerId);point(e)}
  };
  $('finder').onpointermove=e=>{if($('finder').hasPointerCapture(e.pointerId))point(e)};
  $('finder').onclick=e=>{if(!e.detail&&e.pointerType!=='touch')aim(50,50)};
  $('finder').onkeydown=e=>{
    if(active<0)return;
    const step=e.shiftKey?5:1,moves={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
    if(!Object.hasOwn(moves,e.key))return;
    e.preventDefault();
    const [dx,dy]=moves[e.key];
    aim(views[active][0]*100+dx,views[active][1]*100+dy);
  };
  new ResizeObserver(lens).observe(wall);
  $('split').oninput=()=>{stop();focus(+$('split').value/1000)};
  $('play').onclick=sweep;
  $('picture').onclick=()=>{stop();focus(+$('split').value>=500?0:1)};
  $('unfocus').onclick=()=>{
    const item=wall.children[active];deck.select(-1);item?.focus({preventScroll:true});
  };
  motion.addEventListener('change',reduce);
  library();show();reduce();

  function status(text,busy){
    info.textContent=text;
    wall.setAttribute('aria-busy',String(busy));
    $('save').disabled=$('download').disabled=busy||!picture;
  }
  function mark(){
    for(const [i,b] of [...$('palette').children].entries())b.setAttribute('aria-pressed',String(i===material));
  }
  function request(){
    if(thread){thread.terminate();thread=null}
    status('Preparing image…',true);
    return ++drawId;
  }
  function accept(id,canvas,index){
    canvas.toBlob(async data=>{
      if(id!==drawId)return;
      if(!data||data.size>8000000||canvas.width>20*canvas.height||canvas.height>20*canvas.width){status('Try a smaller picture.',false);return}
      const next=URL.createObjectURL(data);
      try{
        const img=new Image();img.src=next;await img.decode();
        if(id!==drawId){URL.revokeObjectURL(next);return}
        if(url)URL.revokeObjectURL(url);
        picture=data;url=next;
        wall.style.setProperty('--ts-picture','url("'+next+'")');
        const oldKind=material;
        material=index;mark();
        ratio=canvas.width/canvas.height;
        $('finder').style.width='min(100%,'+(12.5*ratio)+'rem)';
        $('scene').src=next;
        source=null;
        if(material<0){
          const small=el('canvas'),s=136/Math.max(canvas.width,canvas.height);
          small.width=Math.max(1,Math.round(canvas.width*s));small.height=Math.max(1,Math.round(canvas.height*s));
          const ctx=small.getContext('2d');ctx.drawImage(canvas,0,0,small.width,small.height);
          source=ctx.getImageData(0,0,small.width,small.height);
        }
        show(oldKind>=0&&material>=0);
        if(active>=0)crop(active);
        status('',false);
      }catch{URL.revokeObjectURL(next);if(id===drawId)status('Choose another image.',false)}
    },'image/png');
  }
  async function local(file){
    const id=request();
    try{
      if(file.size>16777216||!['image/png','image/webp','image/jpeg','image/avif'].includes(file.type))throw Error();
      const image=await createImageBitmap(file);
      try{
        if(id!==drawId)return;
        if(!image.width||!image.height||image.width*image.height>42000000)throw Error();
        if(image.width>image.height*19.95||image.height>image.width*19.95)throw Error();
        const canvas=el('canvas'),s=Math.min(1,2400/Math.max(image.width,image.height),Math.sqrt(1610000/(image.width*image.height)));
        canvas.width=Math.max(1,Math.floor(image.width*s));
        canvas.height=Math.max(1,Math.floor(image.height*s));
        canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
        accept(id,canvas,-1);
      }finally{image.close()}
    }catch{if(id===drawId)status('Choose a JPG, WebP, PNG or AVIF under 16 MB and 42 MP.',false)}
  }
  function render(index){
    const id=request();
    const form=$('shape').selectedIndex;
    const pose=[[-.18,.19,-.1],[.12,.14,-.2],[-.44,.15,.4],[-.33,.16,.28]][form];
    const cfg={form,tilt:pose[0],turn:pose[1],bank:pose[2],zoom:form===1?1.12:1,finish:index};
    const done=(pixels,w,h)=>{
      if(id!==drawId)return;
      const canvas=el('canvas');
      canvas.width=w;canvas.height=h;
      canvas.getContext('2d').putImageData(new ImageData(pixels,w,h),0,0);
      accept(id,canvas,index);
    };
    const fallback=()=>{if(id===drawId)done(casting(840,560,cfg),840,560)};
    try{
      const task=new Blob([casting.toString(),'\nonmessage=e=>{const out=casting(1536,1024,e.data);postMessage(out,[out.buffer])}'],{type:'text/javascript'});
      const worker=URL.createObjectURL(task);
      try{thread=new Worker(worker)}finally{URL.revokeObjectURL(worker)}
      thread.onmessage=e=>{
        if(id!==drawId)return;
        thread.terminate();thread=null;
        done(e.data,1536,1024);
      };
      thread.onerror=e=>{e.preventDefault();if(id===drawId){thread?.terminate();thread=null;fallback()}};
      thread.postMessage(cfg);
    }catch{fallback()}
  }
  for(const [i,color] of colors.entries()){
    const b=el('button');b.className='sample';b.title=finishes[i];b.setAttribute('aria-label',finishes[i]);
    b.style.setProperty('--sample',color);b.onclick=()=>render(i);$('palette').append(b);
  }
  $('shape').onchange=()=>render(Math.max(material,0));
  $('upload').onclick=()=>$('file').click();
  $('file').onchange=()=>{const f=$('file').files[0];if(f)local(f);$('file').value=''};
  function save(blob,name){
    const link=el('a'),address=URL.createObjectURL(blob);
    link.href=address;link.download=name;
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(address),30000);
  }
  $('download').onclick=()=>save(picture,'field.png');
  $('save').onclick=async()=>{
    stop();
    const id=drawId,data=picture;
    try{
      const files=starter({views,options:options(),radius:+$('corner').value},assets);
      files['field.png']=new Uint8Array(await data.arrayBuffer());
      if(id!==drawId)return;
      save(bundle(files),'panels.zip');
    }catch{if(id===drawId)status('Could not package this picture. Try a smaller one.',false)}
  };
  mark();render(0);
}
