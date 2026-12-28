export const meta={
  id:'citrus-bath',title:'Citrus bath',kind:'component',ratio:1.28,
  tags:['water','caustics','produce','ripples'],
  use:'View a still life through a moving sheet of water. Concentrated sunlight follows the crossing wave fronts.',
  interaction:'Tap to send out a wave or move the source by dragging. Arrows position the wave and Space sends it out.',
  defaults:{images:['@kitchen/2'],paper:'#bc3319',ink:'#fffdc6',depth:.92,sun:1.05,duration:4100}
}
export function mount(root,p,api){
  api.css(`
    img,canvas{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover}
    canvas{cursor:crosshair;touch-action:pinch-zoom}
    canvas:focus-visible{outline-offset:-6px}
  `)
  const fruit=api.el('img',{alt:'',draggable:false},root)
  const pool=api.el('canvas',{tabindex:0,role:'group','aria-label':'Refracting water. Tap to disturb the surface. Arrow keys move the ripple and Space repeats it.'},root)
  const ctx=pool.getContext('2d',{willReadFrequently:true})
  const clamp=(n,max=1)=>Math.max(0,Math.min(max,n))
  const sun=clamp(+p.sun,2),depth=clamp(+p.depth,1.8)
  let w,h,src,frame,ux,uy,jac,cols,rows,origin=[.34,.42],clock=0,ring=.19
  function ready(){
    if(!ctx||!fruit.naturalWidth||!w||!h)return
    pool.width=w;pool.height=h
    const scale=Math.max(w/fruit.naturalWidth,h/fruit.naturalHeight)
    const a=fruit.naturalWidth*scale,b=fruit.naturalHeight*scale
    ctx.drawImage(fruit,(w-a)*.5,(h-b)*.42,a,b)
    try {src=ctx.getImageData(0,0,w,h).data} catch {src=null;return}
    frame=ctx.createImageData(w,h)
    cols=Math.ceil(w/3)+3;rows=Math.ceil(h/3)+3
    ux=new Float32Array(cols*rows);uy=new Float32Array(cols*rows);jac=new Float32Array(cols*rows)
    draw()
  }
  function draw(){
    if(!src)return
    const m=Math.min(w,h),t=clock*6.2831853,amp=m*.021*depth
    // Cross seas, varying in wavelength and direction, evaluated on a coarse grid.
    for(let j=0,k=0;j<rows;j++)for(let i=0;i<cols;i++,k++){
      const x=3*(i-1)/m,y=3*(j-1)/m,rx=x-origin[0]*w/m,ry=y-origin[1]*h/m
      const d=Math.sqrt(rx*rx+ry*ry+.00015),z=d-(.055+ring*.82)
      const wave=1.96*Math.cos(z*59)*Math.exp(-z*z*51)*(1-.68*ring)/(d+.02)
      const u=x+.051*Math.sin(10*y+2.7*x-t)+.014*Math.cos(23*y-1.6*t)
      const v=y+.042*Math.cos(12*x-5.3*y+t)+.008*Math.sin(21*x+t*2)
      const ca=Math.sin(18*u-8*v+t),cb=Math.sin(11*u+22*v-2*t)
      const cc=Math.cos(28*v-17*u+t*1.6),cd=Math.sin(41*u+18*v-2*t)
      ux[k]=amp*(ca+.46*cb-.4*cc+.16*cd+rx*wave)
      uy[k]=amp*(-.45*ca+.92*cb+.71*cc+.07*cd+ry*wave)
    }
    const dst=frame.data
    // The local change in projected area estimates how much light reaches the floor.
    for(let j=1;j<rows-1;j++)for(let i=1;i<cols-1;i++){
      const n=j*cols+i
      const dx=(ux[n+1]-ux[n-1])*.18,dy=(uy[n+1]-uy[n-1])*.18
      const ex=(ux[n+cols]-ux[n-cols])*.18,ey=(uy[n+cols]-uy[n-cols])*.18
      jac[n]=(1+dx)*(1+ey)-dy*ex
    }
    for(let y=0,k=0;y<h;y++){
      const row=(1+Math.floor(y/3))*cols+1,b=y%3/3
      for(let x=0;x<w;x++,k+=4){
        const i=row+Math.floor(x/3),j=i+cols,a=x%3/3
        const lu=ux[i]+(ux[j]-ux[i])*b,ru=ux[i+1]+(ux[j+1]-ux[i+1])*b
        const lv=uy[i]+(uy[j]-uy[i])*b,rv=uy[i+1]+(uy[j+1]-uy[i+1])*b
        const du=lu+(ru-lu)*a,dv=lv+(rv-lv)*a
        const focus=(jac[i]*(1-a)+jac[i+1]*a)*(1-b)+(jac[j]*(1-a)+jac[j+1]*a)*b
        const convergence=1/(1+focus*focus*26)
        const bright=sun*(convergence*.91+1/(14+focus*focus*12))
        // Fold sampling back into the negative beyond the edge of the frame.
        let sx=Math.abs(x+du),sy=Math.abs(y+dv)
        if(sx>=w-1)sx=Math.abs(2*w-2-sx)
        if(sy>=h-1)sy=Math.abs(2*h-2-sy)
        sx=clamp(sx,w-1.001);sy=clamp(sy,h-1.001)
        const s=((sy|0)*w+(sx|0))*4,f=sx%1,g=sy%1
        const red=src[s]*(1-f)+src[s+4]*f,green=src[s+1]*(1-f)+src[s+5]*f,blue=src[s+2]*(1-f)+src[s+6]*f
        const l=s+4*w,exposure=.86+bright*.62+.09*du/m*35
        dst[k]=((1-g)*red+g*(src[l]*(1-f)+src[l+4]*f))*exposure+bright*103
        dst[k+1]=((1-g)*green+g*(src[l+1]*(1-f)+src[l+5]*f))*exposure+bright*152+9
        dst[k+2]=((1-g)*blue+g*(src[l+2]*(1-f)+src[l+6]*f))*exposure+bright*146+13
        dst[k+3]=255
      }
    }
    ctx.putImageData(frame,0,0)
  }
  function seek(t){clock=t;ring=.19+.81*t;origin=[.34+.3*t,.42+.14*Math.sin(Math.PI*t)];draw()}
  function play(){api.tween(p.duration,seek)}
  function cast(){
    const c=clock
    api.tween(p.duration*.63,t=>{clock=c+t*.47;ring=t;draw()})
  }
  let finger=null,queued
  function place(e){
    const rect=pool.getBoundingClientRect()
    origin=[clamp((e.clientX-rect.left)/rect.width),clamp((e.clientY-rect.top)/rect.height)]
  }
  api.on(pool,'pointerdown',e=>{
    if(e.button||finger!==null)return
    finger=e.pointerId;pool.setPointerCapture(finger);api.stop();place(e);ring=.06;draw()
  })
  api.on(pool,'pointermove',e=>{
    if(e.pointerId!==finger)return
    place(e)
    if(!queued)queued=api.frame(()=>{queued();queued=null;draw()})
  })
  api.on(pool,'lostpointercapture',e=>{if(e.pointerId===finger){finger=null;cast()}})
  api.on(pool,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown',' '].includes(e.key))return
    e.preventDefault();api.stop()
    origin[0]=clamp(origin[0]+(e.key==='ArrowRight'?.09:e.key==='ArrowLeft'?-.09:0))
    origin[1]=clamp(origin[1]+(e.key==='ArrowDown'?.09:e.key==='ArrowUp'?-.09:0))
    if(e.key===' ')cast()
    else {ring=.09;draw()}
  })
  api.on(fruit,'load',ready)
  api.resize((a,b)=>{
    const ratio=Math.min(1.35,root.ownerDocument.defaultView.devicePixelRatio||1,Math.sqrt(295000/Math.max(1,a*b)))
    w=Math.max(2,Math.round(a*ratio));h=Math.max(2,Math.round(b*ratio))
    ready()
  })
  if(p.images?.[0])fruit.src=p.images[0]
  return {seek,play}
}
