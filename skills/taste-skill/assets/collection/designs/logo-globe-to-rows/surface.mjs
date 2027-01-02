// R196, Logo globe to rows. Fibonacci sphere, quaternion trackball and per-item row delay.
// The proof uses real SVG paths as surface decals instead of a separate set of logo textures.
const {sin,cos,hypot,sqrt,max,min,PI,floor}=Math
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const lerp=(a,b,t)=>a+(b-a)*t
function spherePoint(i,n){
      const y=1-2*(i+.5)/n
      const a=i*2.39996323,r=sqrt(max(0,1-y*y))
      return {x:r*cos(a),z:r*sin(a),y}
    }
    function rotate(q,x,y,theta){
      const [a,b,c,d]=q,s=sin(theta*.5),v=cos(theta*.5)
      const X=x*s,Y=y*s
      const out=[v*a+X*d+Y*c,v*b+Y*d-X*c,v*c+X*b-Y*a,v*d-X*a-Y*b]
      const k=1/hypot(...out)
      return out.map(n=>n*k)
    }
    function orient(p,rotation){
       const [a,b,c,d]=rotation
       const x=2*(b*p.z-c*p.y),y=2*(c*p.x-a*p.z),z=2*(a*p.y-b*p.x)
       return {x:p.x+d*x+b*z-c*y,y:p.y+d*y+c*x-a*z,z:p.z+d*z+a*y-b*x}
    }
// Pair nearby items before moving. Sorting both surfaces along their wider
// axis partitions them into the same regions. Every mark gets a unique slot.
function assignSlots(coords,columns,rotation) {
 const slots=coords.map(({i})=>({x:i%columns,y:floor(i/columns),i}))
 const source=coords.map(p=>({...orient(p,rotation),i:p.i}))
 const order=[]
 function split(from,to) {
  if(from.length<=1){if(from.length)order[from[0].i]=to[0].i;return}
  const extent=k=>max(...to.map(p=>p[k]))-min(...to.map(p=>p[k]))
  const x=extent('x')>=extent('y'),first=x?'x':'y',second=x?'y':'x'
  const compare=(a,b)=>a[first]-b[first]||a[second]-b[second]
  from.sort(compare);to.sort(compare)
  const half=floor(to.length/2)
  split(from.slice(0,half),to.slice(0,half));split(from.slice(half),to.slice(half))
 }
 split(source,slots)
 return order
}
export function globe(canvas,paths,options={}) {
 if(!Array.isArray(paths)||!paths.length||paths.length>720)throw Error("Supply one to 720 paths in a square viewBox.")
 const doc=canvas.ownerDocument,win=doc.defaultView,ctx=canvas.getContext('2d')
 const motion=win.matchMedia('(prefers-reduced-motion: reduce)')
 const {duration=1.1,speed=.082,units=256,ink='#141c17',accent='#fffedb',cue=()=>{},count=paths.length}=options
 const coords=paths.slice(0,count).map((d,i)=>({...spherePoint(i,count),i,d:new win.Path2D(d)}))
 const stop=new AbortController(),on=(n,k,cb,extra={})=>n.addEventListener(k,cb,{signal:stop.signal,...extra})
 if(!Number.isInteger(count)||count<1||count>paths.length||!(units>0)||duration<0||!Number.isFinite(speed))throw RangeError('Check the icon count, units and timing.')
 let rotation=rotate([0,0,0,1],.86,.51,options.angle??.73),visible=false,raf=0,active=true,hover=false,probe=false
 let width=0,h=0,R=0,down=null,mx=-1,my=-1,hot=-1,last=0,turn=speed,vy=0,morph=+!!options.grid,rows=+!!options.grid
 const columns=clamp(Math.round(options.columns||Math.ceil(sqrt(count))),1,count)
 let slots=options.nearest&&rows?assignSlots(coords,columns,rotation):null
 let highlight=-1
 const project=()=>coords.map(item=>{
  const {x,y,z}=orient(item,rotation)
  const k=slots?.[item.i]??item.i,cell=min(width/columns,h/Math.ceil(count/columns))
  const gx=width/2+(k%columns-(columns-1)/2)*cell,gy=h/2+(floor(k/columns)-(Math.ceil(count/columns)-1)/2)*cell
  const delay=k/max(1,count-1)*.095,q=smooth(delay,.905+delay,morph)
  const X=lerp(width/2+x*R,gx,q),Y=lerp(h/2+y*R,gy,q)
  const b=(options.symbol||2.82)*R/sqrt(count),D=lerp(b,cell*.72,smooth(0,.70,q))*(1-.09*sin(PI*q))
  const proj=z<0?smooth(.39,.92,q):lerp(z,1,q),size=D*(.97+.1*proj)
  return {...item,X,Y,z:proj,x,y,size,q}
 }).filter(t=>t.z>0).sort((a,b)=>a.z-b.z)
 function draw() {
  const view=project()
  ctx.setTransform(canvas.width/width,0,0,canvas.height/h,0,0)
  ctx.clearRect(0,0,width,h)
  // A stationary pointer in a gap must not capture the next passing mark.
  // Keep the current mark only as long as it is still under the pointer.
  hot=-1
  if(mx>=0 && (probe||highlight>=0) && (options.cue||options.onHighlight)){
   for(const p of view)if((probe||p.i===highlight)&&p.z>.12&&hypot(mx-p.X,my-p.Y)<p.size*(p.z*.17+.39))hot=p.i
  }
  probe=false
  for(const p of view){
   const {i,x,y,z,X,Y,q,size}=p
   ctx.save()
   ctx.translate(X,Y)
   const dx=size/units*(i===hot?1.18:1)
   const f=(1-z)/(x*x+y*y||1)
   ctx.transform(dx*(1-x*x*f),-dx*x*y*f,-dx*x*y*f,dx*(1-y*y*f),0,0)
   ctx.rotate((1-q)*x*y*.4)
   ctx.translate(-units/2,-units/2)
   ctx.globalAlpha=clamp(.28+z*.88)*smooth(.005,.16,z)
   ctx.fillStyle=i===hot||options.parts?.includes(i)?accent:ink
   ctx.fill(p.d)
   ctx.restore()
  }
  if(highlight!==hot){
   highlight=hot
   options.onHighlight?.(hot)
  }
  canvas.style.cursor=down?'grabbing':hot>=0&&options.cue?'pointer':'grab'
 }
 function request(){if(!raf&&visible&&!doc.hidden&&width&&h)raf=win.requestAnimationFrame(update)}
 const orbit=()=>active&&!down&&!motion.matches&&!rows&&morph===0
 function update(now){
  raf=0
  const dt=last?min(.06,(now-last)/1000):0
  last=now
  if(motion.matches||!duration)morph=rows
  if(orbit()){
   turn=lerp(turn,hover&&hot>=0?0:speed,1-Math.exp(-dt*5.7))
   vy*=Math.exp(-dt*5.7)
   rotation=rotate(rotation,0,1,turn*dt)
   rotation=rotate(rotation,1,0,vy*dt)
  }
  if(morph!==rows)morph+=clamp(rows-morph,-dt/duration,dt/duration)
  draw()
  // The return to the sphere can settle during this tick. Decide whether
  // to continue from its new pose or the last row frame will stop the spin.
  if((orbit()&&(Math.abs(turn)+Math.abs(vy)>.0005||((!hover||hot<0)&&speed)))||morph!==rows)request()
  else last=0
 }
 const resize=new win.ResizeObserver(()=>{
  width=canvas.clientWidth;h=canvas.clientHeight
  const scale=min(2.5,win.devicePixelRatio||1)
  canvas.width=Math.round(width*scale);canvas.height=Math.round(h*scale)
  R=min(width,h)*(options.radius||.485)
  request()
 })
 resize.observe(canvas)
 const io=new win.IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;request()})
 io.observe(canvas)
 const point=e=>{
  const b=canvas.getBoundingClientRect()
  mx=(e.clientX-b.left)*width/(b.width||1)
  my=(e.clientY-b.top)*h/(b.height||1)
  probe=true
 }
 // Scrolling can put a canvas under an idle mouse. Wait for a movement
 // within the canvas or a deliberate press before inspecting a symbol.
 on(canvas,'pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return
  point(e)
  down={id:e.pointerId,x:mx,y:my,r:rotation,t:morph,dist:0}
  canvas.setPointerCapture(e.pointerId)
  request()
 })
 on(canvas,'pointermove',e=>{
  if(!e.isPrimary)return
  hover=e.pointerType==='mouse'
  point(e)
  if(down)down.dist=max(down.dist,hypot(mx-down.x,my-down.y))
  if(down&&!morph&&R>0){
   const dx=mx-down.x,dy=my-down.y,len=hypot(dx,dy)
   rotation=rotate(down.r,-dy/(len||1),dx/(len||1),len/R)
   turn=clamp((e.movementX||0)*.14,-1.34,1.34);vy=clamp(-(e.movementY||0)*.14,-1.34,1.34)
  }
  request()
 })
 on(canvas,'pointerenter',e=>{hover=e.pointerType==='mouse'})
 on(canvas,'pointerleave',()=>{hover=false;mx=my=-1;request()})
 on(canvas,'pointerup',e=>{
  if(down?.id!==e.pointerId)return
  point(e)
  if(visible&&width&&h)draw()
  if(down.dist<7&&hot!==-1)cue(hot)
  if(e.pointerType!=="mouse")mx=my=-1
  down=null
  request()
 })
 on(canvas,'pointercancel',()=>{down=null;hover=false;mx=my=-1;request()})
 on(canvas,'lostpointercapture',()=>{down=null;request()})
 on(doc,'visibilitychange',()=>{
  if(doc.hidden){hover=false;mx=my=-1;probe=false}
  last=0
  request()
 })
 on(motion,'change',()=>{last=0;request()})
 return {
  pause(v){active=!v;request()},
  grid(v){
   if(v&&!morph&&options.nearest)slots=assignSlots(coords,columns,rotation)
   rows=Number(!!v)
   request()
  },
  destroy(){win.cancelAnimationFrame(raf);stop.abort();resize.disconnect();io.disconnect()}
 }
}
