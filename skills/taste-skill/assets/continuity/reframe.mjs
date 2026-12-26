// Re-compose the same photographs on selection. A stable key describes a
// picture. Its old and new frames can have unrelated shapes and focal points.
// No copy of an alt, control, ID or live node is ever placed over the page.
const held=new WeakMap(), tickets=new WeakMap(), active=new WeakMap();
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(t,1));
const noop=()=>{};

function value(x,lo,hi) {
  if(!Number.isFinite(x)||x<lo||x>hi)throw new RangeError('Expected '+lo+' to '+hi);
  return x;
}

// Sheet = the entire photograph. Cut = the visible rectangle on that sheet.
// Work in screen coordinates so the same source point keeps moving smoothly
// even while a wide frame becomes tall. A contain fit can have empty margins.
export function pictureWindow(box,aspect,fit='cover',position=[.5,.5],radius=0) {
  if(!box||!Array.isArray(position)||position.length!==2)return null;
  const {x,y,width:w,height:h}=box;
  if(![x,y,w,h,aspect,radius,...position].every(Number.isFinite)||
     Math.min(w,h,aspect)<=0||radius<0||!['cover','contain'].includes(fit)||
     position.some(n=>n<0||n>1))return null;
  const width=fit==='cover'?Math.max(w,h*aspect):Math.min(w,h*aspect);
  const height=width/aspect;
  const left=x+(w-width)*position[0],top=y+(h-height)*position[1];
  if(![width,height,left,top].every(Number.isFinite)||!height||!width)return null;
  if(fit==='contain'&&radius&&(Math.abs(w-width)>.01||Math.abs(h-height)>.01))return null;
  return {x:left,y:top,width,height,
    l:Math.max(left,x),t:Math.max(top,y),r:Math.min(left+width,x+w),b:Math.min(top+height,y+h),
    radius:Math.min(radius,w/2,h/2),angle:0};
}

export function betweenWindows(a,b,t,arc=0,tilt=0) {
  value(t,0,1);value(arc,-.5,.5);value(tilt,-20,20);
  if(!t)return a;
  if(t===1)return b;
  // Convex combinations of covered crops stay covered. Bend the path of
  // both rectangles together, never the source pixels inside the cut.
  const dx=(b.l+b.r-a.l-a.r)/2,dy=(b.t+b.b-a.t-a.b)/2;
  const rise=4*t*(1-t),k=rise*arc;
  const x=-dy*k,y=dx*k;
  return {
    x:mix(a.x,b.x,t)+x,y:mix(a.y,b.y,t)+y,
    width:mix(a.width,b.width,t),height:mix(a.height,b.height,t),
    l:mix(a.l,b.l,t)+x,t:mix(a.t,b.t,t)+y,r:mix(a.r,b.r,t)+x,b:mix(a.b,b.b,t)+y,
    radius:mix(a.radius,b.radius,t),angle:mix(a.angle,b.angle,t)+tilt*rise
  };
}

function imageURL(img){return img.currentSrc||img.src}
function token(img){return img.dataset.reframeSource||''}
function same(a,b){
  return Math.abs(a.aspect/b.aspect-1)<.002&&(a.url===b.url||a.source&&a.source===b.source);
}
function face(img,win) {
  if(!img.complete||!img.naturalWidth||!img.naturalHeight)return;
  const aspect=img.naturalWidth/img.naturalHeight;
  const url=imageURL(img),source=token(img);
  const current=held.get(img);
  if(current&&current.url===url)return {url,source,aspect,pose:current.pose};
  const rect=img.getBoundingClientRect();
  if(Math.min(rect.width,rect.height)<8||rect.right<0||rect.bottom<0||
     rect.top>=win.innerHeight||rect.left>=win.innerWidth)return;
  let position,fit,radius=0;
  for(let el=img;el;el=el.parentElement){
    const s=win.getComputedStyle(el);
    if(s.visibility!=='visible'||s.opacity!=='1'||s.transform!=='none'||
       s.rotate&&s.rotate!=='none'||s.scale&&s.scale!=='none'||
       s.filter!=='none'||s.clipPath!=='none'||s.maskImage&&s.maskImage!=='none'||
       s.mixBlendMode!=='normal'||s.perspective!=='none')return;
    if(el===img){
      if(s.padding!=='0px'||s.borderWidth!=='0px'||s.boxShadow!=='none'||
         !/^\d*\.?\d+px$/.test(s.borderRadius)||s.imageRendering==='pixelated')return;
      fit=s.objectFit;
      position=s.objectPosition.split(/\s+/).map(v=>/^\d*\.?\d+%$/.test(v)?parseFloat(v)/100:NaN);
      radius=parseFloat(s.borderRadius);
      if(fit==='fill'&&Math.abs(rect.width/rect.height/aspect-1)<.001)fit='cover';
    }else if(el!==img.ownerDocument.body&&el!==img.ownerDocument.documentElement&&
        (s.overflowX!=='visible'||s.overflowY!=='visible')){
      const p=el.getBoundingClientRect();
      if(rect.left<p.left-.5||rect.right>p.right+.5||rect.top<p.top-.5||rect.bottom>p.bottom+.5||
         s.borderRadius!=='0px'&&(s.borderRadius!==radius+'px'||Math.abs(rect.width-p.width)>.5||
         Math.abs(rect.height-p.height)>.5))return;
    }
  }
  const pose=pictureWindow(rect,aspect,fit,position,radius);
  if(pose)return {img,url,source,aspect,pose};
}

function read(root,win) {
  const keys=new Map(),pics=new Map();
  for(const img of root.querySelectorAll('img[data-reframe]')){
    const name=img.dataset.reframe.trim();
    if(name)keys.set(name,keys.has(name)?null:img);
  }
  for(const [name,img] of keys){
    if(!img)continue;
    const picture=face(img,win);
    if(picture)pics.set(name,picture);
  }
  return pics;
}

function apply(item,pose) {
  item.pose=pose;
  const {canvas:c}=item;
  const {width:w,height:h,x,y,l,t,r,b,angle,radius}=pose;
  const cx=(l+r)/2,cy=(t+b)/2;
  const dx=w/c.width,dy=h/c.height;
  const cut=[(t-y)/h,(x+w-r)/w,(y+h-b)/h,(l-x)/w].map(n=>clamp(n)*100+'%').join(' ');
  c.style.clipPath='inset('+cut+' round '+radius/dx+'px / '+radius/dy+'px)';
  c.style.transform='translate('+cx+'px,'+cy+'px) rotate('+angle+'deg) translate('+(x-cx)+'px,'+(y-cy)+'px) scale('+dx+','+dy+')';
}

function lift(pair,doc,layer,ratio,budget) {
  const {img,from,to}=pair;
  if(typeof img.animate!=='function')return 0;
  const c=doc.createElement('canvas');
  const w=img.naturalWidth,h=img.naturalHeight;
  const scale=Math.min(1,2048/Math.max(w,h),Math.sqrt(budget/(w*h)),
    Math.max(from.width,to.width)*ratio/w);
  c.width=Math.floor(w*scale);c.height=Math.floor(h*scale);
  if(!c.width||!c.height)return 0;
  c.dataset.reframeLayer=pair.name;
  c.setAttribute('aria-hidden','true');
  c.style.cssText='all:initial;position:fixed;display:block;top:0;left:0;pointer-events:none;user-select:none;transform-origin:0 0;width:'+c.width+'px;height:'+c.height+'px;z-index:'+layer;
  try{
    const context=c.getContext('2d');
    if(!context)return 0;
    context.drawImage(img,0,0,c.width,c.height);
    pair.canvas=c;
    apply(pair,from);
    if(!c.style.clipPath||!c.style.transform)return 0;
    doc.body.append(c);
    if(c.offsetParent)return 0;
    pair.mask=img.animate([{opacity:0},{opacity:0}],{duration:1,fill:'both'});
    if(doc.defaultView.getComputedStyle(img).opacity!=='0')return 0;
    held.set(img,pair);
    return c.width*c.height;
  }catch{return 0}
  finally{
    if(held.get(img)!==pair){
      pair.mask?.cancel();
      c.remove();
      c.width=c.height=0;
    }
  }
}

// Call once before changing the layout. Call the returned play() immediately
// after the DOM commit, before paint. It returns an idempotent cleanup.
export function reframe(root,{lead='',duration=620,stagger=28,arc=0,tilt=0,layer=20}={}) {
  value(duration,0,1800);value(stagger,0,120);value(arc,-.5,.5);value(tilt,-20,20);
  if(!Number.isInteger(layer)||layer<0||layer>2147483600)throw new RangeError('Bad layer');
  const doc=root?.ownerDocument,win=doc?.defaultView;
  if(!win||!root.querySelectorAll)throw new TypeError('Expected a mounted root');
  const ticket={};
  tickets.set(root,ticket);
  const rest=win.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const off=()=>!duration||doc.hidden||rest.matches||!root.isConnected||!doc.body;
  if(off()){
    active.get(root)?.();
    return ()=>noop;
  }
  const time=win.performance.now(),sx=win.scrollX,sy=win.scrollY;
  const before=read(root,win);
  return function play(){
    if(tickets.get(root)!==ticket)return noop;
    tickets.delete(root);
    active.get(root)?.();
    if(!before.size||off()||win.scrollX!==sx||win.scrollY!==sy||win.performance.now()-time>1000)return noop;
    const after=read(root,win),pairs=[];
    for(const [name,b] of after){
      const a=before.get(name);
      if(!a||!b.img||!same(a,b)||held.has(b.img))continue;
      if(Object.keys(b.pose).every(k=>Math.abs(a.pose[k]-b.pose[k])<.15))continue;
      pairs.push({img:b.img,name,from:a.pose,to:b.pose,url:b.url});
    }
    if(!pairs.length||pairs.length>8)return noop;
    pairs.sort((a,b)=>Number(b.name===lead)-Number(a.name===lead));
    const live=[];
    let pixels=5_000_000;
    const dpr=Math.min(2,win.devicePixelRatio||1);
    // Keep room for small neighbours when the leading photograph is large.
    for(const [i,pair] of pairs.entries()){
      const used=lift(pair,doc,layer+pairs.length-i,dpr,pixels-(pairs.length-i-1)*150000);
      if(used){
        pixels-=used;
        pair.delay=Math.min(180,i*stagger);
        live.push(pair);
      }
    }
    if(!live.length)return noop;
    const start=win.performance.now(),controller=new win.AbortController();
    const on={signal:controller.signal};
    let frame=0,dead=false;
    function stop(){
      if(dead)return;
      dead=true;
      win.cancelAnimationFrame(frame);
      controller.abort();
      for(const item of live){
        item.mask.cancel();
        if(held.get(item.img)===item)held.delete(item.img);
        item.canvas.remove();
        item.canvas.width=item.canvas.height=0;
      }
      active.delete(root);
    }
    function draw(now){
      if(dead)return;
      if(off()||now-start>=duration+live[live.length-1].delay)return stop();
      for(const p of live){
        if(!root.contains(p.img)||!p.canvas.isConnected||imageURL(p.img)!==p.url||
           p.mask.playState==='idle')return stop();
        const t=clamp((now-start-p.delay)/duration);
        const u=t*t*(3-2*t);
        apply(p,betweenWindows(p.from,p.to,u,arc,p.name===lead?tilt:0));
      }
      frame=win.requestAnimationFrame(draw);
    }
    active.set(root,stop);
    for(const event of ['resize','beforeprint','pagehide'])win.addEventListener(event,stop,on);
    win.addEventListener('scroll',stop,{signal:controller.signal,capture:true,passive:true});
    doc.addEventListener('visibilitychange',stop,on);
    rest.addEventListener('change',stop,on);
    frame=win.requestAnimationFrame(draw);
    return stop;
  };
}
