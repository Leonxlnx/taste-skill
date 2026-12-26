// Motion between two real views with a shared value. No media or external input.
import './help.mjs';

// One value travels between two views. The text always lives in both
// real views, even if a browser refuses pixel reads or scripts are off.
function transfer(press){
  if(!('IntersectionObserver' in window&&'ResizeObserver' in window&&'AbortController' in window))return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const limit=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{x=limit(x);return x*x*(3-2*x)};
  const box=e=>e.getBoundingClientRect();
  const field=s=>s.querySelector('.tc-art [data-tc-key]');
  for(const root of document.querySelectorAll('[data-taste-chapter="transfer"]')){
    const parts=Array.from(root.children);
    if(root.hasAttribute('data-tc-mounted')||parts.length!==2||parts.some(s=>s.tagName!=='SECTION'))continue;
    const sheet=document.createElement('canvas');
    let ink;
    try{ink=sheet.getContext('2d')}catch{continue}
    if(!ink)continue;
    sheet.setAttribute('aria-hidden','true');
    sheet.className='tc-flight';
    const on=new AbortController(),opts={passive:true,signal:on.signal};
    let frame=0,live=false,near=true,dirty=true,prev=0,progress;
    let dots=[],width,span,ax,bx,mid,unit,tone,y,last=-1;
    let plate;
    function off(){
      live=false;
      root.removeAttribute('data-tc-run');
      sheet.remove();
      dots=[];plate=null;
    }
    function layout(){
      dirty=false;last=-1;progress=undefined;
      const [a,b]=parts.map(field);
      const value=a?.textContent.trim();
      if(reduced.matches||!value||value.length>32||b?.textContent.trim()!==value||
          !a.offsetWidth||!b.offsetWidth||!a.offsetHeight||!b.offsetHeight)return off();
      if(!sheet.isConnected)root.append(sheet);
      root.setAttribute('data-tc-run','');
      const r=box(root),s=box(a),e=box(b),p=box(parts[0]),q=box(parts[1]);
      const margin=6;
      width=root.clientWidth;
      ax=s.left+s.width/2-r.left; bx=e.left+e.width/2-r.left;
      y=s.top+s.height/2-r.top-margin;
      span=e.top+e.height/2-r.top-y+margin;
      const gap=q.top-p.bottom;
      mid=p.bottom-r.top+gap/2-y;
      if(width<185||gap<82||span<=0||width>6000||span>4200||ax<0||ax>width||bx<0||bx>width)return off();
      const ratio=Math.min(2,devicePixelRatio||1,Math.sqrt(4e6/(span*width)));
      sheet.width=Math.ceil(width*ratio);
      sheet.height=Math.ceil(span*ratio);
      sheet.style.cssText='top:'+y+'px;height:'+span+'px';
      ink.setTransform(ratio,0,0,ratio,0,0);
      tone=getComputedStyle(sheet).color;
      const face=getComputedStyle(root).fontFamily;
      const stamp=document.createElement('canvas');
      const g=press ? ink : stamp.getContext('2d',{willReadFrequently:true});
      const weight='705 172px '+face;
      g.font=weight;g.letterSpacing='-8px';
      const m=g.measureText(value);
      const h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
      const w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
      if(!(h>0&&w>0))return off();
      const scale=Math.min(width*.80/w,gap*(press ? .72 : .52)/h,width*(press ? .39 : .30)/h);
      // A fresh in-memory type mask, never an image or the page.
      if(h*scale<24)return off();
      // The solid face lives on the display canvas at its final resolution.
      if(press){
        plate=(p,back,reach)=>{
          const slope=4*(1-p)*Math.min(.34*p,1.24*reach*p*p/(w*scale));
          ink.transform(p*scale,slope*scale*(back?1:-1),0,p*scale*Math.cos((1-p)*1.57),0,0);
          ink.fillText(value,m.actualBoundingBoxLeft-w/2,m.actualBoundingBoxAscent-h/2);
        };
        live=true;
        return;
      }
      const k=Math.min(1,1550/w,320/h);
      stamp.width=Math.ceil(w*k)+6;stamp.height=Math.ceil(h*k)+6;
      g.scale(k,k);g.font=weight;g.letterSpacing='-8px';
      g.fillText(value,3/k+m.actualBoundingBoxLeft,3/k+m.actualBoundingBoxAscent);
      const map=g.getImageData(0,0,stamp.width,stamp.height).data;
      const step=Math.max(1.7,Math.sqrt(stamp.width*stamp.height/16200));
      dots=[];
      unit=step*scale/k;
      let seed=3814;
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      for(let j=step/2;j<stamp.height;j+=step){
        for(let i=step/2;i<stamp.width;i+=step){
          if(map[((j|0)*stamp.width+(i|0))*4+3]<120)continue;
          const x=(i-stamp.width/2)*scale/k,y=(j-stamp.height/2)*scale/k;
          const u=i/stamp.width,v=j/stamp.height;
          const theta=u*7.7+v*.75;
          const d=.94-.57*v+.045*rand();
          dots.push({x,y,phase:.64*u+.32*v+.04*rand(),c:Math.cos(theta)*d,s:Math.sin(theta)*d,z:rand()});
        }
      }
      live=!!dots.length;
      if(!live)off();
    }
    function render(t){
      if(!press&&t>=.32&&t<=.68)t=.5;
      if(Math.abs(t-last)<.00015)return;
      last=t;
      ink.clearRect(0,0,width+3,span+3);
      if(t<=0||t>=1)return;
      const back=t>.5;
      const elapsed=back?1-t:t;
      const side=back?bx:ax,top=back?span-6:6;
      const reach=Math.min(width*.24,(mid-6)*.58,(span-mid-6)*.58);
      ink.fillStyle=tone;
      if(press){
        for(let i=4;i>=0;i--){
          const p=ease((elapsed-.02*i)*3.15);
          if(!p||i&&p===1)continue;
          ink.save();
          ink.globalAlpha=i ? .85*(1-i/5) : 1;
          ink.translate(side+(width/2-side)*p,top+(mid-top)*p);
          plate(p,back,reach);
          ink.restore();
        }
        return;
      }
      const level=ease((elapsed-.15)*7);
      for(const d of dots){
        const p=ease((elapsed-(back?1-d.phase:d.phase)*.13)*5.45);
        if(!p)continue;
        const arc=4*p*(1-p);
        const x=side+(width*.5+d.x-side)*p+(d.c*1.08+d.z*.025-.1)*reach*arc;
        const v=top+(mid+d.y-top)*p+(d.s*.72+d.z*.036)*reach*arc;
        const size=unit*(.8+(d.z-.5)*.065)*(1-arc*(.39-d.c*.37))*Math.min(1,p*4);
        ink.globalAlpha=Math.min(1,level+(1-arc*.26)*(.64+d.z*.4));
        ink.fillRect(x-size/2,v-size/2,size,size);
      }
    }
    function draw(now){
      frame=0;
      if(!near)return;
      if(dirty)try{layout()}catch{off()}
      if(!live)return;
      const point=innerHeight*.51-box(sheet).top;
      const target=limit(point<mid ? .5*(point-6)/(mid-6) : .5+.5*(point-mid)/(span-6-mid));
      // A mouse wheel can jump straight over a short transition. Ease
      // the ink alone. The document always follows the native scroll.
      const distance=target-progress;
      const dt=Math.max(1,Math.min(35,now-prev));
      prev=now;
      if(Math.abs(distance)>.002&&Math.abs(distance)<.72){
        progress+=distance*(1-Math.exp(-dt/42));request();
      }else progress=target;
      render(progress);
    }
    const request=()=>{if(near&&!frame&&(live||dirty))frame=requestAnimationFrame(draw)};
    const fit=()=>{dirty=true;request()};
    const watch=new IntersectionObserver(entries=>{
      near=entries[entries.length-1].isIntersecting;
      request();
    },{rootMargin:'70% 0px'});
    const resize=new ResizeObserver(fit);
    const change=new MutationObserver(fit);
    parts.forEach(s=>{
      resize.observe(s);
      change.observe(s,{characterData:true,childList:true,subtree:true,attributes:true,attributeFilter:['data-tc-key']});
    });
    root.setAttribute('data-tc-mounted','');
    watch.observe(root);
    document.addEventListener('scroll',request,{...opts,capture:true});
    document.fonts?.addEventListener('loadingdone',fit,opts);
    window.addEventListener('resize',fit,opts);
    reduced.addEventListener('change',fit,opts);
    root.addEventListener('taste:detach',e=>{
      if(e.target!==root)return;
      on.abort();watch.disconnect();resize.disconnect();change.disconnect();
      cancelAnimationFrame(frame);
      off();
      root.removeAttribute('data-tc-mounted');
    },opts);
    fit();
  }
}

const css=`[data-taste-chapter="transfer"] {
  --tc-edge: clamp(1.25rem,6.6vw,9rem);
  --tc-gap: clamp(14rem,40svh,30rem);
  display: grid;
  position: relative;
  isolation: isolate;
  overflow: clip;
  padding-block: clamp(3rem,9vw,10rem);
  row-gap: 4rem;
}
[data-taste-chapter="transfer"][data-tc-run] { row-gap: var(--tc-gap); }
[data-taste-chapter="transfer"] .tc-flight {
  position: absolute;
  left: 0;
  width: 100%;
  color: var(--tc-ink, inherit);
  pointer-events: none;
  z-index: -1;
}
[data-taste-chapter="transfer"] > section {
  display: grid;
  grid-template-columns: minmax(0,1.3fr) minmax(0,1fr);
  gap: clamp(2.5rem,7vw,10rem);
  align-items: center;
  padding: 0 var(--tc-edge);
  margin: 0;
}
[data-taste-chapter="transfer"] > section:nth-child(2) { grid-template-columns: minmax(0,1fr) minmax(0,1.3fr); }
[data-taste-chapter="transfer"] > section:nth-child(2) .tc-art { grid-area: 1/2; }
[data-taste-chapter="transfer"] :is(.tc-copy,.tc-art) { min-width: 0; overflow-wrap: anywhere; }
[data-taste-chapter="transfer"] .tc-copy h2 {
  margin: 0;
  letter-spacing: -.042em;
  font-size: clamp(2.3rem,5vw,7.5rem);
  line-height: 1;
  text-wrap: balance;
}
[data-taste-chapter="transfer"] .tc-copy p { margin: 1.1em 0 0; font-size: clamp(1.06rem,1.45vw,1.5rem); line-height: 1.44; max-width: 37ch; }
@media (max-width: 765px) {
  [data-taste-chapter="transfer"] { --tc-gap: clamp(9rem,47vw,20rem); }
  [data-taste-chapter="transfer"] > section:nth-child(n) { grid-template-columns: minmax(0,1fr); gap: 1.7rem; }
  [data-taste-chapter="transfer"] > section:first-child .tc-art { grid-area: 2/1; }
  [data-taste-chapter="transfer"] > section:nth-child(2) .tc-art { grid-area: 1/1; }
  [data-taste-chapter="transfer"] .tc-copy h2 { font-size: clamp(2.2rem,8vw,4rem); }
}
@media (prefers-reduced-motion: reduce), (forced-colors: active), print {
  [data-taste-chapter="transfer"][data-tc-run] { row-gap: 4rem; }
  [data-taste-chapter="transfer"] .tc-flight { display:none; }
}
`.replace(/\r\n?/g,'\n');

export function transferFiles(seed){
  const item=(art,q,p)=>'  <section>\n    <div class="tc-art">'+art+'</div>\n    <div class="tc-copy"><h2>'+q+'</h2><p>'+p+'</p></div>\n  </section>';
  const group=(a,b)=>'<div data-taste-chapter="transfer">\n'+a+'\n'+b+'\n</div>\n';
  const keep='<mark data-tc-key></mark>';
  const shown='<mark data-tc-key>18:45</mark>';
  return {
    'chapter.css':css,
    'chapter.js':("'use strict';\n("+transfer+")("+(seed>>>4&1)+");\n").replace(/\r\n?/g,'\n'),
    'chapter-template.html':'<!-- Link chapter.css and defer chapter.js once. Use two sections outside .ts-flow.\n'+
      '  Mark one short, identical value in both real views. Keep the text readable in place.\n'+
      '  Set --tc-ink to a contrasting color. Dispatch taste:detach on the group before removal. -->\n'+
      group(item('<!-- Source -->'+keep,'',''),item('<!-- Destination -->'+keep,'','')),
    'chapter.html':'<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'+
      '<title>From an email to the calendar</title><link rel="stylesheet" href="chapter.css"><script defer src="chapter.js"></script>\n'+
      '<style>body{margin:0;color:#142936;background:#edf0f3;font:110%/1.49 system-ui}'+
      'main{padding-block:26svh}h3{margin:0 0 .65em;line-height:1.15;font-size:1.6em;letter-spacing:-.03em}'+
      '.tc-art{background:#fff;border-radius:.5rem;padding:clamp(1.3rem,4vw,5rem)}'+
      'section+section .tc-art{background:#132837;color:white}mark{padding:0 .2em;color:#142936;background:#ffd17e;border-radius:.23em}</style>\n'+
      '<body><main>'+group(item('<h3>From Elena</h3>Please be in the hall by '+shown+'. Bring your score.',
        'Rehearsal starts at seven','The strings need 15 minutes to tune first.'),item('<h3>String rehearsal</h3>Friday at '+shown+' in the hall',
        'When to arrive','The calendar uses the time Elena asked for.'))+'</main></body></html>\n'
  };
}
