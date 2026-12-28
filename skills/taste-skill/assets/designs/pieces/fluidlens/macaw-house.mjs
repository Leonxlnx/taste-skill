export const meta={
  id:'macaw-house',title:'Macaw house',kind:'component',ratio:1.55,
  tags:['curtains','photographic print','wildlife','reveal'],
  use:'Print a photograph on two gathered stage curtains framing a second image. Each half can be pulled back independently.',
  interaction:'Pull either drape toward or away from its side. Tap the opening or press Space to move both. Left and right open or close both curtains.',
  defaults:{images:['@wild/4','@wild/2'],paper:'#031b20',ink:'#ffeed0',accent:'#ffcf73',folds:6,opening:.54,duration:3900}
}
export function mount(root,p,api){
  api.css(`
    canvas{position:absolute;inset:0;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y}
    canvas:focus-visible{outline-offset:-6px}
  `)
  const cloth=api.el('img',{alt:'',hidden:true},root)
  const scene=api.el('img',{alt:'',hidden:true},root)
  const stage=api.el('canvas',{role:'group',tabindex:0,'aria-label':'Printed theater curtains. Drag either side. Use left and right or Space for both.'},root)
  const c=stage.getContext('2d',{willReadFrequently:true})
  const clip=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
  const folds=clip(Math.round(p.folds),3,10),open=clip(+p.opening,0,.94)
  let w,h,back,front,pixels,thread,left=open,right=open,swing=0
  function load(){
    if(!c||!w||!h||!cloth.naturalWidth||!scene.naturalWidth)return
    stage.width=w;stage.height=h
    function cover(img){
      const k=Math.max(w/img.naturalWidth,h/img.naturalHeight),a=k*img.naturalWidth,b=k*img.naturalHeight
      c.drawImage(img,(w-a)*.5,(h-b)*.47,a,b)
    }
    cover(scene)
    try{
      back=c.getImageData(0,0,w,h).data
      cover(cloth)
      front=c.getImageData(0,0,w,h).data
      c.fillStyle=p.accent;c.fillRect(0,0,1,1)
      thread=c.getImageData(0,0,1,1).data
    }catch{back=null;cover(scene);return}
    pixels=c.createImageData(w,h)
    show()
  }
  function drape(side,part){
    const dst=pixels.data
    // Each strip gathers near the draw cord. Opening the drape deepens the corrugation.
    const hem=Math.max(2,Math.min(w,h)*.014)
    for(let y=0;y<h;y++){
      const v=y/h,k=v-.64,bow=.9+.1*Math.cos(k*6.4)
      const momentum=swing*Math.sin(v*4.8+.43)*(.63+v)
      const width=w*.505*(1-part*bow+.089*momentum)
      const reach=Math.min(w,Math.ceil(width+.078*w)),scale=Math.max(1,width)
      const tilt=(.6-.42*v)*side+.53*Math.sin(5.3*v)+2.4*momentum
      for(let x=0;x<reach;x++){
        const X=side===1?x:w-1-x,d=width-x,l=4*(y*w+X)
        if(d<=0){
          const shadow=clip(.94+d/(w*.078))
          if(!shadow)continue
          const a=1-.71*shadow*shadow
          dst[l]*=a;dst[l+1]*=a;dst[l+2]*=a
          continue
        }
        const u=x/scale
        const phase=u*folds*6.2831853+tilt*(.2+.67*u)+.68*Math.sin(u*10.6+1.6*v+side)
        const g=Math.cos(phase),t=Math.sin(phase)
        const pleat=.74*g+.26*(g*g-t*t)
        const compression=(.51+.46*part)/folds
        const U=clip(u+t*compression*.16+.03*Math.sin(4*u+v*3)*u*(1-u))
        const V=clip(v+.015*t*(.2+v)+.088*(1-part)*k*u*u+.035*momentum)
        const i=Math.round(U*(w-1)*.5)
        const texture=4*(Math.round(V*(h-1))*w+(side===1?i:w-1-i))
        const ridge=clip((pleat+.72)*.66)
        const weave=((x+2*y)%4===0?-.033:.013)
        const light=.37+.87*ridge+.19*t+weave-.09*part
        const specular=23*ridge**6+9*clip(t)**7
        const stitch=clip(1.13-Math.abs(d-hem)*.96)*.88+clip(1-Math.abs(d-hem*1.68)*1.4)*.52
        const selvedge=clip(d/(hem*.8))
        for(let lobe=0;lobe<3;lobe++){
          const pigment=front[texture+lobe]*(.24+.76*selvedge)
          dst[l+lobe]=light*(pigment*(1-stitch)+thread[lobe]*stitch)+specular*selvedge
        }
      }
    }
  }
  function show(){
    if(!back)return
    pixels.data.set(back)
    drape(-1,right);drape(1,left)
    c.putImageData(pixels,0,0)
  }
  function seek(t){
    const ease=v=>v*v*(3-2*v)
    left=open+(.94-open)*ease(clip(t*1.15))
    right=open+(.94-open)*ease(clip((t-.11)*1.13))
    swing=Math.sin(t*Math.PI)*Math.cos(11*t)*.44;show()
  }
  function play(){api.tween(p.duration,seek)}
  function travel(a,b,amplitude){
    const x=left,y=right
    api.tween(820,t=>{
      const z=1-(1-t)**3
      left=x+(a-x)*z;right=y+(b-y)*z
      swing=Math.sin(t*7.9)*amplitude*(1-t);show()
    })
  }
  function toggle(){
    const to=left+right>1.44?.09:.93
    travel(to,to,.38)
  }
  let handle,queued
  api.on(stage,'pointerdown',e=>{
    if(handle||e.button)return
    api.stop();stage.setPointerCapture(e.pointerId)
    const b=stage.getBoundingClientRect()
    handle={id:e.pointerId,x:e.clientX,first:e.clientX<b.left+b.width*.5,saved:[left,right],width:b.width,moved:false}
  })
  api.on(stage,'pointermove',e=>{
    if(handle?.id!==e.pointerId)return
    const dx=(e.clientX-handle.x)/handle.width
    if(Math.abs(dx)>.014)handle.moved=true
    if(handle.first)left=clip(handle.saved[0]-dx*2.15,0,.95)
    else right=clip(handle.saved[1]+dx*2.15,0,.95)
    if(!queued)queued=api.frame(()=>{queued();queued=null;show()})
  })
  api.on(stage,'pointerup',e=>{
    if(e.pointerId!==handle?.id)return
    if(!handle.moved)toggle()
    else travel(left,right,.18)
    handle=null
  })
  api.on(stage,'lostpointercapture',e=>{if(handle?.id===e.pointerId)handle=null})
  api.on(stage,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight',' ','Home','End'].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key===' '){toggle();return}
    const n=e.key==='Home'?0:e.key==='End'?.94:clip((left+right)*.5+(e.key==='ArrowRight'?.09:-.09),0,.94)
    left=n;right=n;swing=0;show()
  })
  for(const image of [cloth,scene])api.on(image,'load',load)
  api.resize((a,b)=>{
    const d=Math.min(1.45,root.ownerDocument.defaultView.devicePixelRatio||1,Math.sqrt(339000/Math.max(1,a*b)))
    w=Math.max(2,Math.round(a*d));h=Math.max(2,Math.round(b*d));load()
  })
  if(p.images?.length){cloth.src=p.images[0];scene.src=p.images[1%p.images.length]}
  return {seek,play}
}
