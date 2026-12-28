export const meta={
  id:'pleated-ray',title:'Pleated ray',kind:'component',ratio:1.75,
  tags:['pleating','surface','light','sculpture'],
  use:'Tuck a collection name to the left of a turning sheet of knife pleats.',
  interaction:'Pull sideways to wind the sheet. Arrow keys open and close its folds.',
  defaults:{paper:'#051c20',ink:'#229888',accent:'#ecffc4',folds:18,opening:.58,duration:6600}
}
export function mount(root,p,api) {
  api.css(`
    .lightfold{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y}
    .lightfold:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
  `)
  const canvas=api.el('canvas',{class:'lightfold',tabindex:0,role:'slider','aria-label':'Opening of the pleated sheet','aria-valuemin':0,'aria-valuemax':100},root)
  const c=canvas.getContext('2d',{alpha:false})
  const swatch=api.el('canvas').getContext('2d',{willReadFrequently:true})
  const tone=color=>{swatch.fillStyle=color;swatch.fillRect(0,0,1,1);return swatch.getImageData(0,0,1,1).data}
  const night=tone(p.paper),green=tone(p.ink),lime=tone(p.accent)
  const clip=x=>Math.min(1,Math.max(0,x))
  const ramp=new Uint32Array(512),bytes=new Uint8ClampedArray(ramp.buffer)
  for(let i=0;i<512;i++){
    const a=clip(i/239),b=clip((i-239)/272)
    for(let k=0;k<3;k++)bytes[i*4+k]=(night[k]+a*(green[k]-night[k]))*(1-b)+b*lime[k]
    bytes[4*i+3]=255
  }
  const m=Math.max(6,Math.min(36,Math.round(p.folds)))*2, n=54
  const mesh=Array.from({length:(m+1)*(n+1)},()=>({x:0,y:0,z:0}))
  let clock=0,pull=clip(+p.opening),w,h,frame,pixels,depth

  // Span interpolation keeps the reflected strip continuous on each facet
  // and lets hidden folds pass behind their neighbours.
  function triangle(a,b,c,va,vb,vc) {
    const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y
    const det=bx*cy-cx*by
    if(Math.abs(det)<.01)return
    const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),x1=Math.min(w-1,Math.floor(Math.max(a.x,b.x,c.x)))
    const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))),y1=Math.min(h-1,Math.floor(Math.max(a.y,b.y,c.y)))
    const du=cy/det,dv=-by/det
    for(let y=y0;y<=y1;y++){
      let u=((x0-a.x)*cy-(y-a.y)*cx)/det, v=((y-a.y)*bx-(x0-a.x)*by)/det
      for(let x=x0,i=y*w+x0;x<=x1;x++,i++,u+=du,v+=dv){
        if(u<-.00001||v<-.00001||u+v>1.00001)continue
        const z=a.z+u*(b.z-a.z)+v*(c.z-a.z)
        if(z<depth[i])continue
        depth[i]=z
        const gloss=va+u*(vb-va)+v*(vc-va)
        pixels[i]=ramp[Math.min(511,Math.max(0,gloss|0))]
      }
    }
  }

  function fold(){
    const t=clock*Math.PI*2, sin=Math.sin,cos=Math.cos
    const extent=Math.min(h,w*1.14),x0=w*(.5+.182*clip((w/h-.83)/.8)),y0=.5*h
    const rot=-.45+.13*sin(t),cr=cos(rot),sr=sin(rot)
    pixels.fill(ramp[0]);depth.fill(-10)
    for(let i=0;i<=n;i++){
      const u=i/n, a=u-.5
      const angle=1.48+(.91+1.79*pull)*a+.57*sin(5.3*a+t)+.88*(pull-.54)
      const reach=(.515+.14*cos(a*7+.6*sin(t)))*(.87+pull*.27)
      const width=.028+.03*pull
      for(let j=0;j<=m;j++){
        const point=mesh[i*(m+1)+j], v=j/m*2-1
        const vx=v*reach,vz=-.21*v*v+(j%2?width:0)+.036*sin(v*4+5*a-t)
        const x=vx*cos(angle)+vz*sin(angle)+.131*sin(5*u+.46*cos(t))
        const y=a*1.83+.10*sin(v*2.7+t)*cos(3*a)
        const z=-vx*sin(angle)+vz*cos(angle)
        const perspective=extent/(1.27-.42*z)
        point.x=x0+perspective*(x*cr-y*sr)
        point.y=y0+perspective*(x*sr+y*cr)
        point.z=z
      }
    }
    const row=new Float32Array(n+1)
    for(let j=0;j<m;j++){
      for(let i=0;i<=n;i++){
        const k=i*(m+1)+j
        const a=mesh[k], b=mesh[k+1], top=mesh[Math.max(0,i-1)*(m+1)+j], end=mesh[Math.min(n,i+1)*(m+1)+j]
        const dx=(b.x-a.x)/extent,dy=(b.y-a.y)/extent,dz=b.z-a.z
        const ex=(end.x-top.x)/extent,ey=(end.y-top.y)/extent,ez=end.z-top.z
        const nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex
        const mag=Math.hypot(nx,ny,nz)||1
        const diffuse=Math.abs((-.43*nx-.64*ny+.63*nz)/mag)
        const reflection=1-Math.abs((.82*nx-.37*ny+.43*nz)/mag)
        const spot=.5+.5*cos(i/n*7+.77*j/m+t)
        row[i]=34+diffuse*(144+143*spot)+258*reflection**4+39*a.z+77*(j%2)
      }
      for(let i=0;i<n;i++){
        const k=i*(m+1)+j, q=k+m+1
        const a=mesh[k],b=mesh[k+1],d=mesh[q],e=mesh[q+1]
        const v=row[i],u=row[i+1], left=j%2?1:.48,right=j%2?.48:1
        triangle(a,b,d,left*v,right*v,left*u)
        triangle(d,b,e,left*u,right*v,right*u)
      }
    }
    c.putImageData(frame,0,0)
  }
  function wind(v){
    pull=clip(v);canvas.setAttribute('aria-valuenow',Math.round(pull*100));fold()
  }
  api.resize((a,b)=>{
    const d=Math.min(1.65,Math.sqrt(1000000/Math.max(1,a*b)),1810/Math.max(1,a,b))
    w=canvas.width=Math.max(1,Math.round(a*d));h=canvas.height=Math.max(1,Math.round(b*d))
    frame=c.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h)
    wind(pull)
  })
  function press(e){
    api.stop();const b=canvas.getBoundingClientRect()
    wind((e.clientX-b.left)/Math.max(1,b.width))
  }
  api.on(canvas,'pointerdown',e=>{if(e.button===0){canvas.setPointerCapture(e.pointerId);press(e)}})
  api.on(canvas,'pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))press(e)})
  api.on(canvas,'keydown',e=>{
    const v={Home:0,End:1,ArrowRight:pull+.04,ArrowLeft:pull-.04,ArrowDown:pull-.04,ArrowUp:pull+.04}[e.key]
    if(typeof v==='number'){api.stop();e.preventDefault();wind(v)}
  })
  function seek(t){clock=t;fold()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
