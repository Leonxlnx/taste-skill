// Build only the local study and reusable motion source. All words in
// the study come from the catalogue. It never needs a customer's assets.
import './help.mjs';
import { editorHead } from './editor-head.mjs';

// Each plate occupies its own plane, the size of the picture area.
// Coordinates stay relative to that area, even on a live resize.
// x, y, scale, pitch, yaw, roll, depth, then four inset percentages.
function compose(key,i,n,lead,narrow) {
  const sin=Math.sin,cos=Math.cos,pi=Math.PI;
  const rank=(i-lead+n)%n;
  const d=rank>n/2?rank-n:rank;
  const index=i-(n-1)/2;
  const t=n===1?0:index/(n-1);
  const a=2*pi*rank/n-pi/2;
  const cols=Math.max(1,Math.round(Math.sqrt(n*(narrow ? .75 : 1.3))));
  const rows=Math.ceil(n/cols);
  const size=1/Math.max(cols,rows);
  const row=Math.floor(i/cols);
  const x=100*((i%cols+.5-Math.min(cols,n-row*cols)/2)/cols),y=100*((row+.5)/rows-.5);
  const primary=d===0;
  if(n===1){
    if(['window','scan','compare','edge','reveal','trace','mark','diff'].includes(key)){
      const rect=key==='edge'?[0,5,0,9]:key==='scan'?[7,12,8,7]:[10,12,10,12];
      return [0,0,key==='window'?1.25:1,0,0,0,0,...rect];
    }
    if(['pair','fan','branch','strip','stack','grid','proof','measure','matrix','title','pull','dock','change','lift','align','contact','recap','repeat','wall'].includes(key))
      return [0,0,['dock','measure','pull','proof'].includes(key) ? .52 : .9];
  }
  const off=(sign=1)=>[105*sign,0,.7];
  switch(key){
  case 'contact': return [x,y,size*.93,0,0,(i%3-1)*1.6];
  case 'matrix': return [x,y,size*.994];
  case 'repeat': return [x*.88,y*.88,size*.8,0,0,90*(i%4)];
  case 'wall': {
    const arc=x*.019;
    return [sin(arc)*53,y*.91,size*.99,-y/4,-x*.9,0,(cos(arc)-1)*52-y*.08];
  }
  case 'grid':
    if(n===1)return [0,0,.94];
    if(primary)return [-17,0,.96,0,0,0,0,0,18,0,18];
    return [32,((rank-.5)/(n-1)-.5)*94,Math.min(.31,.9/(n-1))];
  case 'stack': return [t*9,rank*-2.3,.77,7,0,d*4,-rank*2];
  case 'fan': return [sin(t*1.94)*42,(1-cos(t*1.94))*40-6,.5,-6,0,t*65,-rank*.9];
  case 'strip': return [d*46,0,.44,0,d*-14,0,-Math.abs(d)*4];
  case 'pair':
    if(n===1)return [0,0,.89];
    if(rank>1)return off(rank%2?1:-1);
    return narrow?[0,rank?25:-25,.96,0,0,0,0,25,0,25,0]:
      [rank?25:-25,0,.96,0,0,0,0,0,25,0,25];
  case 'hinge': return primary?[-14,0,.68,0,38,-1,7]:
    rank===1?[23,0,.57,0,-38,0,3]:[24,0,.57,0,-38,0,3-rank];
  case 'turn': return [t*18,0,.74,-14,31,0,index*2];
  case 'turntable': return [t*-14,4,.72,8,-41,0,index*2];
  case 'rotate': return [t*20,0,.68,42,0,-39,index*3];
  case 'bank': return [t*75,t*46,.72,24,-33,-29,index*7];
  case 'float': return [t*-21,t*18,1.22+t*.24,0,0,0,index*3];
  case 'explode': return [t*(narrow?32:74),t*(narrow?-78:-47),.62,28,33,1,index*6];
  case 'branch': return [cos(a)*32,sin(a)*32,.38,0,0,0];
  case 'lift': return primary?[0,-6,.74,9,-12,-6,13]:[x*.86,y*.86,size*.78,0,9,0,-12];
  case 'split': case 'diff': case 'offset': {
    const unit=100/n;
    return [key==='split'?t*23:key==='offset'?t*14:0,key==='offset'?t*-22:0,
      key==='diff'?1:.86,key==='offset'?12:0,0,0,0,0,100-unit*(i+1),0,unit*i];
  }
  case 'align': return [x,y,size,0,0,0,0,6,6,6,6];
  case 'window': return primary?[0,0,1.18,0,0,0,1,16,24,16,24]:[0,0,.93,0,0,0,-rank*2];
  case 'scan': return primary?[0,0,1,0,0,0,1,0,29,0,40]:[0,0,1,0,0,0,-rank];
  case 'edge': return primary?[26,0,1.1,0,0,0,1,0,0,0,8]:[0,0,1,0,0,0,-rank];
  case 'compare': return primary?[0,0,1,0,0,0,1,0,50]:rank===1?[0,0,1,0,0,0,0,0,0,0,50]:off();
  case 'reveal': return primary?[0,0,1,0,0,0,1,75,0,0,0]:[0,0,1,0,0,0,-rank];
  case 'match': return [0,0,1,0,0,0,rank===1?1:-rank];
  case 'measure': return [x*.8,y*.7,size*.64];
  case 'trace': return [t*80,sin(t*6)*22,.36];
  case 'mark': return primary?[10,10,.63,0,0,0,6]:[x*.8-10,y*.8-10,size*.7];
  case 'invert': return [0,0,.91,0,0,180,(n-rank)*.2];
  case 'outline': return [t*58,0,.45,0,-48,0,-rank];
  case 'fill': return [0,0,1.18,0,0,0,index*.15];
  case 'isolate': return primary?[0,0,.78]:[x*.64,d>0?62:-62,.28];
  case 'crop': case 'inspect': return primary?[0,0,key==='crop'?1.65:1.28,0,0,0,4]:off(Math.sign(d));
  case 'dock': return primary?[narrow?0:28,24,.34]:[0,76,.32];
  case 'poster': case 'frame': return primary?[0,0,key==='poster' ? .9 : .7]:off(Math.sign(d));
  case 'shadow': return [t*30,14,.77,58,-8,32,index*5];
  case 'title': return [x,y*.68,size*1.14,0,0,-8,index];
  case 'pull': return [x*.93,y*.93,size*.86];
  case 'horizon': return [0,t*33,.95,0,0,0,-rank*2,22,0,22,0];
  case 'enter': return [t*65,9,.55,-24,24,0,-rank*4];
  case 'rewind': return [t*-64,t*-27,.52,0,-22,0,-rank*3];
  case 'change': return [t*-72,0,.51,0,0,0,-rank*4];
  case 'resolve': return [0,-t*12,.73,0,0,0,-rank*3];
  case 'recap': return [x*.75,y*.75,size*.69,12,0,0];
  case 'result': return [0,0,.94,0,0,0,-rank*2];
  case 'proof': return [t*71,0,.32,0,-4,0,-rank*4];
  case 'print': return [0,0,.85,0,0,-6,-rank*2];
  default: return [0,0,1,0,0,0,-rank*2];
  }
}

function stage(host,manual=false) {
  const panel=host.querySelector(':scope > [data-ts-planes]');
  const plates=panel?[...panel.children]:[];
  const steps=[...host.querySelectorAll(':scope > [data-ts-stops] > *')];
  const order=(host.dataset.tsTrack||'').trim().split(/\s+/);
  const empty=()=>{};
  if(!window.matchMedia||!window.ResizeObserver||!window.IntersectionObserver||!window.MutationObserver)return {seek:empty,destroy:empty};
  const reduce=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), (max-height: 23em)');
  if(!plates.length||!order[0]||typeof reduce.addEventListener!=='function'||panel.querySelector('button,a,input,select,textarea,[tabindex],[contenteditable],iframe,summary,[controls],object,embed'))
    return {seek:empty,destroy:empty};

  const count=plates.length;
  if(!plates.every(plate=>plate.style))return {seek:empty,destroy:empty};
  const clear=()=>{
    host.removeAttribute('data-ts-live');
    host.removeAttribute('data-ts-at');
    panel.style.removeProperty('--ts-depth');
    for(const {style} of plates){
      style.removeProperty('--ts-pose');
      style.removeProperty('--ts-cut');
    }
  };
  let frame=0,dead=false,visible=true,start=0,last=0,pinned=false,inset=0;
  let cache,poses,origin,previous=-1,lead=-1,progress=0;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=t=>t*t*(3-2*t);
  function seek(p,time=performance.now()){
    if(dead||!Number.isFinite(p))return;
    progress=clamp(p);
    if(reduce.matches)return;
    const pick=Math.min(count-1,Math.max(0,parseInt(host.dataset.tsLead,10)||0));
    if(pick!==lead){
      origin=poses;
      start=time;
      lead=pick;
      cache=null;
    }
    const pos=progress*(order.length-1);
    const from=Math.floor(pos),to=Math.min(from+1,order.length-1);
    const next=pos-from>.5?to:from;
    const duration=origin?clamp((time-start)/520):1;
    const moving=duration<1;
    if(!cache){
      const width=panel.clientWidth;
      const narrow=width<panel.clientHeight;
      panel.style.setProperty('--ts-depth',Math.round(Math.max(320,width)*1.9)+'px');
      cache=order.map(word=>plates.map((_,i)=>compose(word==='return'?order[0]:word,i,count,lead,narrow)));
    }else if(!moving&&!origin&&last===p)return;
    last=p;

    poses=plates.map((plate,i)=>{
      const left=cache[from][i],right=cache[to][i];
      const delay=count>1 ? .15*i/(count-1):0;
      const amount=ease(clamp((pos-from-delay-.04)/.76));
      const parts=Array.from({length:11},(_,k)=>{
        const x=left[k]||0,y=right[k]||0;
        const value=x+amount*(y-x);
        return moving?origin[i][k]+ease(duration)*(value-origin[i][k]):value;
      });
      const [x,y,s,a,b,c,z,t,r,f,l]=parts.map(v=>+v.toFixed(4));
      plate.style.setProperty('--ts-pose','translate3d('+x+'%, '+y+'%, calc(var(--ts-depth) * '+(z/190)+')) rotateX('+a+'deg) rotateY('+b+'deg) rotateZ('+c+'deg) scale('+s+')');
      plate.style.setProperty('--ts-cut',t||r||f||l?'inset('+[t,r,f,l].join('% ')+'%)':'none');
      return parts;
    });
    host.dispatchEvent(new CustomEvent('taste:frame',{detail:{progress,from:order[from],to:order[to],mix:pos-from,lead}}));
    if(moving)schedule();
    else origin=null;
    if(next!==previous){
      previous=next;
      host.dataset.tsAt=order[next];
      host.dispatchEvent(new CustomEvent('taste:step',{detail:{index:next,key:order[next]}}));
    }
  }

  function tick(time){
    frame=0;
    if(dead||!visible||reduce.matches)return;
    if(manual)return seek(progress,time);
    const center=innerHeight/2;
    if(pinned&&steps.length>1){
      const mid=steps.map(s=>{const r=s.getBoundingClientRect();return r.top+r.height/2});
      const index=mid.findIndex(y=>y>center);
      seek(index<0?1:index===0?0:
        (index-1+(center-mid[index-1])/Math.max(1,mid[index]-mid[index-1]))/(mid.length-1),time);
    }else{
      const r=panel.getBoundingClientRect();
      const rail=pinned&&!steps.length?host.offsetHeight-panel.offsetHeight:0;
      const span=rail>0?rail*.84:Math.max(innerHeight*.16,innerHeight*.76-r.height);
      // Reach both endpoints even at the top and bottom of the document.
      const start=scrollY+(rail>0?host.getBoundingClientRect().top-inset+rail*.08:r.top+(r.height-span)/2-center);
      const left=Math.max(0,start);
      const end=Math.min(document.documentElement.scrollHeight-innerHeight,start+span);
      seek(end>left?(scrollY-left)/(end-left):.5+(center-r.top-r.height/2)/span,time);
    }
  }
  function schedule(){
    if(!frame&&!dead&&visible&&!reduce.matches)frame=requestAnimationFrame(tick);
  }
  function resize(){
    cache=null;
    if(reduce.matches){
      clear();previous=lead=-1;poses=origin=null;
    }else{
      host.dataset.tsLive='';
      // A sticky plane cannot follow the page through an intermediate scrollport.
      let hold=!manual&&order.length>1&&!steps.length&&panel.offsetHeight>innerHeight*.42;
      for(let n=host;hold&&n&&n!==document.body;n=n.parentElement)
        hold=/^(visible|clip)$/.test(getComputedStyle(n).overflowY);
      if(hold)host.dataset.tsLive='hold';
      const style=getComputedStyle(panel);
      pinned=style.position==='sticky';
      inset=parseFloat(style.top)||0;
      schedule();
    }
  }
  const abort=new AbortController();
  const options={passive:true,signal:abort.signal};
  reduce.addEventListener('change',resize,options);
  if(!manual)document.addEventListener('scroll',schedule,{...options,capture:true});
  for(const name of ['resize','pageshow'])window.addEventListener(name,resize,options);
  // A change in the available height can add or remove the sticky run
  // on the observed track itself. Commit after the current layout pass.
  let measure=0;
  const observer=new ResizeObserver(()=>{
    if(!measure)measure=requestAnimationFrame(()=>{measure=0;if(!dead)resize()});
  });
  [host,panel,...steps].forEach(n=>observer.observe(n));
  const selection=new MutationObserver(schedule);
  selection.observe(host,{attributes:true,attributeFilter:['data-ts-lead']});
  const watch=new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting;
    if(visible)schedule();
  },{rootMargin:'40% 0px'});
  watch.observe(host);
  resize();
  if(frame){cancelAnimationFrame(frame);tick(performance.now())}
  return {seek(p){seek(p)},destroy(){
    dead=true;
    abort.abort();
    observer.disconnect();selection.disconnect();watch.disconnect();
    cancelAnimationFrame(measure);
    cancelAnimationFrame(frame);
    clear();
  }};
}

const styles=`:where([data-ts-track]) { min-inline-size:0; isolation:isolate; }
:where([data-ts-planes]) {
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(min(11rem,100%),1fr));
  grid-auto-rows:minmax(0,1fr);
  min-inline-size:0; overflow:clip;
  aspect-ratio:var(--ts-ratio, 4/3);
}
:where([data-ts-planes] > *) { min-inline-size:0; min-block-size:0; margin:0; }
[data-ts-track]:not([data-ts-live]) > [data-ts-planes] { overflow:visible; }
@media (prefers-reduced-motion:reduce),(forced-colors:active),(max-height:23em) {
  [data-ts-planes] { aspect-ratio:auto; grid-auto-rows:auto; }
  [data-ts-planes] > * { aspect-ratio:var(--ts-ratio,4/3); }
}
:where([data-ts-planes] img, [data-ts-planes] svg, [data-ts-planes] video) {
  display:block; inline-size:100%; block-size:100%; object-fit:cover;
}
[data-ts-live] > [data-ts-planes] {
  display:block; position:relative;
  perspective:var(--ts-depth);
  transform-style:preserve-3d;
}
[data-ts-live] > [data-ts-planes] > * {
  position:absolute; inset:0; margin:0;
  transform:var(--ts-pose); clip-path:var(--ts-cut);
}
[data-ts-live=hold] > [data-ts-planes] {
  position:sticky; top:var(--ts-top,12svh); max-height:76svh; width:100%;
}
[data-ts-live=hold]::after { content:''; display:block; height:var(--ts-run,64svh); }
:where([data-ts-track]:has(> [data-ts-stops])) {
  display:grid;
  grid-template-columns:minmax(0,1.55fr) minmax(16rem,1fr);
  column-gap:var(--ts-gap,5vw);
}
:where([data-ts-stops]) { min-inline-size:0; }
:where([data-ts-stops] > *) { padding-block:var(--ts-space, 4rem); }
@media (min-width:48.01em) and (min-height:23.1em) and (prefers-reduced-motion:no-preference) and (forced-colors:none) {
  [data-ts-live]:has(> [data-ts-stops]) > [data-ts-planes] {
    position:sticky; top:var(--ts-top,12svh);
  }
  :where([data-ts-track]:has(> [data-ts-stops]) > [data-ts-planes]) { align-self:start; max-block-size:76svh; width:100%; }
  :where([data-ts-stops] > *) { min-block-size:60svh; align-content:center; box-sizing:border-box; }
}
@media (max-width:48em) {
  :where([data-ts-track]:has(> [data-ts-stops])) { display:block; }
}
`;

const react=`'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { stage } from './stage-run.mjs';
import './stage.css';

// Use a few adjacent moves per track. Key the component by asset set
// when replacing the plates. Keep user controls in the stops.
export function Stage({path, art, lead=0, children, className}:{
  path:string; art:ReactNode[]; lead?:number; children?:ReactNode; className?:string;
}){
  const host=useRef<HTMLDivElement>(null);
  const hasStops=!!children;
  useEffect(()=>{
    const track=stage(host.current!);
    return track.destroy;
  },[path,art.length,hasStops]);
  return <div ref={host} className={className} data-ts-track={path} data-ts-lead={lead}>
    <div data-ts-planes="">{art.map((item,i)=><div key={i}>{item}</div>)}</div>
    {hasStops && <div data-ts-stops="">{children}</div>}
  </div>;
}
`;

const types=`export function stage(host:HTMLElement, manual?:boolean): {
  seek(progress:number):void;
  destroy():void;
};
`;

function scrub(){
  const item=document.querySelector('[data-ts-track]');
  const input=document.querySelector('input'),pick=document.querySelector('select');
  const label=document.querySelector('output');
  const words=item.dataset.tsTrack.split(' ');
  function read(){
    const at=Math.round(Number(input.value));
    input.setAttribute('aria-valuetext',words[at]);
    label.value=words[at];
  }
  const motion=stage(item,true);
  input.addEventListener('input',()=>{
    read();
    motion.seek(input.value/input.max);
  });
  pick.addEventListener('change',()=>{item.dataset.tsLead=pick.value});
  read();
}

// A private motion study. Geometric plates keep example copy and
// illustrations out of client work. No request or input data in markup.
function study(order,source) {
  if(!Array.isArray(order)||order.length<2||order.length>15||order.some(key=>typeof key!=='string'||!/^[a-z]+$/.test(key)))throw Error('Use built-in stage names.');
  const script=(source+'\n('+scrub+')();').replace(/\r\n?/g,'\n');
  const plates=Array.from({length:5},(_,i)=>{
    const ink=['#22222a','#fcf8f2','#22222a','#df3450','#fcf8f2'][i];
    const paper=['#efe99f','#3030bb','#f6f0ee','#1d1b1f','#df3450'][i];
    const marks=Array.from({length:20},(_,j)=>{
      const r=10+j*10;
      return [
        '<circle fill="none" stroke="'+ink+'" stroke-width="5" cx="320" cy="240" r="'+r+'"/>',
        '<rect transform="rotate('+j*9+' 320 240)" x="312" y="38" width="16" height="404" rx="8"/>',
        '<ellipse cx="320" cy="240" rx="96" ry="206" fill="none" stroke="'+ink+'" stroke-width="4" transform="rotate('+j*9+' 320 240)"/>',
        '<rect x="'+(80+j*24)+'" y="'+(240-r)+'" width="15" height="'+2*r+'"/>',
        '<circle cx="'+(100+j*23)+'" cy="'+(240+100*Math.sin(j/3))+'" r="'+(j+4)+'"/>'
      ][i];
    }).join('');
    return '<div><svg aria-hidden="true" viewBox="0 0 640 480" fill="'+ink+'"><path fill="'+paper+'" d="M0 0H640V480H0Z"/>'+marks+'</svg></div>';
  }).join('');
  return editorHead(script)+`
<title>Motion study</title>
<style>
${styles}
body{margin:0 auto;width:min(90vw,95svh);font:1rem/1.5 system-ui;color:#19191b;background:#f7f7f6}
header,.scrub{display:flex;align-items:center;justify-content:space-between;gap:1em;padding-block:1em}
section{background:#e5e5e3}
input{width:100%;margin:0;accent-color:currentColor}
output{text-transform:capitalize;font-weight:650}
select{font:inherit;padding:.45em}
pre{white-space:pre-wrap;overflow-wrap:anywhere}
@media (prefers-reduced-motion:reduce),(forced-colors:active),(max-height:23em){.scrub{display:none}}
</style></head>
<body><header>Motion study <span>Private</span></header>
<section data-ts-track="${order.join(' ')}"><div data-ts-planes>${plates}</div></section>
<div class="scrub"><input type="range" min="0" max="${order.length-1}" step=".01" value="0" aria-label="Position"><output></output>
<select aria-label="Subject">${Array.from({length:5},(_,i)=>'<option value="'+i+'">Print '+(i+1)+'</option>').join('')}</select></div>
<p>Try 2–3 moves with your own art. Keep the selection. Build real actions.</p>
<details><summary>Wire it up</summary><pre>&lt;Stage path="${order.slice(0,3).join(' ')}" art={views} lead={index}&gt;
  {chapters}
&lt;/Stage&gt;</pre><p>Use React elements. Chapters optional. For tall solo tracks adjust --ts-top and --ts-run.</p>
<pre>&lt;section data-ts-track="${order.slice(-3).join(' ')}" data-ts-lead="0"&gt;
  &lt;div data-ts-planes&gt;...layers...&lt;/div&gt;
  &lt;div data-ts-stops&gt;...chapters...&lt;/div&gt;
&lt;/section&gt;</pre>
<p>Link stage.css. Import { stage } from './stage-run.mjs'. Use const run=stage(section), then run.destroy() before removal. For a timeline pass true and use run.seek(0…1). Keep controls outside.</p>
<p>Read event.detail on the host. taste:frame gives progress, from, to, mix, lead. taste:step gives index and key. Provide a still.</p></details>
<script>${script}</script>
</body></html>`;
}

export function stageFiles(score) {
  if(!score?.show)return;
  const source=(compose+'\n'+stage+'\n').replace(/\r\n?/g,'\n');
  return {
    'stage-run.mjs':source+'export { stage };\n',
    'stage-run.d.mts':types,
    'Stage.tsx':react,
    'stage.css':styles,
    'stage.html':study(score.keys,source)
  };
}
