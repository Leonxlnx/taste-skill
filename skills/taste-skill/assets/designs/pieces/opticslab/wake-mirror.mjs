export const meta={
  id:'wake-mirror', title:'Wake mirror', kind:'component',
  tags:['water','reflection','ripples','landscape'],
  use:'Extend a photograph into a reflecting pool and disturb the reflected scene.',
  interaction:'Tap to drop a pebble. Drag a wake across the water. Arrows place the ripple and Space releases it.',
  ratio:1.55,
  defaults:{images:['@alpine/9'], paper:'#9eafb2', ink:'#071f29', accent:'#e1f4fb',
            waterline:.56, wind:.74, cropY:.63, duration:2800}
}

export function mount(root,p,api) {
  api.css(`
    .basin{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair;
      outline:none;touch-action:pan-y;background:var(--paper)}
    .basin:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'basin',role:'group',tabindex:0,
    'aria-label':'Reflected photograph. Tap to drop a pebble or use arrows to position it and Space to release.'},root)
  const c=canvas.getContext('2d',{alpha:false})
  const plate=api.el('canvas'), a=plate.getContext('2d',{willReadFrequently:true})
  const photo=api.el('img')
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  const line=clamp(+p.waterline||.56,.5,.82)
  const wind=clamp(Number.isFinite(+p.wind)?+p.wind:.74,0,1.9)
  let W=0,H=0,sky=0,water=0,unit=0,loaded=false
  let pixels,reflection,sheen,breeze,impulse,drag=null
  let x=.56,y=.49,age=.47

  function develop(){
    if(!W||!H)return
    plate.width=W;plate.height=sky
    if(loaded){
      const cover=Math.max(W/photo.naturalWidth,sky/photo.naturalHeight)
      const w=photo.naturalWidth*cover,h=photo.naturalHeight*cover
      const anchor=Number.isFinite(+p.cropY)?clamp(+p.cropY,0,1):.5
      a.drawImage(photo,(W-w)*.5,(sky-h)*anchor,w,h)
    }else{
      const g=a.createLinearGradient(0,0,0,sky)
      g.addColorStop(0,p.accent);g.addColorStop(.8,p.paper);g.addColorStop(1,p.ink)
      a.fillStyle=g;a.fillRect(0,0,W,sky)
    }
    c.drawImage(plate,0,0)
    try{pixels=a.getImageData(0,0,W,sky).data}catch{pixels=null}
    reflection=c.createImageData(W,water)
    sheen=c.createLinearGradient(0,sky,0,H)
    sheen.addColorStop(0,p.accent);sheen.addColorStop(.35,p.paper);sheen.addColorStop(1,p.ink)
    breeze=new Float32Array(W+512)
    for(let i=0;i<breeze.length;i++){
      const u=i/unit
      breeze[i]=Math.sin(u*19)*.36+Math.sin(u*55)*.17+Math.sin(u*8.6)*.47
    }
    impulse=new Float32Array(Math.ceil(unit*1.35)+4)
    reflect()
  }

  function reflect(){
    if(!W||!H)return
    const time=age*Math.PI*2
    const cx=x*W,cy=y*water
    const tilt=.18+y*.22
    const radius=unit*(.028+.68*age)
    const train=unit*(.069+.34*age)
    const fade=Math.min(1,age*8)*(1-age*age)
    // The local slope of a dispersing train of short gravity waves.
    const left=Math.max(0,Math.floor(radius-train))
    impulse.fill(0)
    for(let i=left;i<radius;i++){
      const q=(radius-i)/train
      const u=Math.sin(Math.PI*q)
      impulse[i]=u*u*Math.sin(2*Math.PI*(q*3+q*q*1.7))*fade
    }
    const buf=reflection.data
    for(let j=0;j<water;j++){
      const f=j/water
      const depth=Math.log(1+2.9*f)
      const phase=depth*126
      const swell=Math.sin(phase+time)+.59*Math.sin(1.78*phase-2*time)+.29*Math.sin(4.3*phase+time)
      const gust=wind*(.0003+.020*f)*unit
      const skew=.46*gust*Math.sin(.53*phase+time)
      const row=sky-1-j+gust*swell
      const b=((j*.76+.5*(1+Math.sin(phase*.1))*140+age*90)|0)%512
      const dy=(j-cy)/tilt, yy=dy*dy
      if(!pixels){
        const off=(skew+impulse[Math.min(impulse.length-1,Math.abs(dy)|0)]*unit*.032)|0
        const srcY=clamp(Math.round(row),0,sky-1)
        const extra=Math.min(W*.25,Math.abs(off))
        c.drawImage(plate,clamp(extra-off,0,extra*2),srcY,W-extra*2,1,0,sky+j,W,1)
        continue
      }
      const contrast=1-.19*f
      for(let i=0;i<W;i++){
        const dx=i-cx, rr=dx*dx+yy
        let lift=0,push=0,foam=0
        if(rr<radius*radius&&rr>left*left){
          const r=Math.sqrt(rr)
          const wave=impulse[r|0]
          const pulse=wave*unit*(.015+.044*f)/(r+.01)
          lift=pulse*dy
          push=pulse*dx*.52
          foam=wave*13+Math.max(0,wave*wave*wave)*51
        }
        let sx=Math.abs((i+skew+push)|0)
        if(sx>=W)sx=Math.abs(2*W-2-sx)
        const sy=Math.min(sky-1,Math.abs((row+lift+gust*breeze[i+b]*.85)|0))
        const src=4*(sy*W+Math.min(sx,W-1)),dst=4*(j*W+i)
        buf[dst]=pixels[src]*contrast+foam
        buf[dst+1]=pixels[src+1]*contrast+foam
        buf[dst+2]=pixels[src+2]*contrast+foam
        buf[dst+3]=255
      }
    }
    if(pixels)c.putImageData(reflection,0,sky)
    c.save()
    c.globalAlpha=.17
    c.fillStyle=sheen;c.fillRect(0,sky,W,water)
    c.restore()
  }

  api.resize((w,h)=>{
    if(!(w>0&&h>0))return
    const s=Math.min(1.75,globalThis.devicePixelRatio||1,1360/Math.max(w,h),975/Math.sqrt(w*h))
    canvas.width=W=Math.max(4,Math.round(w*s))
    canvas.height=H=Math.max(4,Math.round(h*s))
    sky=Math.min(H-1,Math.round(H*line));water=H-sky
    unit=Math.min(W,H)
    develop()
  })
  api.on(photo,'load',()=>{loaded=true;develop()})
  if(p.images?.[0])photo.src=p.images[0]

  function drop(from=0){
    if(api.reduced){age=.46;reflect();return}
    api.tween((1-from)*p.duration,t=>{age=from+t*(1-from);reflect()})
  }
  function place(e){
    const r=canvas.getBoundingClientRect()
    x=clamp((e.clientX-r.left)/r.width,0,1)
    const v=(e.clientY-r.top)/r.height
    y=clamp(v>=line?(v-line)/(1-line):1-v/line,.14,.95)
  }
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,moved:false}
    place(e);age=.17;reflect()
  })
  api.on(canvas,'pointermove',e=>{
    if(!drag||!e.isPrimary)return
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4&&!drag.moved)return
    drag.moved=true;place(e);age=.36;reflect()
  })
  api.on(canvas,'pointerup',e=>{if(e.isPrimary&&drag){drag=null;drop(age)}})
  api.on(canvas,'pointercancel',()=>{drag=null})
  api.on(canvas,'keydown',e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault();api.stop()
    if(e.key==='ArrowLeft')x=clamp(x-.065,0,1)
    else if(e.key==='ArrowRight')x=clamp(x+.065,0,1)
    else if(e.key==='ArrowUp')y=clamp(y-.11,.1,.95)
    else if(e.key==='ArrowDown')y=clamp(y+.11,.1,.95)
    else return drop()
    age=.43;reflect()
  })
  function seek(t){x=.56;y=.49;age=t;reflect()}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
