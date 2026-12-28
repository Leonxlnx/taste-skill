// Carry one still photograph into the next part of the page. Measure the
// projected corners of two mounts so a rotated or tilted album can receive it.
const attached=new WeakSet();
const unit=t=>Math.max(0,Math.min(1,t));
const mean=p=>p.reduce((sum,v)=>sum+v/4,0);
const center=q=>[mean(q.map(p=>p[0])),mean(q.map(p=>p[1]))];
const valid=q=>Array.isArray(q)&&q.length===4&&
  [0,1,2,3].every(i=>Array.isArray(q[i])&&q[i].length===2&&q[i].every(Number.isFinite))&&q.every(([x,y],i)=>{
  const [a,b]=q[(i+1)%4],[u,v]=q[(i+2)%4];
  return (a-x)*(v-y)-(b-y)*(u-x)>1;
});

// Input in TL, TR, BR, BL order. The returned matrix maps a rectangle
// in CSS pixels to the four observed corners after perspective division.
export function plane(q,w,h){
  if(!(Number.isFinite(w)&&Number.isFinite(h)&&w>0&&h>0&&valid(q)))return null;
  const [[x,y],[a,b],[c,d],[e,f]]=q;
  const r=a-c,s=e-c,u=b-d,v=f-d;
  const dx=x-a+c-e,dy=y-b+d-f;
  const det=r*v-s*u;
  const g=(dx*v-s*dy)/det,k=(r*dy-dx*u)/det;
  if(Math.min(1+g,1+k,1+g+k)<.02)return null;
  const matrix=[
    ((1+g)*a-x)/w,((1+g)*b-y)/w,0,g/w,
    ((1+k)*e-x)/h,((1+k)*f-y)/h,0,k/h,
    0,0,1,0,x,y,0,1
  ];
  return matrix.every(Number.isFinite)?matrix:null;
}

// Take off while the other copy is still outside the viewport. Finish
// after the first one has left. A close pair is better left alone.
export function crossing(a,b,port,options={}){
  if(!valid(a)||!valid(b)||!Number.isFinite(port)||port<=0)return null;
  const [x,y]=center(a),[u,v]=center(b),dist=v-y;
  const low=Math.max((options.from??.35)*port,port+2+y-Math.min(...b.map(p=>p[1])));
  const high=Math.min((options.to??.64)*port,v-Math.max(...a.map(p=>p[1]))-2);
  if(low>.78*port||high<.22*port||dist+low-high<60)return null;
  const t=unit((low-y)/(dist+low-high));
  if(!t||t>=1)return null;
  const beat=Math.sin(t*Math.PI);
  const k=t*t*(3-2*t);
  // Keep the vertical path tied to the visitor's scroll speed. Ease only
  // the change in size and horizontal position to avoid a dip on long pages.
  const ox=x+(u-x)*k+beat*(options.arc??0)*port;
  const oy=y+(v-y)*t;
  const turn=beat*(options.roll??0)*Math.PI/180;
  const cs=Math.cos(turn),sn=Math.sin(turn);
  const pitch=beat*(options.pitch??0)*Math.PI/180;
  const ct=Math.cos(pitch),st=Math.sin(pitch);
  const zoom=1+beat*(options.lift??0);
  const corners=a.map(([px,py],i)=>{
    const dx=((1-k)*(px-x)+k*(b[i][0]-u))*zoom;
    const dy=((1-k)*(py-y)+k*(b[i][1]-v))*zoom;
    const f=1/(1+st*dy/(port*1.6));
    return [ox+f*(cs*dx-sn*dy*ct),oy+f*(sn*dx+cs*dy*ct)];
  });
  return valid(corners)?{t,corners}:null;
}

export function handoff(source,target,options={}){
  const doc=source?.ownerDocument,win=doc?.defaultView;
  if(!win||source===target||target?.ownerDocument!==doc||!doc.body||
     [source,target].some(e=>e.localName!=='img'||attached.has(e)))throw Error('Use two available images on one page.');
  const {start=source.parentElement,end=target.parentElement,minWidth=0,from=.35,to=.64,arc=0,lift=0,roll=0,pitch=0,layer=2}=options;
  if(!start?.contains(source)||!end?.contains(target)||start===end||
     [start,end].some(e=>!(e instanceof win.HTMLElement)||['picture','img'].includes(e.localName))||
     ![minWidth,from,to,arc,lift,roll,pitch,layer].every(Number.isFinite)||minWidth<0||minWidth>32000||
     from<0||from>1||to<0||to>1||Math.abs(arc)>.45||lift<-.75||lift>1||
     Math.abs(roll)>70||Math.abs(pitch)>64||!Number.isInteger(layer)||Math.abs(layer)>1e6)
    throw Error('Check image mounts and motion options.');
  const rest=win.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const controller=new win.AbortController();
  const listen=(el,name,fn)=>el.addEventListener(name,fn,{passive:true,signal:controller.signal});
  let raf=0,dead=false,paused=false,printing=false,drawn='',canvas=null;
  const masks=[],probes=[];
  function mount(el){
    const tips=[];
    for(const [x,y] of [[0,0],[1,0],[1,1],[0,1]]){
      const dot=doc.createElement('span');
      dot.setAttribute('aria-hidden','true');
      dot.style.cssText='all:initial;display:block;position:absolute;pointer-events:none;visibility:hidden;left:'+(100*x)+'%;top:'+(100*y)+'%;width:0;height:0';
      el.appendChild(dot);probes.push(dot);tips.push(dot);
    }
    return tips;
  }
  // The slot and the image each use a padding-free border box. Only
  // object-fit:contain (centred) needs extra space around the photograph.
  function quad(el,tips,img){
    const w=el.clientWidth,h=el.clientHeight;
    if(!w||!h||!img.naturalWidth||!img.naturalHeight||
       Math.abs(img.clientWidth-w)>2||Math.abs(img.clientHeight-h)>2)return null;
    const corners=tips.map(t=>{const r=t.getBoundingClientRect();return [r.left,r.top]});
    const m=plane(corners,w,h);
    if(!m)return null;
    // In a narrow column the mount may no longer be the containing
    // block. Do not send the photo to coordinates from a different box.
    const rect=img.getBoundingClientRect();
    const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]);
    if(Math.max(Math.abs(Math.min(...xs)-rect.left),Math.abs(Math.max(...xs)-rect.right),
       Math.abs(Math.min(...ys)-rect.top),Math.abs(Math.max(...ys)-rect.bottom))>2)return null;
    const style=win.getComputedStyle(img);
    if(style.visibility!=='visible'||style.objectPosition!=='50% 50%'||
       style.padding!=='0px'||style.borderWidth!=='0px')return null;
    const r=img.naturalWidth/img.naturalHeight;
    if(style.objectFit!=='contain'&&Math.abs(w/h/r-1)>.006)return null;
    const dx=Math.max(0,(w-h*r)/2),dy=Math.max(0,(h-w/r)/2);
    return [[dx,dy],[w-dx,dy],[w-dx,h-dy],[dx,h-dy]].map(([x,y])=>{
      const z=1+m[3]*x+m[7]*y;
      return [(m[0]*x+m[4]*y+m[12])/z,(m[1]*x+m[5]*y+m[13])/z];
    });
  }
  function clear(){
    if(!canvas)return;
    for(const mask of masks)mask.cancel();
    masks.length=0;
    canvas.remove();
    canvas.width=canvas.height=0;
    canvas=null;drawn='';
  }
  function present(pose){
    const url=source.currentSrc||source.src;
    if(canvas&&drawn!==url)clear();
    if(!canvas){
      const base=doc.createElement('canvas');
      const scale=Math.min(1,2048/Math.max(source.naturalWidth,source.naturalHeight));
      base.width=Math.max(1,Math.round(source.naturalWidth*scale));
      base.height=Math.max(1,Math.round(source.naturalHeight*scale));
      const ctx=base.getContext('2d');
      if(!ctx||!source.animate||!target.animate)return;
      try{ctx.drawImage(source,0,0,base.width,base.height)}catch{return}
      base.dataset.handoff='';
      base.setAttribute('aria-hidden','true');
      base.style.cssText='display:block;position:fixed;max-width:none;max-height:none;min-width:0;min-height:0;border:0;padding:0;margin:0;pointer-events:none;user-select:none;top:0;left:0;transform-origin:0 0;width:'+base.width+'px;height:'+base.height+'px;z-index:'+layer;
      doc.body.appendChild(base);
      canvas=base;drawn=url;
      // A transformed page root can capture fixed-position children.
      if(base.offsetParent){clear();return}
      // Do not change the accessibility tree or write to the source styles.
      try{
        for(const img of [source,target])masks.push(img.animate([{opacity:0},{opacity:0}],{duration:1,fill:'both'}));
      }catch{clear();return}
      if([source,target].some(img=>win.getComputedStyle(img).opacity!=='0')){clear();return}
    }
    const m=plane(pose.corners,canvas.width,canvas.height);
    if(!m){clear();return}
    canvas.style.transform='matrix3d('+m.join(',')+')';
    canvas.style.setProperty('--air',String(Math.sin(pose.t*Math.PI)));
  }
  const a=mount(start),b=mount(end);
  attached.add(source);attached.add(target);
  function paint(){
    raf=0;
    if(dead)return;
    if(doc.hidden||printing||rest.matches||win.innerWidth<minWidth||
       !source.isConnected||!target.isConnected||!start.contains(source)||!end.contains(target)||
       !source.complete||!target.complete||!source.naturalWidth||!target.naturalWidth||
       Math.abs((source.naturalWidth/source.naturalHeight)/(target.naturalWidth/target.naturalHeight)-1)>.012||
       (source.currentSrc||source.src)!==(target.currentSrc||target.src)&&
       (!source.dataset.handoffKey||source.dataset.handoffKey!==target.dataset.handoffKey))return clear();
    const port=win.innerHeight;
    if(start.getBoundingClientRect().top>port||end.getBoundingClientRect().bottom<0){
      paused=false;clear();return;
    }
    const first=quad(start,a,source),last=quad(end,b,target);
    const pose=first&&last&&crossing(first,last,port,{from,to,arc,lift,roll,pitch});
    if(!pose){paused=false;clear();return}
    if(!paused)present(pose);
  }
  function schedule(){
    if(!dead&&!raf)raf=win.requestAnimationFrame(paint);
  }
  function finish(){if(canvas){paused=true;clear()}}
  listen(win,'scroll',schedule);listen(win,'resize',schedule);listen(win,'pageshow',schedule);
  listen(doc,'visibilitychange',()=>doc.hidden?clear():schedule());listen(rest,'change',schedule);
  listen(win,'pagehide',clear);
  doc.addEventListener('scroll',schedule,{capture:true,passive:true,signal:controller.signal});
  listen(win,'beforeprint',()=>{printing=true;clear()});
  listen(win,'afterprint',()=>{printing=false;schedule()});
  for(const img of [source,target]){listen(img,'load',schedule);listen(img,'error',clear)}
  const observer=win.ResizeObserver?new win.ResizeObserver(schedule):null;
  if(observer)for(const el of [source,target,start,end,doc.body])observer.observe(el);
  const changes=win.MutationObserver?new win.MutationObserver(schedule):null;
  if(changes)for(const img of [source,target])
    changes.observe(img,{attributeFilter:['src','srcset','sizes','data-handoff-key','hidden']});
  // A media change can animate an outer cover. Its transformed corners
  // are not observed by ResizeObserver, so measure again when it settles.
  for(const event of ['transitionend','transitioncancel','animationend','animationcancel'])
    listen(doc,event,e=>{if(e.target?.contains?.(source)||e.target?.contains?.(target))schedule()});
  schedule();
  return {
    refresh:schedule,
    finish,
    destroy(){
      if(dead)return;
      dead=true;controller.abort();observer?.disconnect();changes?.disconnect();
      win.cancelAnimationFrame(raf);
      clear();
      for(const el of probes)el.remove();
      attached.delete(source);attached.delete(target);
    }
  };
}
