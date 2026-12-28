export const meta={
  id:'einstein-arc',title:'Einstein arc',kind:'component',ratio:1.55,
  tags:['astronomy','gravitational lensing','distortion','space'],
  use:'Steer a compact gravitational lens across a sky photograph. When it crosses a bright source the two images merge into a ring.',
  interaction:'Drag or tap to steer the lens. Arrow keys move it. Plus and minus change its mass and Space sends it into orbit.',
  defaults:{images:['@cosmos/7'],paper:'#010306',ink:'#c4ddf8',mass:.272,spin:.23,duration:5400}
}
export function mount(root,p,api){
  api.css(`
    canvas,img{position:absolute;display:block;inset:0;width:100%;height:100%;object-fit:cover}
    canvas{touch-action:pinch-zoom;cursor:move} canvas:focus-visible{outline-offset:-6px}
  `)
  const sky=api.el('img',{alt:'',draggable:false},root)
  const field=api.el('canvas',{role:'group',tabindex:0,'aria-label':'Gravitational lens. Tap a star or use the arrow keys to steer. Plus and minus adjust the mass. Space plays an orbit.'},root)
  const ctx=field.getContext('2d',{willReadFrequently:true})
  const clip=(v,l=0,h=1)=>Math.max(l,Math.min(h,v))
  const mass=clip(+p.mass,.09,.46),spin=clip(+p.spin,-.55,.55)
  let w,h,src,frame,X=.515,Y=.48,size=mass
  function ready(){
    if(!ctx||!sky.naturalWidth||!w||!h)return
    field.width=w;field.height=h
    const scale=Math.max(w/sky.naturalWidth,h/sky.naturalHeight)
    const a=scale*sky.naturalWidth,b=scale*sky.naturalHeight
    ctx.drawImage(sky,(w-a)*.5,(h-b)*.5,a,b)
    try {src=ctx.getImageData(0,0,w,h).data} catch {src=null;return}
    frame=ctx.createImageData(w,h)
    lens()
  }
  function lens(){
    if(!src)return
    const centerX=X*w,centerY=Y*h,R=Math.min(w,h)*size,R2=R*R
    const dst=frame.data
    // Trace backwards through the point-mass lens. A negative source radius
    // creates the inner, reversed image. Add a small azimuthal deflection.
    for(let y=0,k=0;y<h;y++){
      const dy=y-centerY,yy=dy*dy
      for(let x=0;x<w;x++,k+=4){
        const dx=x-centerX,rr=dx*dx+yy
        const l=R2/(rr+.0001),radial=1-l
        const theta=spin*l*Math.min(3,Math.sqrt(l))
        const s=Math.sin(theta),c=Math.cos(theta)
        const u=centerX+radial*(c*dx-s*dy),v=centerY+radial*(s*dx+c*dy)
        const x0=Math.floor(u),y0=Math.floor(v)
        dst[k+3]=255
        if(x0<0||x0>=w-1||y0<0||y0>=h-1||l>17){
          dst[k]=1;dst[k+1]=2;dst[k+2]=4;continue
        }
        const i=4*(y0*w+x0),j=i+4*w,fx=u-x0,fy=v-y0
        const attenuation=clip((17-l)*.14)*clip(Math.min(u,v,w-u-1,h-v-1)/(R*.23))
        const exposure=attenuation*(1.12+.48/(1+radial*radial*9))
        const redshift=clip((l-1)*.142)
        for(let band=0;band<3;band++){
          const a=src[i+band]*(1-fx)+src[i+4+band]*fx
          const b=src[j+band]*(1-fx)+src[j+4+band]*fx
          dst[k+band]=((1-fy)*a+fy*b)*exposure*(1+(.75-band)*.25*redshift)+(1-attenuation)*(1+band)
        }
      }
    }
    ctx.putImageData(frame,0,0)
  }
  function seek(t){
    const phi=t*2*Math.PI
    X=.515-.131*(1-Math.cos(phi))+.071*Math.sin(phi);Y=.48+.217*Math.sin(phi)
    size=mass*(1+.11*(1-Math.cos(phi)));lens()
  }
  function play(){api.tween(p.duration,seek)}
  let pressed=null,queued
  function steer(e){
    const b=field.getBoundingClientRect()
    X=clip((e.clientX-b.left)/b.width);Y=clip((e.clientY-b.top)/b.height)
    if(!queued)queued=api.frame(()=>{queued();queued=null;lens()})
  }
  api.on(field,'pointerdown',e=>{
    if(e.button||pressed!==null)return
    api.stop();pressed=e.pointerId;field.setPointerCapture(pressed);steer(e)
  })
  api.on(field,'pointermove',e=>{if(pressed===e.pointerId)steer(e)})
  api.on(field,'lostpointercapture',e=>{if(pressed===e.pointerId)pressed=null})
  api.on(field,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','+','=','-',' '].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key===' '){play();return}
    X=clip(X+(e.key==='ArrowRight'?.041:e.key==='ArrowLeft'?-.041:0))
    Y=clip(Y+(e.key==='ArrowDown'?.051:e.key==='ArrowUp'?-.051:0))
    if(['+','=','-'].includes(e.key))size=clip(size*(e.key==='-'?.87:1.15),.07,.49)
    lens()
  })
  api.on(sky,'load',ready)
  api.resize((a,b)=>{
    const d=Math.min(1.38,root.ownerDocument.defaultView.devicePixelRatio||1,Math.sqrt(327000/Math.max(1,a*b)))
    w=Math.max(2,Math.round(a*d));h=Math.max(2,Math.round(b*d));ready()
  })
  if(p.images?.[0])sky.src=p.images[0]
  return {seek,play}
}
