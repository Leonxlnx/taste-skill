export const meta={
  id:'readout-shear', title:'Readout shear', kind:'component',
  tags:['rolling shutter','architecture','slit scan','distortion'],
  use:'Turn a rigid facade into a record of camera movement during a sensor readout.',
  interaction:'Pull a row of the picture sideways and release. Tap for a pulse. Arrows adjust the bend and its position.',
  ratio:1.28,
  defaults:{images:['@city/1'], paper:'#c4c6bf', ink:'#131d20', accent:'#e9ff60',
            shear:.19, frequency:1.23, duration:3200}
}

export function mount(root,p,api) {
  api.css(`
    .readout{position:absolute;inset:0;display:block;width:100%;height:100%;
      background:var(--paper);touch-action:pan-y;cursor:ew-resize;outline:none}
    .readout:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .readout:active{cursor:grabbing}
  `)
  const canvas=api.el('canvas',{class:'readout',tabindex:0,role:'group',
    'aria-label':'Rolling shutter. Pull horizontally. Left and right change the bend. Up and down change its center.'},root)
  const c=canvas.getContext('2d',{alpha:false})
  const image=api.el('img'), plate=api.el('canvas'), a=plate.getContext('2d')
  const limit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
  const strength=limit(+p.shear||.19,.02,.28)
  const frequency=limit(+p.frequency||1.23,.45,3.8)*Math.PI*2
  let W=0,H=0,margin=0,ready=false,drag=null
  let bend=strength, center=.44, drift=0

  function capture(){
    if(!W||!H)return
    margin=Math.round(W*.22)+1
    plate.width=W+margin*2
    plate.height=H
    if(ready){
      const cover=Math.max(plate.width/image.naturalWidth,H/image.naturalHeight)
      const w=image.naturalWidth*cover,h=image.naturalHeight*cover
      a.drawImage(image,(plate.width-w)/2,(H-h)/2,w,h)
    }else{
      a.fillStyle=p.paper;a.fillRect(0,0,plate.width,H)
      a.fillStyle=p.ink
      for(let x=0;x<plate.width;x+=Math.max(4,W/18))a.fillRect(x,0,W/48,H)
    }
    expose()
  }
  function expose(){
    if(!W||!H)return
    // Each sensor row sees the camera at a later time. Use a smooth
    // acceleration envelope and compensate the yaw with a focal stretch.
    for(let i=0;i<H;i++){
      const dt=(i+.5)/H-center
      const phase=dt*frequency+drift
      const stroke=bend*Math.cos(phase)*Math.exp(-dt*dt*5.2)
      const magnify=1+1.9*stroke*stroke
      const wide=W/magnify
      const sx=margin+W*(.5-stroke)-wide*.5
      c.drawImage(plate,sx,i,wide,1,0,i,W,1)
    }
  }
  api.resize((w,h)=>{
    if(!(w>0&&h>0))return
    const scale=Math.min(globalThis.devicePixelRatio||1,1.65,1280/w,950/h)
    canvas.width=W=Math.max(2,Math.round(w*scale))
    canvas.height=H=Math.max(2,Math.round(h*scale))
    capture()
  })
  api.on(image,'load',()=>{ready=true;capture()})
  if(p.images?.[0])image.src=p.images[0]

  function recoil(to){
    const from=bend,phase0=drift
    api.tween(1060,t=>{
      const rest=(1-t)*(1-t)
      bend=to+(from-to)*rest*Math.cos(t*10)
      drift=rest*(phase0+Math.sin(t*7.5)*1.45)
      expose()
    })
  }
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    canvas.setPointerCapture(e.pointerId)
    const r=canvas.getBoundingClientRect()
    drag={x:e.clientX,width:r.width,top:r.top,height:r.height,from:bend}
    center=limit((e.clientY-r.top)/r.height,0,1)
    drift=0;expose()
  })
  api.on(canvas,'pointermove',e=>{
    if(!drag||!e.isPrimary)return
    bend=limit(drag.from+(e.clientX-drag.x)*1.32/drag.width,-.28,.28)
    center=limit((e.clientY-drag.top)/drag.height,0,1)
    expose()
  })
  function release(e){
    if(!drag||!e.isPrimary)return
    const tap=Math.abs(e.clientX-drag.x)<4
    drag=null
    if(tap)recoil(bend>=0?-strength:strength)
    else recoil(limit(bend*.55,-strength,strength))
  }
  api.on(canvas,'pointerup',release)
  api.on(canvas,'pointercancel',()=>{if(drag){drag=null;recoil(strength)}})
  api.on(canvas,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Enter',' '].includes(e.key))return
    e.preventDefault();api.stop()
    if(e.key==='ArrowLeft')bend=Math.max(-.28,bend-.035)
    else if(e.key==='ArrowRight')bend=Math.min(.28,bend+.035)
    else if(e.key==='ArrowUp')center=Math.max(0,center-.07)
    else if(e.key==='ArrowDown')center=Math.min(1,center+.07)
    else return recoil(bend>=0?-strength:strength)
    drift=0;expose()
  })
  function seek(t){
    const a=2*Math.PI*t
    center=.44+.28*Math.sin(a)
    drift=1.28*Math.sin(2*a)
    bend=strength*(.22+.78*Math.cos(a*2))
    expose()
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
