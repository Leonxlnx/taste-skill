// A photo story. Only the faces of the sheets are drawn.
import './help.mjs';

export const albumCue='Turn a spread by scrolling or pulling its edge. Use one landscape or two portraits per step. Keep faces clear of the seam.';
export const albumMatch=summary=>/\b(?:photo[ -]?(?:book|album)|picture book|printed (?:zine|publication)|look[ -]?book|scrapbook|travel journal|artist(?:['’]s)? book|fotoalbum|fotobuch|bilderbuch|bildband|reisealbum|reisetagebuch|druckausgabe)s?\b/i.test(summary);

export const albumStyle=`& {
  --ta-h: max(16rem, calc(100svh - var(--tc-top,0px)));
  --ta-pad: clamp(1.25rem, 5vw, 8rem);
  --ta-show: min(var(--ta-h) * 0.54, 84vw);
  --ta-gap: calc(var(--ta-h) * .68);
  --ta-air: calc((var(--ta-h) - var(--ta-gap)) / 2);
  position: relative; isolation: isolate;
}
& > section {
  display: grid; align-items: center; grid-template-columns: minmax(0, 64fr) minmax(0, 36fr);
  margin: 0; padding: 3rem 0;
}
& :is(.tc-art,.tc-copy){ position: relative; box-sizing: border-box; margin: 0; min-width: 0; }
& .tc-art { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: .5rem; padding-left: var(--ta-pad); }
& .tc-art img { display: block; width: 100%; height: auto; margin: 0; max-height: 85svh; object-fit: contain; }
& .tc-copy { padding: clamp(1.5rem,4vw,6rem) var(--ta-pad); overflow-wrap: anywhere; }
& .tc-copy h2 { font-size: clamp(2.15rem,4.2vw,6rem); line-height: 1.03; text-wrap: balance; margin:0; }
& .tc-copy p { margin: 1em 0 0; font-size: clamp(1.05rem,1.42vw,1.55rem); line-height: 1.43; max-width: 37ch; }
&[data-ta-run] {
  display: grid; grid-template-columns: minmax(0,65fr) minmax(0,35fr);
  grid-template-rows: repeat(var(--ta-n),auto);
  align-items: center;
}
&[data-ta-run] > section { display: contents; }
&[data-ta-run] .tc-art {
  position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip-path: inset(50%); padding: 0;
}
&[data-ta-run] .tc-copy {
  grid-column: 2; grid-row: var(--ta-i); padding-left: 3vw;
  display: flex; flex-direction: column; align-items: flex-start; justify-content: center;
  min-height: var(--ta-gap); scroll-margin-top: calc(var(--tc-top,0px) + var(--ta-air));
}
&[data-ta-run] > section:first-of-type .tc-copy { margin-top: var(--ta-air); }
&[data-ta-run] > section:last-of-type .tc-copy { margin-bottom: var(--ta-air); }
& .ta-desk {
  position: sticky; top: var(--tc-top,0px); height: var(--ta-h);
  box-sizing: border-box; grid-column: 1; grid-row: 1/-1;
  align-self: start; display: grid; align-items: center; justify-items: center;
  min-width: 0; padding-left: 3vw; z-index: 1; pointer-events: none; user-select: none;
}
& .ta-bound { position: relative; min-width: 0; display: block; width: min(100%, var(--ta-h) * 1.1); height: auto; max-width: 100%; }
& .ta-bound canvas { display: block; width: 100%; height: auto; }
& .ta-bound button {
  position: absolute; inset: 14% 50% 14% 3%; height: auto; width: auto;
  margin: 0; padding: 0; border: 0; border-radius: 0; background: transparent;
  cursor: pointer; pointer-events: auto; touch-action: pan-y pinch-zoom;
  box-shadow: none; -webkit-tap-highlight-color: transparent;
}
& .ta-bound button:last-child { left: 50%; right: 3%; }
& .ta-bound button[aria-disabled=true] { cursor: auto; }
& .ta-bound button:focus-visible { outline: solid 3px #fff; box-shadow: 0 0 0 6px #111; }
@media (max-width: 800px) {
  & > section { display:block; padding-block: 1.25rem; }
  & .tc-art { padding-right: var(--ta-pad); }
  &[data-ta-run] {
    grid-template-columns: 100%; row-gap: var(--ta-air);
    --ta-gap: min(calc((var(--ta-h) - var(--ta-show)) * .84), max(10rem, var(--ta-h) * 0.2));
    --ta-air: calc((var(--ta-h) - var(--ta-gap) - var(--ta-show)) / 2);
  }
  &[data-ta-run] > section:first-of-type .tc-copy { margin-top: calc(var(--ta-air) + var(--ta-show)); }
  &[data-ta-run] .tc-copy {
    grid-column: 1; min-height: var(--ta-gap); clip-path: var(--ta-hide);
    padding: 1.5rem var(--ta-pad);
    scroll-margin-top: calc(var(--tc-top, 0px) + var(--ta-show) + var(--ta-air));
  }
  &[data-ta-run] .tc-copy > * { translate: 0 var(--ta-note, 0px); }
  &[data-ta-run] .tc-copy :is(a,button) { scroll-margin-top: calc(var(--ta-show) + var(--tc-top,0px) + var(--ta-air) + 1rem); }
  & .ta-desk { height: var(--ta-show); transform: translateY(var(--ta-air)); padding: 0 2vw; }
  & .ta-bound { translate: 0 var(--ta-note,0px); width: min(100%, var(--ta-show) * 1.22); }
}
`.replaceAll('&','[data-taste-chapter="album"]');

// Orthographic spreads with a perspective view of the turning leaf.
// Text, descriptions, links and focus stay in the document outside this canvas.
function volume(canvas){
  const c=canvas.getContext('2d',{alpha:true});
  if(!c)return;
  const min=Math.min,max=Math.max,pi=Math.PI;
  const cut=(v,lo=0,hi=1)=>max(lo,min(hi,v));
  const images=new Map();
  let w,h,mid,top,board,paper,side,last;
  function fade(g,x,y,w,h,stops,vertical=false){
    const fill=g.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0));
    for(const [at,value] of stops)fill.addColorStop(at,value);
    g.fillStyle=fill;
    g.fillRect(x,y,w,h);
  }
  function fit(g,img,x,y,a,b){
    const W=img.naturalWidth,H=img.naturalHeight;
    const r=min(W/a,H/b);
    const position=getComputedStyle(img).objectPosition.split(' ');
    const f=i=>position[i]?.endsWith('%')?cut(parseFloat(position[i])/100):.5;
    g.drawImage(img,(W-r*a)*f(0),(H-r*b)*f(1),r*a,r*b,x,y,a,b);
  }
  function spread(el){
    const source=[...el.querySelectorAll('img')];
    const urls=source.map(img=>img.currentSrc);
    const found=images.get(el);
    if(found&&urls.length===found.urls.length&&urls.every((u,i)=>u===found.urls[i]))return found.img;
    const img=document.createElement('canvas');
    img.width=2*w;img.height=h;
    const g=img.getContext('2d');
    g.fillStyle=paper;g.fillRect(0,0,2*w,h);
    g.imageSmoothingQuality='high';
    const framed=el.hasAttribute('data-border'),m=framed?w*.063:0;
    source.forEach((photo,i)=>{
      const left=i*w;
      const a=img.width/source.length;
      fit(g,photo,left+m,m,a-2*m,h-2*m);
    });
    // Gradual falloff to the free edge. A bright shoulder precedes the seam.
    for(const k of [-1,1]){
      fade(g,w,0,k*w,h,[[0,'#1a120fac'],[.007,'#1b100f7e'],[.022,'#26190747'],[.051,'#23170619'],
        [.127,'#fffefa10'],[.26,'#fffaf600'],[.74,'#11050003'],[.96,'#1108000e'],[.997,'#08040026'],[1,'#fffae977']]);
    }
    fade(g,0,0,2*w,h,[[0,'#fffcf611'],[.4,'#fffcf600'],[1,'#1d0b040e']],true);
    images.set(el,{urls,img});
    return img;
  }
  function resize(px){
    const a=2*Math.ceil(min(1080,max(110,px/2)));
    if(canvas.width===a&&w)return;
    w=Math.round(a*.471);
    h=Math.round(w*1.215);
    canvas.width=a;
    canvas.height=2*Math.ceil(.704*h);
    mid=a/2;top=Math.round((canvas.height-h)/2);
    const cs=getComputedStyle(canvas);
    paper=cs.getPropertyValue('--ta-page').trim()||'#fffdfa';
    board=cs.getPropertyValue('--ta-cloth').trim()||'#34271e';
    side=cs.getPropertyValue('--ta-edge').trim()||'#efe9db';
    images.clear();last=null;
  }
  function base(t){
    // Leave the binding fixed. The thickness of the two stacks follows the leaf.
    const extra=w*.023;
    const tw=2*w+2*extra,th=h+extra*1.8;
    const spine=mid-w-extra;
    c.fillStyle=board;
    c.shadowColor='#170e0666';
    c.shadowBlur=w*.046;
    c.shadowOffsetX=w*.016;
    c.shadowOffsetY=w*.033;
    c.beginPath();
    if(c.roundRect)c.roundRect(spine,top-extra*.65,tw,th,extra*.34);
    else c.rect(spine,top-extra*.65,tw,th);
    c.fill();
    c.shadowBlur=0;c.shadowOffsetX=0;c.shadowOffsetY=0;
    c.shadowColor='transparent';
    for(const k of [-1,1]){
      const depth=w*(.008+.015*(k<0?t:1-t));
      const x=mid+k*w;
      c.fillStyle=side;
      c.fillRect(mid,top-depth/2,k*w,h+depth*1.4);
      c.fillRect(x,top-depth/2,k*depth*.84,h+depth*1.4);
      fade(c,mid,top+h,k*w,depth,[[0,'#130d0788'],[.7,'#170c0430'],[1,'#180f0899']],true);
      fade(c,x,top-depth/2,k*depth,h+depth*1.4,[[0,'#160b07aa'],[.5,'#fff7ef28'],[1,'#14080166']]);
      c.fillStyle='#16090049';
      for(let d=1;d<depth*.8;d+=max(1.7,w*.0024)){
        c.fillRect(mid,top+h+d,k*w,max(.5,w*.0007));
        c.fillRect(x+k*d,top,k*.74,h+d);
      }
    }
  }
  function project(t,n,path){
    const curl=Math.sin(pi*t),angle=pi*t;
    let x=0,z=0;
    // Constant length along the page. Rotate the tangent, then project.
    for(let i=0;i<n;i++){
      const u=(i+.5)/n;
      const phi=angle+curl*(.74-1.42*u+.24*Math.cos(pi*u));
      x+=Math.cos(phi)/n;
      z+=Math.sin(phi)/n;
      const p=1/(1-z*.235);
      path?.push([mid+w*x*p,top+(1-p)*h*.5,phi]);
    }
    return x/(1-z*.235);
  }
  // Sample the projected edge once. At the ends the tip rises towards
  // the viewer first. Leave a small ramp there so the inverse is unique.
  let edgeAt;
  function pull(at,travel){
    const n=48;
    edgeAt??=Array.from({length:n+1},(_,i)=>{
      const t=i/n;
      return cut((1-project(t,20))/2,.07*t,1-.07*(1-t));
    });
    const page=Math.floor(at),u=(at-page)*n,j=Math.floor(u);
    const x=page+edgeAt[j]+(u-j)*(edgeAt[j+1]-edgeAt[j])+travel/.942;
    const k=Math.floor(x),offset=x-k;
    let i=1;
    while(i<n&&edgeAt[i]<offset)i++;
    return k+(i-1+(offset-edgeAt[i-1])/(edgeAt[i]-edgeAt[i-1]))/n;
  }
  function turn(a,b,t){
    const curl=Math.sin(pi*t),n=max(44,Math.ceil(w/2.5));
    const path=[[mid,top]];
    project(t,n,path);
    const edge=path[n][0];
    const shade=w*(.028+curl*.55);
    const shadow=Math.min(.48,curl*1.3);
    const left=min(mid,edge)-shade*.25;
    const right=max(mid,edge)+shade*.75;
    c.save();
    c.beginPath();c.rect(mid-w,top,2*w,h);c.clip();
    c.globalAlpha=shadow;
    fade(c,left,top,right-left,h,[[0,'#10050000'],[.25,'#1b1008cb'],[.52,'#120701fa'],[.71,'#1b130cd8'],[1,'#21160e00']]);
    c.restore();
    c.imageSmoothingQuality='low';
    let prev=path[0][0];
    for(let i=0;i<n;i++){
      const [x,y,phi]=path[i+1];
      const dx=x-prev;
      const ca=Math.round(prev),cb=Math.round(x);
      if(ca!==cb){
        const back=dx<0,angle=back?phi-pi:phi;
        const left=min(ca,cb),width=Math.abs(cb-ca);
        const low=min(x,prev),tex=w/n;
        const slip=cut((left-low)/Math.abs(dx),-.5,.5);
        const u=(back?n-i-1:n+i)+slip;
        const sw=tex*cut(width/Math.abs(dx),.5,2);
        const sx=cut(tex*u,0,2*w-sw);
        const topY=(y+path[i][1])*.5;
        const ht=h+2*(top-topY);
        const shade=proportional(angle,i/n,back);
        c.drawImage(back?b:a,sx,0,sw,h,left,topY,width,ht);
        if(shade>0)c.fillStyle='rgba(12,6,2,'+shade+')';
        else c.fillStyle='rgba(255,249,230,'+(-shade)+')';
        c.fillRect(left,topY,width,ht);
      }
      prev=x;
    }
    function proportional(angle,u,back){
      const lux=Math.cos(angle-.4);
      const glint=Math.pow(max(0,Math.cos(angle-.23)),22);
      return curl*cut(.36*(.94-lux)-.1*glint+.06*(1-u)+(back ? .016 : 0),-.17,.59);
    }
  }
  function paint(arts,index){
    const i=Math.min(arts.length-2,Math.floor(index));
    const t=index-i;
    for(const key of images.keys())if(key!==arts[i]&&key!==arts[i+1])images.delete(key);
    const a=spread(arts[i]),b=spread(arts[i+1]);
    if(last&&last[0]===index&&last[1]===a&&last[2]===b)return;
    last=[index,a,b];
    c.clearRect(0,0,canvas.width,canvas.height);
    base(index/(arts.length-1));
    if(t<.001||t>.999)c.drawImage(t<.5?a:b,mid-w,top);
    else{
      c.drawImage(a,0,0,w,h,mid-w,top,w,h);
      c.drawImage(b,w,0,w,h,mid,top,w,h);
      turn(a,b,t);
    }
  }
  return {resize,paint,pull,release(){images.clear();last=null;w=0;canvas.width=1;canvas.height=1}};
}


function bind(){
  if(!('IntersectionObserver' in window&&'ResizeObserver' in window&&window.AbortController&&CSS.supports('height: 1svh')))return;
  for(const root of document.querySelectorAll('[data-taste-chapter="album"]')){
    if(root.hasAttribute('data-tc-mounted'))continue;
    const sections=[...root.children];
    const arts=sections.map(p=>p.querySelector(':scope > .tc-art'));
    const words=sections.map(p=>p.querySelector(':scope > .tc-copy'));
    const photos=arts.map(a=>a&&[...a.querySelectorAll('img')]);
    if(sections.length<2||sections.length>5||sections.some((p,i)=>
      p.tagName!=='SECTION'||!words[i]||!arts[i]||!photos[i].length||photos[i].length>2||
      p.children.length!==2||arts[i].textContent.trim()||
      arts[i].querySelector(':not(picture,source,img),[tabindex],[contenteditable],[usemap]')
    ))continue;
    const desk=document.createElement('div'),c=document.createElement('canvas');
    let painter;
    try{painter=volume(c)}catch{continue}
    if(!painter)continue;
    const all=photos.flat();
    desk.className='ta-desk';
    c.setAttribute('aria-hidden','true');
    const page=document.createElement('div');
    page.className='ta-bound';
    desk.append(page);
    page.append(c);
    const query=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print, (max-height: 510px)');
    const phone=matchMedia('(max-width: 800px)');
    const events=new AbortController(),opts={passive:true,signal:events.signal};
    let frame=0,near=false,live=false,offsets=[],active=-1;
    let hint=0,curl=0,began=0,start=null,swiped=false,disposed=false;
    let position=0,shown=0,carry,last=0;
    const clamp=n=>Math.min(arts.length-1,Math.max(0,n));
    const flip=step=>{
      const to=active+step;
      if(!live||to<0||to>=arts.length)return;
      // Keep any lifted edge. Hand it to the native scroll at the
      // current angle instead of dropping the leaf to the table.
      hint=0;
      carry={to,from:position,rise:shown-position,since:performance.now()};
      window.scrollBy({top:offsets[to],behavior:query.matches?'instant':'smooth'});
      request();
    };
    const labels=words.map(w=>w.querySelector('h2')?.textContent?.trim().slice(0,90));
    const controls=[-1,1].map(step=>{
      const btn=document.createElement('button');
      btn.type='button';
      page.append(btn);
      const nudge=()=>{
        if(btn.getAttribute('aria-disabled')==='true'||active<0)return;
        hint=step;
        last=began=performance.now();
        request();
      };
      const rest=()=>{hint=0;last=performance.now();request()};
      btn.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')nudge()},opts);
      btn.addEventListener('pointerleave',rest,opts);
      btn.addEventListener('focus',()=>{if(btn.matches(':focus-visible'))nudge()},opts);
      btn.addEventListener('blur',rest,opts);
      btn.addEventListener('click',e=>{if(!swiped||e.detail===0)flip(step);swiped=false},opts);
      return btn;
    });
    page.addEventListener('pointerdown',e=>{
      if(!live||!e.isPrimary||e.button!==0)return;
      swiped=false;
      start={x:e.clientX,y:e.clientY,id:e.pointerId};
      e.target.setPointerCapture?.(e.pointerId);
    },opts);
    page.addEventListener('pointermove',e=>{
      if(!start||e.pointerId!==start.id)return;
      const x=start.x-e.clientX,y=start.y-e.clientY;
      if(!swiped&&Math.max(Math.abs(x),Math.abs(y))<6)return;
      swiped=true;
      if(Math.abs(y)>Math.abs(x)&&start.at==null){start=null;return}
      if(start.at==null){
        start.base=active;start.from=shown;
        if(carry){
          start.resume=carry.to;
          window.scrollBy({top:0,behavior:'instant'});
        }
      }
      // A fingertip traces the projected edge of a constant-length sheet.
      const at=painter.pull(start.from,x/page.clientWidth);
      start.at=clamp(Math.max(start.base-.88,Math.min(start.base+.88,at)));
      hint=0;carry=null;request();
    },opts);
    const release=e=>{
      if(!start||e.pointerId!==start.id)return;
      const x=start.x-e.clientX,y=start.y-e.clientY;
      if(e.type==='pointerup'&&Math.abs(x)>Math.max(28,Math.abs(y)*1.3)){
        const dest=(start.base??active)+Math.sign(x);
        swiped=true;
        if(start.resume!=null&&clamp(dest)!==dest)flip(0);
        else flip(dest-active);
      }else if(start.resume!=null&&e.type==='pointerup')flip(start.resume-active);
      start=null;last=performance.now();request();
    };
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])page.addEventListener(ev,release,opts);
    function select(at){
      if(at===active)return;
      active=at;hint=0;
      controls.forEach((btn,i)=>{
        const to=active+(i?1:-1);
        const off=to<0||to>=arts.length;
        const label=i?root.dataset.next||'Next page':root.dataset.prev||'Previous page';
        btn.setAttribute('aria-label',label+(!off&&labels[to]?' · '+labels[to]:''));
        btn.setAttribute('aria-disabled',String(off));
        btn.tabIndex=off?-1:0;
      });
    }
    const reset=()=>{
      root.removeAttribute('data-ta-run');
      root.style.removeProperty('--ta-n');
      for(const row of words){
        row.style.removeProperty('--ta-i');
        for(const k of ['hide','note'])row.style.removeProperty('--ta-'+k);
      }
      desk.remove();
      painter.release();live=false;active=-1;hint=0;curl=0;
      start=carry=null;shown=position=last=0;swiped=false;
    };
    function tick(now){
      frame=0;
      if(query.matches||!all.every(p=>p.complete&&p.naturalWidth)){
        if(live)reset();
        return;
      }
      if(!near)return;
      if(!live){
        root.style.setProperty('--ta-n',String(words.length));
        words.forEach((s,i)=>s.style.setProperty('--ta-i',String(i+1)));
        root.setAttribute('data-ta-run','');
        root.prepend(desk);
        live=true;
      }
      const box=desk.getBoundingClientRect();
      const bounds=words.map(w=>w.getBoundingClientRect());
      const fixed=parseFloat(getComputedStyle(desk).top)||0;
      const center=(fixed+innerHeight+(phone.matches?box.height:0))*.5;
      const at=offsets=bounds.map(r=>r.top+r.height/2-center);
      let i=0;
      while(i+2<at.length&&at[i+1]<0)i++;
      const x=Math.min(1,Math.max(0,(-at[i]/Math.max(1,at[i+1]-at[i])-.15)/.70));
      const ready=x*x*(3-2*x);
      select(i+Math.round(ready));
      position=i+ready;
      const dt=Math.max(0,Math.min(50,now-last));last=now;
      const goal=hint&&now-began<1050&&(ready===0||ready===1)?hint*.119:0;
      if(carry){
        const {from,to,rise,since}=carry;
        const t=(position-from)/(to-from);
        if(t>=0&&t<1&&now-since<850)curl=rise*(1-t);
        else carry=null;
        if(t>=1||t<0&&Math.abs(position-from)>.4)curl=0;
      }
      if(start?.at!=null)curl=start.at-position;
      else if(!carry){
        curl+=(goal-curl)*(1-Math.exp(-dt/57));
        if(Math.abs(curl-goal)<.0008)curl=goal;
      }
      shown=clamp(position+curl);
      if(start?.at==null&&(carry||curl||goal))request();
      try{
        painter.resize(c.clientWidth*Math.min(2,devicePixelRatio||1));
        painter.paint(arts,shown);
      }catch{reset();return}
      if(phone.matches){
        // Keep short captions whole. Let longer copy and links scroll.
        const pair=CSS.supports('translate:0 1px')&&words.every(w=>!w.querySelector(':not(h2,p),[tabindex],[contenteditable]')&&
          [...w.childNodes].every(n=>n.nodeType!==3||!n.textContent.trim()))&&
          bounds.every(r=>r.height<(innerHeight-fixed-box.height)*.6);
        const y=Math.min(box.bottom,bounds.at(-1).top);
        page.style.setProperty('--ta-note',(pair?y-box.bottom:0)+'px');
        for(const [j,w] of words.entries()){
          const t=pair?(j===Math.round(shown)?0:innerHeight):Math.max(0,box.bottom-bounds[j].top);
          const offset=pair&&!t?y-bounds[j].top+14*(j-shown):0;
          w.style.setProperty('--ta-note',offset+'px');
          w.style.setProperty('--ta-hide',t?'inset('+t+'px 0 0)':'none');
        }
      }
    }
    const request=()=>{if(!disposed&&!frame)frame=requestAnimationFrame(tick)};
    const load=()=>{
      if(near&&!query.matches)for(const p of all)if(p.loading==='lazy')p.loading='eager';
      request();
    };
    const watch=new IntersectionObserver(list=>{
      near=list.at(-1).isIntersecting;
      load();
    },{rootMargin:'120% 0px'});
    const resize=new ResizeObserver(request);
    watch.observe(root);resize.observe(root);
    for(const s of words)resize.observe(s);
    for(const p of all){
      p.addEventListener('load',request,opts);
      p.addEventListener('error',request,opts);
    }
    document.addEventListener('scroll',()=>{if(near)request()},{...opts,capture:true});
    window.addEventListener('resize',request,opts);
    query.addEventListener('change',load,opts);
    window.addEventListener('beforeprint',()=>{if(live)reset()},opts);
    window.addEventListener('afterprint',load,opts);
    root.setAttribute('data-tc-mounted','');
    root.addEventListener('taste:detach',e=>{
      if(e.target!==root)return;
      disposed=true;events.abort();watch.disconnect();resize.disconnect();
      cancelAnimationFrame(frame);reset();
      root.removeAttribute('data-tc-mounted');
    },opts);
  }
}

export function albumScript(){
  return ("(()=>{\n'use strict';\n"+volume+'\n'+bind+'\nbind();})();\n').replace(/\r\n?/g,'\n');
}
