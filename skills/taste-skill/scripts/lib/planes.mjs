// Carry a set of related fields from one readable document to another.
import './help.mjs';

export const planesCue='Move 2–4 short values from a source to a result. Mark the matching text in both with data-tc-value. Leave the rest behind.';
export function planesMatch(summary){
  return /\b(extract\w*|convert\w*|pars(?:e|ing)|transform\w*|scrap(?:e|ing)|structured|extrahier\w*|umwandel\w*|strukturier\w*)\b/i.test(summary)&&
    /\b(fields?|records?|json|markdown|addresses|invoices?|document\w*|formats?|data|felder?|datensätze|daten|dokument\w*|rechnungen?)\b/i.test(summary);
}

function planes(){
  if(!('IntersectionObserver' in window&&'ResizeObserver' in window&&'AbortController' in window))return;
  const flat=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print, (max-height: 479px)');
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ramp=x=>{x=clamp(x);return x*x*(3-2*x)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const box=el=>el.getBoundingClientRect();
  for(const root of document.querySelectorAll('[data-taste-chapter="planes"]')){
    const parts=Array.from(root.children),art=parts.map(s=>s.querySelector(':scope > .tc-art'));
    if(root.hasAttribute('data-tc-mounted')||parts.length!==2||
       parts.some((s,i)=>s.tagName!=='SECTION'||!art[i]))continue;
    const controller=new AbortController(),opts={passive:true,signal:controller.signal};
    let frame=0,dirty=true,live=false,near=true,last;
    let pages,items,span,W,H,wide,center,strip,header;
    const bridge=document.createElement('div');
    bridge.setAttribute('aria-hidden','true');
    bridge.className='tc-bridge';
    function reset(){
      for(const page of art){
        page.style.removeProperty('--tp-frame');
        page.style.removeProperty('--tp-shade');
      }
      root.removeAttribute('data-tc-run');
      bridge.remove();
      bridge.replaceChildren();
      live=false;
    }
    function layout(){
      reset();
      dirty=false;last=undefined;
      if(flat.matches||!getComputedStyle(root).getPropertyValue('--tp-planes')||
        art.some(el=>el.matches('[tabindex],[contenteditable]')||
          el.querySelector('a,button,input,select,textarea,[tabindex],[contenteditable],summary,video,audio,iframe')))return;
      const fields=art.map(el=>Array.from(el.querySelectorAll('[data-tc-value]')));
      const values=fields.map(list=>list.map(el=>el.textContent.trim()));
      const [a,b]=values;
      if(a.length<2||a.length>4||a.length!==b.length||new Set(a).size!==a.length||
          a.some(x=>!x||x.length>40||!b.includes(x)))return;
      root.setAttribute('data-tc-run','');
      const r=box(root);
      header=Math.max(0,parseFloat(getComputedStyle(root).getPropertyValue('--tc-top'))||0);
      H=innerHeight-header;W=root.clientWidth;
      wide=W>820&&W>H*.93;
      pages=art.map(el=>{
        const {left,top,width:w,height:h}=box(el);
        return {el,w,h,x:left+w/2-r.left,y:top+h/2-r.top};
      });
      span=pages[1].y-pages[0].y;
      if(H<424||W<260||span<H*.72||pages.some(p=>!p.w||!p.h||p.h>H*.77||p.w>W))return reset();
      const lines=a.map(value=>{
        const label=document.createElement('span');
        label.textContent=value;
        bridge.append(label);
        return label;
      });
      root.append(bridge);
      const point=(i,value)=>{
        const el=fields[i][values[i].indexOf(value)];
        const bb=el.getClientRects();
        if(el.closest('[hidden],[aria-hidden=true]')||getComputedStyle(el).visibility!=='visible'||
          bb.length!==1||!bb[0].width||!bb[0].height)return;
        const {left,top,width,height}=bb[0];
        return [left+width/2-r.left-pages[i].x,top+height/2-r.top-pages[i].y];
      };
      const dims=lines.map(box);
      const width=Math.ceil(Math.max(...dims.map(s=>s.width)));
      const height=dims.reduce((h,s)=>h+s.height,0);
      const k=Math.min(1,(wide?.34:.9)*W/width,(wide?.57:.28)*H/height);
      if(k<.48||height*k/lines.length<19)return reset();
      center=k*height;
      strip=width*k;
      let top=-center/2;
      items=lines.map((label,j)=>{
        const h=dims[j].height*k,cy=top+h/2;
        top+=h;
        return {label,h,cy,k,from:point(0,a[j]),to:point(1,a[j])};
      });
      if(items.some(i=>!i.from||!i.to))return reset();
      for(const {label} of items)label.style.width=width+'px';
      live=true;
    }
    function paint(){
      frame=0;
      if(dirty)layout();
      if(!live||!near)return;
      const y=header+H*.5-box(root).top;
      const t=clamp((y-pages[0].y)/span);
      if(last===t)return;
      last=t;
      const depth=ramp((Math.min(t,1-t)-.055)/.345);
      const anchors=pages.map(({el,x,y:origin,w,h},i)=>{
        const side=i*2-1;
        const tilt=wide?.31:.105;
        const zoom=Math.min(1,W*(wide?.428:.86)/(w+h*.34),
          (wide?H*.59:(H-center)*.44)/(w*tilt+h*.82));
        const s=mix(1,zoom,depth);
        const a=s,b=-tilt*s*depth,c=.34*s*depth,d=s*(1-.18*depth);
        const edge=(a*w+c*h)/2+4;
        const tx=Math.max(edge,Math.min(W-edge,mix(x,W*(.5+(wide?.264*side:0)),depth)));
        const ty=mix(origin,y+side*(wide?H*.19:center/2+(h*d-w*b)*.5+H*.045),depth);
        el.style.setProperty('--tp-frame',depth?'matrix('+[a,b,c,d,tx-x,ty-origin].join(',')+')':'');
        const shade=Math.round(depth*28);
        el.style.setProperty('--tp-shade',depth?'0 '+(2+shade*.22)+'px 0 #132e382a,0 '+(12+shade)+'px '+(18+shade)+'px -12px #1129354f':'');
        return ([u,v])=>tx+a*u+c*v;
      });
      const alpha=ramp((depth-.35)*2);
      bridge.style.opacity=alpha;
      if(!alpha)return;
      // The paper is one concertina. Project each crease once, then
      // meet it from both sides, even with an odd number of rows.
      const unfold=ramp((Math.min(t,1-t)-.165)/.264);
      const full=.47+.53*unfold;
      const wind=.77-.60*unfold;
      const scale=full*Math.cos(wind);
      const n=items.length;
      const turn=t<.5?1:-1;
      const start=ramp((t-.155)/.255),end=ramp((t-.59)/.255);
      const drift=(1-unfold)*turn*H*.13;
      items.forEach(({from,to,label,k,cy,h},j)=>{
        const ax=anchors[0](from),bx=anchors[1](to);
        const dir=j%2===0?1:-1;
        const bend=4*unfold*(1-unfold);
        const edge=strip*full*.5;
        const x=Math.min(W-edge-6,Math.max(edge+6,mix(mix(ax,W*.5,start),bx,end)+bend*(j-(n-1)/2)*W*.05));
        const yy=y+cy*scale-drift;
        const shade=wind*(dir===1?.23:.045);
        label.style.transform='translate('+x+'px,'+yy+'px) translate(-50%,-50%) matrix('+[full*k,0,-dir*k*full*Math.sin(wind)*.16,k*(scale+.68/h),0,0].join(',')+')';
        label.style.setProperty('--tp-fold',shade.toFixed(3));
        label.style.opacity=ramp((unfold-.05)*2.65);
      });
    }
    const request=()=>{if(!frame&&(dirty||near&&live))frame=requestAnimationFrame(paint)};
    const fit=()=>{dirty=true;request()};
    const watch=new IntersectionObserver(entries=>{
      near=entries[entries.length-1].isIntersecting;request();
    },{rootMargin:'90% 0px'});
    const resize=new ResizeObserver(fit);
    const change=new MutationObserver(fit);
    for(const s of parts){
      resize.observe(s);
      change.observe(s,{characterData:true,childList:true,subtree:true,attributes:true,attributeFilter:['data-tc-value','tabindex','contenteditable','hidden','aria-hidden']});
    }
    root.setAttribute('data-tc-mounted','');
    watch.observe(root);
    document.addEventListener('scroll',request,{...opts,capture:true});
    document.fonts?.addEventListener('loadingdone',fit,opts);
    window.addEventListener('resize',fit,opts);
    flat.addEventListener('change',fit,opts);
    root.addEventListener('taste:detach',e=>{
      if(e.target!==root)return;
      controller.abort();watch.disconnect();resize.disconnect();change.disconnect();
      cancelAnimationFrame(frame);
      reset();
      root.removeAttribute('data-tc-mounted');
    },opts);
    // Reserve room before the first scroll, even for an anchor below the chapter.
    layout();
    request();
  }
}

const css=`[data-taste-chapter="planes"] {
  --tp-planes: 1;
  --p-ink: var(--tc-ink,#153745);
  --p-paper: var(--tc-paper,#fffcf3);
  --p-edge: var(--tc-edge,clamp(1.25rem,6.2vw,9rem));
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: minmax(0,1fr);
  row-gap: 3rem;
  padding-block: clamp(3rem,7vw,8rem);
  overflow: clip;
}
[data-taste-chapter="planes"] > section {
  display: grid;
  grid-template-columns: minmax(0,1fr);
  gap: clamp(1.7rem,5vw,5rem);
  margin: 0;
  padding: 0 var(--p-edge);
  align-content: center;
  overflow-wrap: anywhere;
}
[data-taste-chapter="planes"] :is(.tc-art,.tc-copy) {
  box-sizing: border-box;
  min-width: 0;
  margin: auto;
  width: 100%;
}
[data-taste-chapter="planes"] .tc-art {
  position: relative;
  max-width: 46rem;
  padding: clamp(1.35rem,4vw,4.2rem);
  line-height: 1.5;
  font-size: clamp(1.06rem,1.52vw,1.42rem);
  color: var(--p-ink);
  background: var(--p-paper);
  border-radius: .55rem;
  transform: var(--tp-frame,none);
  box-shadow: var(--tp-shade,inset 0 0 0 1px #192c3421, 0 2px 2px #142b3121, 0 1rem 2rem -1.2rem #142b3140);
}
[data-taste-chapter="planes"] > section:nth-child(2) .tc-art { color: var(--p-paper); background: var(--p-ink); }
[data-taste-chapter="planes"] [data-tc-value]:not([hidden]) {
  display: inline-block;
  max-width: 100%;
  line-height: 1.13;
  color: inherit;
  background: color-mix(in srgb,currentColor 14%,transparent);
  box-shadow: 0 0 0 .11em color-mix(in srgb,currentColor 14%,transparent);
  border-radius: .12em;
}
[data-taste-chapter="planes"] .tc-art pre { font-size: inherit; margin: 0; white-space: pre-wrap; }
[data-taste-chapter="planes"] .tc-copy {
  max-width: 84rem;
  display: grid;
  gap: 1.2rem 5vw;
  grid-template-columns: minmax(0,1.5fr) minmax(16rem,1fr);
  align-items: end;
}
[data-taste-chapter="planes"] .tc-copy h2 {
  margin: 0;
  font-size: clamp(2.15rem,4.6vw,5.75rem);
  line-height: 1;
  letter-spacing: -.045em;
  text-wrap: balance;
}
[data-taste-chapter="planes"] .tc-copy p { margin: 0; font-size: clamp(1.06rem,1.45vw,1.46rem); line-height: 1.4; max-width: 38ch; }
[data-taste-chapter="planes"] .tc-bridge { position: absolute; inset: 0 0 auto; height: 0; pointer-events: none; user-select: none; filter: drop-shadow(0 1.45rem 1.2rem #1826394c); }
[data-taste-chapter="planes"] .tc-bridge span {
  position: absolute;
  left: 0;
  top: 0;
  white-space: nowrap;
  box-sizing: border-box;
  width: max-content;
  font-size: clamp(1.9rem,4.35vw,5.25rem);
  letter-spacing: -.052em;
  line-height: 1;
  text-indent: -.04em;
  font-weight: 640;
  padding: .16em .44em;
  text-align: center;
  background: var(--p-paper);
  color: var(--p-ink);
  transform-origin: center;
  background-image: linear-gradient(90deg, #112b3514, transparent 12%, transparent 85%, #3049560c);
  box-shadow: inset 0 0 0 6em rgb(20 30 44 / var(--tp-fold,0));
}
[data-taste-chapter="planes"] .tc-bridge span:first-child { padding-top: .33em; border-radius: .08em .08em 0 0; }
[data-taste-chapter="planes"] .tc-bridge span:last-child { padding-bottom: .33em; border-radius: 0 0 .08em .08em; }

@media (max-width: 730px) {
  [data-taste-chapter="planes"] .tc-copy { display: block; }
  [data-taste-chapter="planes"] .tc-copy h2 { margin-bottom: .48em; }
}
@media (prefers-reduced-motion: no-preference) and (forced-colors: none) and (min-height: 480px) {
  [data-taste-chapter="planes"][data-tc-run] { row-gap: clamp(20rem,89svh,64rem); }
}
@media (prefers-reduced-motion: reduce), (forced-colors: active), print {
  [data-taste-chapter="planes"] .tc-art { transform: none !important; box-shadow: none !important; }
  [data-taste-chapter="planes"] .tc-bridge { display: none; }
  [data-taste-chapter="planes"][data-tc-run] { row-gap: 3rem; }
}
`;

const template=`<!-- Outside .ts-flow. Link chapter.css and defer chapter.js once.
  Use two short documents. Mark 2–4 unique values with identical text.
  Keep controls in .tc-copy. Set --tc-ink, --tc-paper and --tc-top (px).
  Send taste:detach to this group before removing it. -->
<div data-taste-chapter="planes">
  <section>
    <div class="tc-copy"><h2></h2><p></p></div>
    <div class="tc-art"><!-- Source --><span data-tc-value></span><span data-tc-value></span></div>
  </section>
  <section>
    <div class="tc-art"><!-- Result --><span data-tc-value></span><span data-tc-value></span></div>
    <div class="tc-copy"><h2></h2><p></p></div>
  </section>
</div>
`;

const sample=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>A schedule from an email</title><link rel="stylesheet" href="chapter.css"><script defer src="chapter.js"></script>
<style>
body{margin:0;color:#101f36; background:radial-gradient(ellipse at 9% 44%,#7ba1e2,transparent 58%),linear-gradient(15deg,#f8f6f1 15%,#dacdba 59%,#f8f6f1 93%);font:110%/1.49 system-ui}
main{padding-block:29svh}h3{margin:0 0 .72em;font-size:1.55em;letter-spacing:-.03em;line-height:1.1}section:first-child .tc-art p{margin:0}section:first-child .tc-art p+p{margin-top:1em}
</style><body><main>
<div data-taste-chapter="planes" style="--tc-ink:#142955">
  <section>
    <div class="tc-copy"><h2>When do we go on?</h2><p>The running order is in your email. Pick out the act, the stage and the start time.</p></div>
    <div class="tc-art"><h3>Friday’s show</h3><p>We’ve changed the running order. <span data-tc-value>The Owls</span> are playing in the <span data-tc-value>Garden</span> at <span data-tc-value>18:45</span>, just before the choir.</p><p>Can somebody bring an extra mic stand?</p></div>
  </section>
  <section>
    <div class="tc-art"><pre>{
  "act": "<span data-tc-value>The Owls</span>",
  "stage": "<span data-tc-value>Garden</span>",
  "start": "<span data-tc-value>18:45</span>"
}</pre></div>
    <div class="tc-copy"><h2>Friday’s schedule</h2><p>The three values are ready for the festival app. The note about the mic stays in your email.</p></div>
  </section>
</div></main></body></html>
`;

export function planesFiles(){
  const lf=s=>s.replace(/\r\n?/g,'\n');
  return {
    'chapter.css':lf(css),
    'chapter.js':lf("'use strict';\n("+planes+")();\n"),
    'chapter-template.html':lf(template),
    'chapter.html':lf(sample)
  };
}
