export const meta={
  id:'scheimpflug', title:'Scheimpflug', kind:'component',
  tags:['tilt shift','depth of field','bokeh','photography'],
  use:'Isolate a narrow plane of detail in an aerial or macro view with a tilted lens.',
  interaction:'Draw a line through the details to keep in focus. Tap to refocus, use arrows to tilt or shift, and press Space to compare the original.',
  ratio:1.55,
  defaults:{images:['@coast/4'], paper:'#11413d', ink:'#072b2a', accent:'#e5ff78',
            aperture:1, focalWidth:.115, focusY:.342, tilt:-8, duration:4900}
}

export function mount(root,p,api) {
  api.css(`
    .bellows{position:absolute;inset:0;outline:none;overflow:hidden;background:var(--paper);
      user-select:none;touch-action:pan-y;cursor:crosshair}
    .bellows canvas,.bellows img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .bellows img{display:block;object-fit:cover}
    .bellows:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .bellows:focus-visible:after{content:'';position:absolute;inset:2px;box-shadow:inset 0 0 0 2px var(--accent)}
  `)
  const stage=api.el('div',{class:'bellows',role:'group',tabindex:0,
    'aria-label':'Tilt lens. Draw the focus line, or use left and right to tilt and up and down to shift. Space compares full focus.'},root)
  const plates=Array.from({length:3},()=>api.el('canvas',{'aria-hidden':true},stage))
  // The actual photograph is also the sharp plane, so it remains visible
  // while the aperture layers are being prepared.
  const photo=api.el('img',{alt:'',draggable:false,loading:'eager',decoding:'sync',fetchpriority:'high'},stage)
  plates.push(photo)
  const crop=api.el('canvas'), sample=crop.getContext('2d',{willReadFrequently:true})
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  const strength=clamp(Number(p.aperture)||1,.35,1.9)
  const focusWidth=clamp(Number(p.focalWidth)||.115,.02,.72)/2
  const rest=(Number(p.tilt)||0)*Math.PI/180
  const linear=Float32Array.from({length:256},(_,i)=>(i/255)**2.2)
  const srgb=Uint8ClampedArray.from({length:4097},(_,i)=>255*(i/4096)**(1/2.2))
  let W=0,H=0,ready=false,origin=null,comparing=false
  const focalY=Number.isFinite(+p.focusY)?clamp(+p.focusY,0,1):.342
  let x=.5,y=focalY,theta=rest

  function defocus(canvas,radius){
    const c=canvas.getContext('2d')
    const w=canvas.width,h=canvas.height
    const r=Math.max(1,Math.round(radius))
    const pad=r+1,sw=w+pad*2,sh=h+pad*2
    crop.width=sw;crop.height=sh
    const f=Math.max(w/photo.naturalWidth,h/photo.naturalHeight)
    const iw=photo.naturalWidth*f,ih=photo.naturalHeight*f
    sample.fillStyle=p.ink;sample.fillRect(0,0,sw,sh)
    sample.drawImage(photo,pad+(w-iw)/2,pad+(h-ih)/2,iw,ih)
    let pixels
    try{pixels=sample.getImageData(0,0,sw,sh).data}
    catch{
      // The unmasked original stays visible if cross-origin pixels are protected.
      c.drawImage(crop,-pad,-pad)
      canvas.style.filter='blur('+(100*radius/Math.min(w,h)*.54)+'cqmin)'
      return
    }
    const output=c.createImageData(w,h),dst=output.data
    // Sum each circular aperture as horizontal chords in linear light.
    // Row integrals keep each chord constant-time even at large apertures.
    const stride=(sw+1)*3, integral=new Float32Array(stride*sh)
    for(let j=0;j<sh;j++){
      const row=j*stride
      const start=Math.min(h-1,Math.max(0,j-pad))+pad
      for(let i=0;i<sw;i++){
        const u=Math.min(w-1,Math.max(0,i-pad))+pad
        const src=(start*sw+u)*4,k=row+3*i
        integral[k+3]=integral[k]+linear[pixels[src]]
        integral[k+4]=integral[k+1]+linear[pixels[src+1]]
        integral[k+5]=integral[k+2]+linear[pixels[src+2]]
      }
    }
    const left=[],right=[]
    let count=0
    for(let o=-r;o<=r;o++){
      const k=(pad+o)*stride+pad*3
      const span=Math.floor(Math.sqrt(r*r-o*o))
      left.push(k-span*3);right.push(k+(span+1)*3)
      count+=span*2+1
    }
    const gain=4096/count
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const u=j*stride+3*i,k=(j*w+i)*4
      let red=0,green=0,blue=0
      for(let o=0;o<left.length;o++){
        const a=u+left[o],b=u+right[o]
        red+=integral[b]-integral[a]
        green+=integral[b+1]-integral[a+1]
        blue+=integral[b+2]-integral[a+2]
      }
      dst[k]=srgb[Math.round(red*gain)]
      dst[k+1]=srgb[Math.round(green*gain)]
      dst[k+2]=srgb[Math.round(blue*gain)]
      dst[k+3]=255
    }
    c.putImageData(output,0,0)
  }

  function develop(){
    if(!W||!H||!ready)return
    const max=[215,385,630]
    const radii=[.049,.021,.0085]
    for(let i=0;i<3;i++){
      const layer=plates[i]
      const s=Math.min(max[i]/Math.max(W,H),Math.max(1,globalThis.devicePixelRatio||1))
      layer.width=Math.max(2,Math.round(W*s))
      layer.height=Math.max(2,Math.round(H*s))
      defocus(layer,Math.min(layer.width,layer.height)*strength*radii[i])
    }
    plane()
  }
  function plane(){
    if(!W||!H||!ready)return
    const nx=Math.sin(theta),ny=-Math.cos(theta)
    const run=Math.abs(nx)*W+Math.abs(ny)*H
    const center=run/2+nx*(x-.5)*W+ny*(y-.5)*H
    const unit=Math.min(W,H)
    const bands=[0,.24,.098,0]
    const fades=[0,.18,.142,.098]
    for(let i=1;i<4;i++){
      const inner=(focusWidth+bands[i])*unit,outer=inner+fades[i]*unit
      const mask=comparing?'none':'linear-gradient('+theta+'rad,transparent '+(center-outer)+'px,#000 '+
        (center-inner)+'px,#000 '+(center+inner)+'px,transparent '+(center+outer)+'px)'
      plates[i].style.maskImage=mask
      plates[i].style.webkitMaskImage=mask
    }
  }
  api.resize((w,h)=>{W=w;H=h;develop()})
  function imageReady(){
    if(ready||api.signal?.aborted||!photo.naturalWidth||!photo.naturalHeight)return
    ready=true
    develop()
  }
  api.on(photo,'load',imageReady)
  if(p.images?.[0]){
    photo.src=p.images[0]
    if(photo.complete)imageReady()
    if(!ready&&photo.decode)photo.decode().then(imageReady,()=>{})
  }

  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();stage.setPointerCapture(e.pointerId)
    const r=stage.getBoundingClientRect()
    origin={x:e.clientX,y:e.clientY}
    x=clamp((e.clientX-r.left)/r.width,0,1)
    y=clamp((e.clientY-r.top)/r.height,0,1)
    comparing=false;plane()
  })
  api.on(stage,'pointermove',e=>{
    if(!origin||!e.isPrimary)return
    const dx=e.clientX-origin.x,dy=e.clientY-origin.y
    if(Math.hypot(dx,dy)<6)return
    theta=Math.atan2(dy,dx)
    plane()
  })
  api.on(stage,'pointerup',()=>{origin=null})
  api.on(stage,'pointercancel',()=>{origin=null})
  api.on(stage,'keydown',e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault();api.stop()
    if(e.key===' '||e.key==='Enter')comparing=!comparing
    else {
      comparing=false
      if(e.key==='ArrowLeft')theta-=Math.PI/36
      else if(e.key==='ArrowRight')theta+=Math.PI/36
      else{
        const delta=(e.key==='ArrowUp'?1:-1)*.059*Math.min(W,H)
        x=clamp(x+delta*Math.sin(theta)/W,0,1)
        y=clamp(y-delta*Math.cos(theta)/H,0,1)
      }
    }
    plane()
  })
  function seek(t){
    const a=2*Math.PI*t
    comparing=false
    theta=rest+.47*Math.sin(a)
    x=.5+.16*Math.sin(2*a)
    y=clamp(focalY+.235*Math.sin(a),0,1)
    plane()
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
