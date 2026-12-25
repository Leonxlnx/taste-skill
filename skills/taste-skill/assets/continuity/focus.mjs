// Keep chosen parts of a photograph in view, clear of the actual words
// and controls that sit on top. With object-fit:cover exactly one axis
// has spare space. Solve in CSS pixels on that axis, without sampling
// the picture, redrawing it or guessing which parts matter.
const number = Number.isFinite;
const rect = b => b && [b.x,b.y,b.width,b.height].every(number) && b.width>=0 && b.height>=0;
const point = p => number(p) && p>=0 && p<=1;
const clamp = (x,l,r) => Math.min(r,Math.max(l,x));

export function frameSubject(frame,aspect,areas,options={}) {
  const {prefer=[.5,.5],avoid=[],padding=0,gap=0}=options;
  const pad=Array.isArray(padding)?padding:[padding,padding,padding,padding];
  if(!rect(frame)||!number(aspect)||aspect<=0)throw new RangeError('Provide a frame and a positive photo aspect ratio.');
  if(!Array.isArray(prefer)||prefer.length!==2||![...prefer].every(point)||
     !number(gap)||gap<0||pad.length!==4||![...pad].every(x=>number(x)&&x>=0))
    throw new RangeError('Use nonnegative CSS gaps and two position fractions.');
  if(!Array.isArray(areas)||!areas.length||areas.length>64||![...areas].every(p=>
     Array.isArray(p)&&p.length===4&&p.every(point)&&p[0]<p[2]&&p[1]<p[3]))
    throw new RangeError('Mark each subject as [left, top, right, bottom] on the full image, from 0 to 1.');
  if(!Array.isArray(avoid)||avoid.length>64||![...avoid].every(rect))
    throw new RangeError('Use overlay rectangles in the same coordinates as the frame.');
  const {x,y,width:w,height:h}=frame;
  if(!w||!h)return null;
  const across=h*aspect>w;
  const along=across?0:1,cross=1-along;
  const length=across?w:h,depth=across?h:w;
  const full=across?h*aspect:w/aspect;
  const spare=Math.max(0,full-length);
  const [t,r,b,l]=pad;
  const [start,end,near,far]=across?[l,r,t,b]:[t,b,l,r];
  const forbidden=[];
  let lo=0,hi=spare;
  if(!number(full))return null;
  for(const area of areas){
    const u=area[cross]*depth,v=area[cross+2]*depth;
    if(u<near-1e-8||v>depth-far+1e-8)return null;
    const a=area[along]*full,z=area[along+2]*full;
    lo=Math.max(lo,z+end-length);
    hi=Math.min(hi,a-start);
    if(lo>hi+1e-8)return null;
    if(lo>hi)lo=hi=clamp((lo+hi)/2,0,spare);
    for(const box of avoid){
      if(!box.width||!box.height)continue;
      const [m,n,s,d]=across?[box.x-x,box.y-y,box.width,box.height]:[box.y-y,box.x-x,box.height,box.width];
      if(v<=n-gap+1e-8||u>=n+d+gap-1e-8)continue;
      forbidden.push([a-(m+s+gap),z-(m-gap)]);
    }
  }
  // An exact fit between two obstructions is valid. Intervals are open.
  // Choose the closest permissible position to the intended composition.
  let score=Infinity,best;
  const intent=spare*prefer[along];
  function consider(l,r){
    if(l>r)return;
    const pos=clamp(intent,l,r);
    const cost=Math.abs(pos-intent);
    if(cost<score){best=pos;score=cost}
  }
  for(const [a,z] of forbidden.sort((a,b)=>a[0]-b[0])){
    if(z<=lo+1e-8)continue;
    if(a>=hi-1e-8)break;
    if(a>=lo-1e-8)consider(lo,clamp(a,lo,hi));
    lo=Math.max(z,lo);
    if(lo>hi+1e-8)break;
    lo=Math.min(lo,hi);
  }
  consider(lo,hi);
  if(best===undefined)return null;
  const position=[...prefer];
  if(spare>0)position[along]=best/spare;
  return {position,css:position.map(n=>n*100+'%').join(' ')};
}

// A thin optional adapter for a borderless image in an ordinary layout.
// Preserve the author's image and style on failure, replacement or unmount.
// Call refresh after a change in overlay position without a size change.
const links=new WeakMap();
export function protectSubject(image,areas,options={}) {
  if(!image||image.tagName!=='IMG')throw new TypeError('Expected an image.');
  const {avoid=[],prefer,padding,gap}=options;
  const win=image.ownerDocument.defaultView;
  if(!Array.isArray(avoid)||avoid.length>64||[...avoid].some(el=>!el||el.ownerDocument!==image.ownerDocument||typeof el.getBoundingClientRect!=='function'))
    throw new TypeError('Provide the elements covering the picture.');
  // Check coordinates before taking ownership, even when decode is pending.
  frameSubject({x:0,y:0,width:0,height:0},1,areas,{prefer,padding,gap});
  links.get(image)?.destroy();
  const prop='object-position',s=image.style;
  const previous=s.getPropertyValue(prop),priority=s.getPropertyPriority(prop);
  let frame=0,closed=false,written;
  function reset(){
    if(written!==undefined&&s.getPropertyValue(prop)===written){
      if(previous)s.setProperty(prop,previous,priority);
      else s.removeProperty(prop);
    }
    written=undefined;
  }
  function refresh(){
    if(closed)return null;
    const valid=image.complete&&image.naturalWidth&&image.naturalHeight&&
      image.isConnected&&win.getComputedStyle(image).objectFit==='cover';
    const result=valid?frameSubject(image.getBoundingClientRect(),
      image.naturalWidth/image.naturalHeight,areas,
      {prefer,padding,gap,avoid:avoid.filter(el=>el.isConnected&&win.getComputedStyle(el).visibility!=='hidden').map(el=>el.getBoundingClientRect())}
    ):null;
    if(!result){reset();return null}
    s.setProperty(prop,result.css,priority);
    written=s.getPropertyValue(prop);
    return result;
  }
  function request(){
    if(!closed&&!frame)frame=win.requestAnimationFrame(()=>{frame=0;refresh()});
  }
  const sizes=win.ResizeObserver?new win.ResizeObserver(request):null;
  for(const el of [image,...avoid])sizes?.observe(el);
  win.addEventListener('resize',request);
  image.addEventListener('load',request);
  image.addEventListener('error',request);
  function destroy(){
    if(closed)return;
    closed=true;
    sizes?.disconnect();
    win.removeEventListener('resize',request);
    image.removeEventListener('load',request);
    image.removeEventListener('error',request);
    if(frame)win.cancelAnimationFrame(frame);
    reset();
    links.delete(image);
  }
  const controller={refresh,destroy};
  links.set(image,controller);
  refresh();
  return controller;
}
