export const meta={
  id:'doppler-proofs',title:'Doppler proofs',kind:'component',ratio:1.88,
  tags:['sport','motion','chromatic aberration','inertia'],
  use:'Review a sequence of action photographs through a moving fan of optical wedges.',
  interaction:'Flick sideways to coast through the edit. Tap a side to bring it into focus, or tap the middle to widen it. Left and Right advance, Enter switches the angle of view.',
  defaults:{paper:'#0d1014',ink:'#f7f6f2',accent:'#fff23b',images:['@motion/8','@motion/1','@motion/2','@motion/0','@motion/7','@motion/5'],duration:1720}
}
export function mount(root,p,api){
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:pan-y pinch-zoom;outline-offset:-4px}canvas:active{cursor:grabbing}')
  const view=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Action photographs. '+meta.interaction},root)
  const frame=api.el('canvas'),plate=api.el('canvas')
  const c=view.getContext('2d'),f=frame.getContext('2d'),layer=plate.getContext('2d')
  const images=p.images.map(()=>api.el('img',{alt:''}))
  const wrap=i=>images.length?(i%images.length+images.length)%images.length:0
  const clamp=(n,m=0,M=1)=>Math.min(M,Math.max(m,n))
  let W=1,H=1,pos=0,speed=0,zoom=0,selected=0,drag,pitch=1,axis=0
  function render(){
    const S=Math.min(W,H),v=Math.abs(speed)
    f.fillStyle=p.paper;f.fillRect(0,0,W,H)
    pitch=W*(.404+.22*clamp(H/W-.62)+zoom*.51)
    axis=Math.min(.23*H,.165*W)*(1-.55*zoom)
    // Each edge of a wedge shares a single displaced vanishing point below the frame.
    const edge=(q,y)=>W*.5+q*pitch*(1.15-y*.30)+axis*(.5-y)+speed*W*.043*(y-.5)
    for(let i=Math.floor(pos)-2;i<=Math.ceil(pos)+2;i++){
      const q=i-pos,key=wrap(i),img=images[key]
      const x0=edge(q-.5,0),x1=edge(q+.5,0),x2=edge(q+.5,1),x3=edge(q-.5,1)
      if(Math.min(x0,x3)>W||Math.max(x1,x2)<0)continue
      const x=edge(q,.5)
      const off=clamp(Math.abs(q)),tilt=-.042*q+.038*speed
      f.save()
      f.beginPath();f.moveTo(x0,0);f.lineTo(x1,0);f.lineTo(x2,H);f.lineTo(x3,H);f.closePath()
      f.clip()
      if(img?.naturalWidth){
        f.save();f.translate(x,H*.5);f.rotate(tilt)
        const span=2*Math.max(x-x0,x-x3,x1-x,x2-x)
        const scale=Math.max((span+Math.abs(tilt)*H)/img.naturalWidth,(H+Math.abs(tilt)*span)/img.naturalHeight)*(1.014+.25*off+.06*v)
        const w=img.naturalWidth*scale,h=img.naturalHeight*scale
        const shift=.085*span*q
        const blur=(off*off*.0034+.0022*v)*S
        if(blur>.5)f.filter='blur('+blur+'px)'
        f.drawImage(img,-w/2+shift,-h/2,w,h);f.restore()
      }
      f.globalAlpha=.49*off;f.fillStyle=p.paper;f.fill()
      f.globalAlpha=1
      const rim=f.createLinearGradient(x0,0,x0+pitch,axis*pitch/H)
      rim.addColorStop(0,'#0008');rim.addColorStop(.04,'#0002');rim.addColorStop(.24,'#0000')
      rim.addColorStop(.86,'#fff0');rim.addColorStop(1,'#ffffff2a')
      f.fillStyle=rim;f.fill()
      f.strokeStyle=p.paper;f.lineWidth=Math.max(1,S*.009);f.stroke()
      f.restore()
      if(Math.abs(q)<.54){
        f.save()
        f.translate(x0*.14+x3*.86,H*.86)
        f.rotate(Math.atan2(H,x3-x0)-Math.PI/2)
        f.globalAlpha=clamp(1.45-2.8*Math.abs(q));f.fillStyle=p.accent
        f.fillRect(-.005*S,-.041*S,S*.01,S*.082)
        f.fillStyle=p.ink;f.fillRect(-.005*S,-.067*S,S*.01,S*.014)
        f.restore()
      }
    }
    // Separate actual colour channels without reading pixels, including cross-origin images.
    c.fillStyle='#000';c.fillRect(0,0,W,H)
    c.save();c.globalCompositeOperation='lighter'
    const spread=api.reduced?0:.012+.088*v
    for(const dir of [-1,1]){
      layer.globalCompositeOperation='source-over';layer.drawImage(frame,0,0)
      layer.globalCompositeOperation='multiply'
      layer.fillStyle=dir<0?'#ff0000':'#00ffff';layer.fillRect(0,0,W,H)
      c.save()
      c.translate(W*(.5+dir*speed*.012),H*.5)
      c.transform(1+spread*dir,speed*.017*dir,0,1+spread*.42*dir,0,0)
      c.drawImage(plate,-W*.5,-H*.5)
      c.restore()
    }
    c.restore()
    const vignette=c.createRadialGradient(W/2,H/2,S*.275,W/2,H/2,Math.hypot(W,H)*.5)
    vignette.addColorStop(0,'#02061300');vignette.addColorStop(1,'#03020e79')
    c.fillStyle=vignette;c.fillRect(0,0,W,H)
  }
  images.forEach((img,i)=>{api.on(img,'load',render);if(p.images[i])img.src=p.images[i]})
  api.resize((w,h)=>{
    const d=Math.min(1.7,1400/Math.max(1,w,h))
    W=view.width=frame.width=plate.width=Math.max(1,Math.round(w*d))
    H=view.height=frame.height=plate.height=Math.max(1,Math.round(h*d))
    render()
  })
  function update(n,v,z,done){
    pos=n;speed=clamp(v,-1,1);zoom=z;render()
    const index=wrap(Math.round(n))
    if(done&&selected!==index){
      selected=index
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
  }
  function focus(n,z=zoom,launch=0){
    const from=pos,scale=zoom,d=n-from
    const l=clamp(launch,-1,1),span=clamp(Math.abs(d)*.23+.25,.32,.82)
    api.tween(span*p.duration,t=>{
      const s=t*t*(3-2*t),kick=launch?l*Math.min(2.4,Math.abs(d)*2+.22):0
      const velocity=d*6*t*(1-t)+kick*(1-t)*(1-3*t)
      update(from+d*s+kick*t*(1-t)**2,velocity/(span*5),scale+(z-scale)*s,t===1)
    })
  }
  api.on(view,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,from:pos,v:0,stamp:e.timeStamp,width:view.clientWidth*pitch/W}
    view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)<4&&!drag.moved)return
    drag.moved=true
    const dest=drag.from-dx/drag.width
    const dt=Math.max(7,e.timeStamp-drag.stamp)
    drag.v=.35*drag.v+.65*clamp((dest-pos)*160/dt,-1.7,1.7);drag.stamp=e.timeStamp
    update(dest,drag.v,zoom)
  })
  function settle(e){
    if(e.pointerId!==drag?.id)return
    const d=drag;drag=null
    if(d.moved){
      const v=d.v*Math.exp(-Math.max(0,e.timeStamp-d.stamp)/110)
      focus(Math.round(pos+v*1.35),zoom,v)
    }else if(e.type==='pointerup'){
      const box=view.getBoundingClientRect(),y=(e.clientY-box.top)/box.height
      const u=(e.clientX-box.left)/box.width-.5
      const q=Math.round(pos+(u*W-axis*(.5-y))/(pitch*(1.15-y*.3)))
      focus(q,q===Math.round(pos)?1-Math.round(zoom):0)
    }else focus(Math.round(pos))
  }
  api.on(view,'pointerup',settle);api.on(view,'lostpointercapture',settle)
  api.on(view,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft')focus(Math.round(pos)+(e.key==='ArrowRight'?1:-1))
    else if(e.key==='Enter'||e.key===' ')focus(Math.round(pos),1-Math.round(zoom))
    else return
    e.preventDefault()
  })
  function seek(t){update(2*t*t*(3-2*t),3.7*t*(1-t),.13*Math.sin(Math.PI*t),t===1)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
