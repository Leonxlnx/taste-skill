// An illustrated sequence uses two related drawings, never a placeholder
// photograph. The examples below are for chapter.html alone.
import './help.mjs';
import { hash, rotation } from './style-random.mjs';

export const illustrated={
  register:'Print in two inks. Match the layers of one drawing at the centre.',
  frieze:'Join two drawings edge to edge. Trace a journey across them. Keep each complete on phones.',
  cutaway:'Match the outside to a cut through the same subject. Reveal how it works.'
};

export function inkPair({kind,seed,steps,scene},{media,autoScene,chapter,summary,drawn,pool,artSet},runs){
  const given=Object.hasOwn(illustrated,chapter);
  if(!given&&(chapter&&chapter!=='auto'||scene||kind==='software'||!summary||
    !(media==='type'||autoScene&&!media)))return null;
  const pairs=runs.filter(r=>r.group.length===2);
  const known=pairs.filter(r=>r.group[0].bond);
  const view=(group,list)=>group.some(s=>list.includes(s.label));
  const inside=pairs.find(r=>view(r.group,['Technique','Kitchen','Construction','Building','Method',
    ...(steps.some(s=>s.label==='Triage')?['Work']:[])]));
  let mode=chapter;
  if(!given){
    // Missing files are not permission to draw a substitute venue.
    // Ask for evidence of illustration before offering a pair of drawings.
    if(pool||artSet||!known.length&&!inside||
      !/\b(?:illustr(?:at|ier)\w*|drawings?|line art|hand[ -]drawn|screen ?prints?|zeichnungen?|siebdruck\w*)\b/i.test(summary))return;
    const choices=['plain','register','frieze'];
    if(inside)choices.push('cutaway');
    const fit=rotation(choices,drawn);
    mode=fit[hash('ink/'+seed)%fit.length];
  }
  drawn?.add(mode);
  if(mode==='plain')return;
  const options=known.length?known:pairs;
  const prefer=mode==='frieze'?['Crossing','Venue','Service','Day out','Session']:['Set','Moment','Kitchen','Outcome'];
  const row=mode==='cutaway'?inside:options.find(r=>view(r.group,prefer));
  for(const s of (row||options[0]).group)s.linked=true;
  return {chapter:mode,ink:true,thread:illustrated[mode]};
}

const base=`
& {
  display: grid;
  isolation: isolate;
  align-items: center;
  --ti-side: clamp(1.25rem, 5vw, 6rem);
}
& > section { display: contents; }
& :is(.tc-art,.tc-copy) { margin: 0; min-width: 0; box-sizing: border-box; }
& .tc-art { display: grid; place-items: center; grid-template: minmax(0,1fr) / minmax(0,1fr); }
& .tc-art > :is(svg,img) { display: block; width: 100%; height: auto; }
& .tc-copy { padding: clamp(1.5rem,3vw,4rem) var(--ti-side); overflow-wrap: anywhere; }
& .tc-copy h2 { font-size: clamp(1.75rem,3.8vw,5.25rem); max-width: 18ch; margin: 0; line-height: 1.06; text-wrap: balance; }
& .tc-copy p { margin: .85em 0 0; max-width: 36ch; font-size: clamp(1.05rem,1.35vw,1.65rem); line-height: 1.48; }
`;

const layout={
  register:`
& { overflow: clip; grid-template-columns: minmax(0,1fr); }
& .tc-art { grid-area: 2/1; margin-inline: var(--ti-side); }
& .tc-art > :first-child { transform: translate(calc(var(--ti-out,0) * var(--dir,-15%)),calc(var(--ti-out,0) * var(--dy,7%))) rotate(calc(var(--ti-out,0) * var(--angle,-7deg))) scale(calc(1 - .35 * var(--ti-out,0))); }
& section:last-child .tc-art { --dir: 14%; --dy: -4%; --angle: 8deg; }
& section:first-child .tc-copy { grid-area: 1/1; }
& section:last-child .tc-copy { grid-area: 3/1; justify-self: end; }
@media (min-width: 950px) {
  & { grid-template-columns: minmax(0,1fr) 45% minmax(0,1fr); padding-block: 4vw; }
  & .tc-art { grid-area: 1/2; margin-inline: 0; }
  & section:first-child .tc-copy { align-self: start; padding-right: 1.6vw; }
  & section:last-child .tc-copy { grid-area: 1/3; align-self: end; padding-left: 1.6vw; }
  & .tc-copy { position: relative; z-index: 1; }
  & .tc-copy h2 { font-size: clamp(1.75rem,3.2vw,4.5rem); }
}
`,
  frieze:`
& { grid-template-columns: minmax(0,1fr); }
& .tc-art { overflow: clip; }
& [data-tc-line][pathLength="1"] { stroke-dasharray: 1; stroke-dashoffset: var(--ti-out,0); }
@media (min-width: 761px) {
  & { grid-template-columns: repeat(2,minmax(0,1fr)); align-items: start; }
  & .tc-art { grid-row: 1; }
  & .tc-copy { grid-row: 2; padding-block: 4.5vw; }
}
`,
  cutaway:`
& { grid-template-columns: minmax(0,1fr); }
& .tc-art { padding: 1rem var(--ti-side); }
&[data-tc-run] section:last-child .tc-art { clip-path: polygon(0 0,calc(112% - var(--ti-out,0)*112%) 0,calc(100% - var(--ti-out,0)*112%) 100%,0 100%); }
@media (max-width: 800px) {
  &[data-tc-run] .tc-art { grid-area: 2/1; }
  &[data-tc-run] section:first-child .tc-copy { grid-area: 1/1; }
  &[data-tc-run] section:last-child .tc-copy { grid-area: 3/1; }
}
@media (min-width: 801px) {
  & { grid-template-columns: 58% minmax(0,1fr); }
  & .tc-copy { grid-column: 2; padding-inline-start: 4vw; }
  & .tc-art { grid-column: 1; padding-inline: var(--ti-side) 0; }
  &[data-tc-run] .tc-art { grid-row: 1 / 3; position: sticky; top: var(--ti-top,0px); align-self: start; height: calc(100svh - var(--ti-top,0px)); }
  &[data-tc-run] .tc-art > :is(svg,img) { height: 100%; min-height: 0; object-fit: contain; }
  &[data-tc-run] { grid-template-rows: repeat(2, minmax(56svh, auto)); }
  &[data-tc-run] .tc-copy { padding-block: 6svh; align-self: end; }
  &[data-tc-run] section:last-child .tc-copy { align-self: start; }
}
`
};

// Track only the drawing. The copy stays in flow and is never clipped.
function mount(mode){
  if(!('IntersectionObserver' in window&&'ResizeObserver' in window))return;
  const cut=mode==='cutaway';
  for(const root of document.querySelectorAll('[data-taste-chapter="'+mode+'"]')){
    const parts=Array.from(root.children),art=parts.map(p=>p.querySelector(':scope > .tc-art'));
    if(root.hasAttribute('data-tc-mounted')||parts.length!==2||
      parts.some((p,i)=>!art[i]||!p.querySelector(':scope > .tc-copy')||
        art[i].querySelector('a,button,input,select,textarea,[tabindex],[contenteditable],iframe,video[controls],audio[controls]')))continue;
    const reduce=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
    const tiny=matchMedia('(max-height:410px)');
    const on=new AbortController(),opts={passive:true,signal:on.signal};
    let frame=0,live=false,near=true;
    const clamp=x=>Math.max(0,Math.min(x,1));
    function draw(){
      frame=0;
      if(!near||!live)return;
      const h=innerHeight;
      if(!h)return;
      const both=art.map(a=>a.getBoundingClientRect());
      const box=root.getBoundingClientRect();
      art.forEach((a,i)=>{
        const b=both[i],c=b.top+Math.min(b.height,h)/2;
        let x;
        if(cut)x=.5+(h/2-box.top-box.height/2)/Math.max(h*.6,box.height-h);
        else if(mode==='register')x=(h*.91-c)/(h*.44);
        else{
          x=(h*.82-c)/(h*.5);
          if(Math.abs(both[0].top-both[1].top)<2)x=x*2-i;
        }
        x=clamp(x);
        a.style.setProperty('--ti-out',String(1-(cut?x:x*x*(3-2*x))));
      });
    }
    function queue(){if(live&&near&&!frame)frame=requestAnimationFrame(draw)}
    function setup(){
      live=!reduce.matches&&!tiny.matches&&(!cut||CSS.supports('clip-path','polygon(0 0, 0 0, 0 0)'));
      root.toggleAttribute('data-tc-run',live);
      if(!live)for(const a of art)a.style.removeProperty('--ti-out');
      queue();
    }
    const io=new IntersectionObserver(x=>{near=x.at(-1).isIntersecting;queue()},{rootMargin:'80% 0px'});
    const ro=new ResizeObserver(queue);
    io.observe(root);ro.observe(root);
    for(const a of art)ro.observe(a);
    document.addEventListener('scroll',queue,{...opts,capture:true});
    window.addEventListener('resize',queue,opts);
    for(const q of [reduce,tiny])q.addEventListener('change',setup,opts);
    root.setAttribute('data-tc-mounted','');
    root.addEventListener('taste:detach',e=>{
      if(e.target!==root)return;
      on.abort();io.disconnect();ro.disconnect();cancelAnimationFrame(frame);
      root.removeAttribute('data-tc-mounted');root.removeAttribute('data-tc-run');
      for(const a of art)a.style.removeProperty('--ti-out');
    },opts);
    setup();
  }
}


// Illustrations for the isolated preview. No example artwork or words
// enter a page through the template.
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path=(d,c)=>`<path fill="${c}" d="${d}"/>`;
function fruit(i){
  const ink='#222941',paper='#fff0d3';
  if(!i)return path('M350 168C406 141 526 213 548 311Q576 423 491 527C405 633 201 635 115 498C44 387 92 233 218 185Q278 159 350 168Z','#fa4925')+
    path('M126 332Q149 234 242 215Q177 252 126 332',paper);
  return path('M336 193Q356 75 481 39L498 63Q364 105 352 199L380 213Q348 232 297 218L312 198L273 186L312 180L310 152ZM360 124Q271 -27 63 104Q190 181 360 124M371 125Q507 33 587 173Q450 204 371 125',ink)+
    path('M345 121L104 102Q260 98 345 121M376 126L559 158Q464 132 376 126',paper)+
    repeat(35,j=>{
      const a=j*.035+.16,x=315+208*Math.cos(a),y=383+188*Math.sin(a);
      return path(`M${x|0} ${y|0}q-15 0 -${(j*13%50)+18} -${(j%4)*3+4}q20 13 ${(j*13%50)+18} ${(j%4)*3+4}`,ink);
    })+repeat(14,j=>repeat(10-j/2,k=>circle(105+8*k+1.6*(j-7)**2,354+j*12-k*4,2.4-k*.18,paper)));
}
function street(i){
  const sky='#11214b',deep='#0b1434',wall='#285493',lit='#ffcc73';
  return path('M0 0h640v440H0Z',sky)+
    repeat(22,k=>circle((k*131+63)%640,20+k*73%152,k%2+1,'#c9dded'))+(i?circle(446,75,42,lit):'')+
    path(i?'M0 195L140 90L500 237L640 178V440H0Z':'M0 143L210 188L468 123L640 195V440H0Z','#1d376b')+
    repeat(10,j=>{
      const x=j*64,y=151+((j+i)*71)%108;
      return path(`M${x} 405V${y}l34 -30 30 30V405`,j%3===0?deep:wall)+
        repeat(8,k=>path(`M${x+15+k%2*21} ${y+8+(k>>1)*27}h10v16h-10`,(k+j)%5?sky:lit));
    })+
    (i?path('M279 392V242l100 -58v58l100 -58v58l100 -58v208Z',deep)+
      repeat(12,j=>path(`M${299+j*22} 257h16v47h-16Z`,j%3?lit:wall)):
      path('M101 375V210H165V129L202 63L239 129V210H302V375Z',deep)+
      circle(202,171,29,lit)+path('M199 148h6v25l-9 14 -5 -4 8 -13Z',deep)+
      repeat(4,k=>path(`M${118+45*k} 308v-43a16 16 0 0 1 32 0v43Z`,lit)))+
    path('M0 330Q320 309 640 330V440H0Z',deep)+
    [0,1].map(n=>`<path d="${i?'M0 376C114 376 230 308 438 362':'M200 351C363 411 481 376 640 376'}" fill="none" stroke="${n?lit:'#fb6b36'}" stroke-width="${n?21:8}" pathLength="1" ${n?'style="stroke-dasharray:.001 2;stroke-dashoffset:calc(var(--ti-out,0) - 1);stroke-linecap:round;opacity:clamp(0,calc((.5 - abs(.5 - var(--ti-out,0))) * 40),1)"':'data-tc-line'}/>`).join('')+
    circle(i?438:200,i?362:351,14,lit);
}
function dial(i){
  const blue='#102533',gold='#deac54',steel='#91958d',cream='#f8edd0';
  const ticks=(n,d,c)=>repeat(n,j=>`<path fill="${c}" transform="rotate(${j*360/n})" d="${d}"/>`);
  // Common pitch. Turn touching wheels in opposite directions and keep
  // a tooth aligned with the next gap at every point in the reveal.
  const wheels=[];
  function wheel(x,y,n,parent){
    const r=2*n,source=wheels[parent];
    let angle=0,spin=45;
    if(source){
      const theta=Math.atan2(y-source.y,x-source.x)*180/Math.PI+90;
      angle=theta+180+((theta-source.angle)*source.n-180)/n;
      spin=-source.spin*source.n/n;
    }
    wheels.push({x,y,n,angle,spin});
    return `<g transform="translate(${x} ${y}) rotate(${angle})"><g style="transform:rotate(calc(var(--ti-out,0) * ${spin}deg))">`+
      ticks(n,`M-3 -${r-4}l.9 -7h4.2l.9 7Z`,gold)+circle(0,0,r-3,gold)+circle(0,0,r-6,cream)+circle(0,0,r-10,blue)+
      ticks(6,`M-4 0h8L3 -${r-8}h-6Z`,gold)+circle(0,0,14,gold)+circle(0,0,9,cream)+circle(0,0,6,'#a12818')+'</g></g>';
  }
  return '<g transform="translate(320 320)">'+path('M-115 -320h230v640h-230Z',blue)+
    path('M-137 -281H137L174 -95V95L137 281H-137L-174 95V-95ZM216 -33h56v66h-56Z',steel)+
    repeat(8,k=>path(`M234 ${k*8-30}h38v3h-38Z`,cream))+
    [249,246,240,228,224,220,212,208].map((r,j)=>circle(0,0,r,[blue,steel,cream,steel,blue,steel,cream,blue][j])).join('')+
    (i?wheel(0,-90,51)+wheel(-104,50,36,0)+wheel(46,98,43,1)+wheel(146,8,24,2)+wheel(-157,-46,19,1)+wheel(-66,149,17,1):
      ticks(60,'M-1 -197h2v10h-2Z',cream)+ticks(12,'M-5 -195h10v32h-10Z',cream)+circle(0,0,147,steel)+circle(0,0,146,blue)+
      path('M-106 -61L-95 -78L0 -12L114 -112L123 -102L8 10H-7Z',cream)+
      path('M-23 42L88 -158L-14 46Z','#ff5422')+circle(0,0,13,gold)+circle(0,0,6,blue))+'</g>';
}


export function drawingFiles(mode,preview){
  const [paper,title,draw,labels,guide]={
    register:['#fff0d3','Printmaking workshop',fruit,[
      ['Start with orange','Pull the ink across the screen. Let the first layer dry.'],
      ['Print the leaves','Line up the second screen so the stem meets the fruit.']
    ],'Use two transparent layers with matching viewBox values. Keep all copy outside.'],
    frieze:['#eff1ff','Friday night at the print studio',street,[
      ['Meet at the station','The tram leaves the clock tower at 7\u00a0pm.'],
      ['The foundry stop','Look for the row of yellow windows opposite the stop.']
    ],'Use two SVGs of equal proportions. Mark one stroke per drawing with data-tc-line and pathLength="1".'],
    cutaway:['#e8e5de','How a watch works',dial,[
      ['The minute hand','One turn of the long hand takes an hour. The short hand takes twelve.'],
      ['The gear train','When two wheels mesh, the one with fewer teeth turns faster.']
    ],'Match outside and inside in one viewBox. Align edges. Set --ti-top to the header height. Keep both views opaque.']
  }[mode];
  const body=demo=>'<div data-taste-chapter="'+mode+'">\n'+labels.map(([t,p],i)=>{
    const drawing=demo?`<svg viewBox="0 0 640 ${mode==='frieze'?440:640}" aria-hidden="true">${draw(i)}</svg>`:'<!-- Inline illustration -->';
    return `  <section>
    <div class="tc-art">${drawing}</div>
    <div class="tc-copy">${demo?'<h2>'+t+'</h2><p>'+p+'</p>':'<!-- Explain only what changes -->'}</div>
  </section>`;
  }).join('\n')+'\n</div>\n';
  const selector='[data-taste-chapter="'+mode+'"]';
  return {
    'chapter.css':(base+layout[mode]).replaceAll('&',selector),
    'chapter.js':`'use strict';\n(${mount})('${mode}');\n`,
    'chapter-template.html':'<!-- Link chapter.css and defer chapter.js once. Use two sections. '+guide+' -->\n'+body(false),
    'chapter.html':preview(mode,{
      intro:title,close:mode==='cutaway'?'Illustrative movement':'Illustration study',
      style:`body{color:#171c29;background:${paper}}main>p{padding-block:22svh}main>p:last-child{padding-bottom:50svh}`
    },body(true))
  };
}
