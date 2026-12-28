export const meta={
  id:'dolly-burn', title:'Dolly burn', kind:'component',
  tags:['zoom','motion','long exposure','photography'],
  use:'Keep a moving subject recognizable inside a long exposure made while zooming.',
  interaction:'Press on a subject and pull away to lengthen the exposure. Tap for a burst. Arrows reposition the focus and plus or minus changes the zoom.',
  ratio:1.62,
  defaults:{images:['@motion/7'], paper:'#131822', accent:'#edff87',
            zoom:.88, sharpRadius:.225, focusX:.405, focusY:.407, duration:2600}
}

export function mount(root,p,api) {
  api.css(`
    .exposure{position:absolute;inset:0;width:100%;height:100%;background:var(--paper);
      outline:none;cursor:zoom-in;touch-action:pan-y}
    .exposure:active{cursor:crosshair}
    .exposure:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
  `)
  const view=api.el('canvas',{class:'exposure',role:'group',tabindex:0,
    'aria-label':'Zoom exposure. Click a focal point or pull away from it. Arrow keys move the focus, plus and minus adjust the trails.'},root)
  const c=view.getContext('2d',{alpha:false})
  const base=api.el('canvas'), a=base.getContext('2d')
  const plates=[api.el('canvas'),api.el('canvas')]
  const buffers=plates.map(el=>el.getContext('2d'))
  const img=api.el('img')
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  const rest=clamp(Number(p.zoom)||.74,.07,1.7)
  const sharp=clamp(Number(p.sharpRadius)||.19,.02,.44)
  let W=0,H=0,w=0,h=0,ready=false,press=null
  const fx=Number.isFinite(+p.focusX)?clamp(+p.focusX,0,1):.5
  const fy=Number.isFinite(+p.focusY)?clamp(+p.focusY,0,1):.5
  let x=fx,y=fy,pull=rest

  function prepare(){
    if(!W||!H)return
    base.width=W;base.height=H
    a.fillStyle=p.paper;a.fillRect(0,0,W,H)
    if(ready){
      const cover=Math.max(W/img.naturalWidth,H/img.naturalHeight)
      const sw=cover*img.naturalWidth,sh=cover*img.naturalHeight
      a.drawImage(img,(W-sw)*fx,(H-sh)*fy,sw,sh)
    }
    const ratio=Math.min(1,795/Math.max(W,H))
    w=Math.max(2,Math.round(W*ratio));h=Math.max(2,Math.round(H*ratio))
    for(const plate of plates){plate.width=w;plate.height=h}
    expose()
  }
  function expose(){
    if(!W||!H)return
    c.drawImage(base,0,0)
    if(pull<=.001||!ready)return
    const unit=Math.min(w,h)
    // Each pass doubles the number of exposures. Steps are equally spaced
    // in log focal length. Six passes integrate 64 camera positions.
    for(let i=0;i<6;i++){
      const target=buffers[i%2],src=i?plates[(i+1)%2]:base
      const factor=Math.pow(1+pull,2**i/63)
      target.globalCompositeOperation='source-over'
      target.globalAlpha=1
      target.drawImage(src,0,0,w,h)
      target.globalAlpha=.5
      target.drawImage(src,x*w*(1-factor),y*h*(1-factor),w*factor,h*factor)
    }
    const soft=buffers[1]
    soft.globalAlpha=1
    soft.globalCompositeOperation='destination-out'
    const edge=unit*(sharp+.32)
    const cut=soft.createRadialGradient(x*w,y*h,unit*sharp*.48,x*w,y*h,edge)
    cut.addColorStop(0,'#000')
    cut.addColorStop(.26,'rgba(0,0,0,.79)')
    cut.addColorStop(.74,'rgba(0,0,0,.12)')
    cut.addColorStop(1,'rgba(0,0,0,.025)')
    soft.fillStyle=cut;soft.fillRect(0,0,w,h)
    c.save()
    c.globalAlpha=Math.min(1,pull*5)
    c.drawImage(plates[1],0,0,W,H)
    c.globalCompositeOperation='screen'
    c.globalAlpha=Math.min(.35,pull*.35)
    c.drawImage(plates[1],0,0,W,H)
    c.restore()
  }

  api.resize((width,height)=>{
    if(!(width>0&&height>0))return
    const s=Math.min(2,globalThis.devicePixelRatio||1,1610/Math.max(width,height),1200/Math.sqrt(width*height))
    view.width=W=Math.max(2,Math.round(width*s))
    view.height=H=Math.max(2,Math.round(height*s))
    prepare()
  })
  api.on(img,'load',()=>{ready=true;prepare()})
  if(p.images?.[0])img.src=p.images[0]

  function burst(){
    api.tween(1230,t=>{
      pull=rest*t+1.24*Math.sin(Math.PI*t)*(1-t)**.65
      expose()
    })
  }
  api.on(view,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();view.setPointerCapture(e.pointerId)
    const r=view.getBoundingClientRect()
    x=clamp((e.clientX-r.left)/r.width,0,1)
    y=clamp((e.clientY-r.top)/r.height,0,1)
    press={x:e.clientX,y:e.clientY,unit:Math.min(r.width,r.height),moved:false}
    pull=0;expose()
  })
  api.on(view,'pointermove',e=>{
    if(!press||!e.isPrimary)return
    const length=Math.hypot(e.clientX-press.x,e.clientY-press.y)
    if(length<4&&!press.moved)return
    press.moved=true
    pull=clamp(length*2.85/press.unit,0,1.7)
    expose()
  })
  api.on(view,'pointerup',e=>{
    if(!press||!e.isPrimary)return
    if(!press.moved)burst()
    press=null
  })
  api.on(view,'pointercancel',()=>{press=null;pull=rest;expose()})
  api.on(view,'keydown',e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','+','=','-','Enter',' '].includes(e.key))return
    e.preventDefault();api.stop()
    if(e.key==='ArrowLeft')x=clamp(x-.06,0,1)
    else if(e.key==='ArrowRight')x=clamp(x+.06,0,1)
    else if(e.key==='ArrowUp')y=clamp(y-.06,0,1)
    else if(e.key==='ArrowDown')y=clamp(y+.06,0,1)
    else if(e.key==='+'||e.key==='=')pull=clamp(pull+.12,0,1.7)
    else if(e.key==='-')pull=clamp(pull-.12,0,1.7)
    else return burst()
    expose()
  })
  function seek(t){
    const a=2*Math.PI*t
    x=clamp(fx+.09*Math.sin(a),0,1)
    y=clamp(fy-.045*Math.sin(2*a),0,1)
    pull=rest*(.46+.54*Math.cos(a))**2+1.5*Math.sin(Math.PI*t)**6
    expose()
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
