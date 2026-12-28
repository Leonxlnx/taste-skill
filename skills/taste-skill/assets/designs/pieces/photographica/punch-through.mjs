export const meta={
  id:'punch-through',title:'Punch through',kind:'component',
  tags:['sports','type','photography','extrusion'],
  use:'Cut a word all the way through a thick block of colour and run an action study behind the openings.',
  interaction:'Pull sideways to change the sightline and pass through the cut type. Tap or use either arrow to step between photographs.',
  ratio:1.75,
  defaults:{text:'PACE',paper:'#d1fb29',ink:'#080d0a',accent:'#8caa1a',font:'Anton, Impact, sans-serif',
    images:['@motion/0','@motion/4','@motion/9','@motion/7'],duration:1460}
}

export function mount(root,p,api){
  api.css(`
    .die{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:pan-y}
    .die:active{cursor:grabbing}.die:focus-visible{outline-offset:-5px}
  `)
  const view=api.el('canvas',{class:'die',tabindex:'0',role:'button','aria-label':'Change photograph behind '+p.text+'. Arrow keys change direction.'},root)
  const g=view.getContext('2d')
  const solid=api.el('canvas'),s=solid.getContext('2d'),texture=api.el('canvas'),v=texture.getContext('2d')
  const count=Math.max(1,p.images.length),index=i=>((i%count)+count)%count
  let W=1,H=1,now=0,grab=null,selection=0,textWidth=1,textHeight=1
  const frames=p.images.map(src=>{
    const f=api.el('img',{alt:''})
    api.on(f,'load',()=>render(now));f.src=src;return f
  })
  function cut(){
    const clean=String(p.text||' ').trim().toUpperCase().slice(0,64)||'·'
    const chars=Array.from(clean)
    const lineCount=Math.max(1,Math.min(chars.length,Math.round(Math.sqrt(chars.length*H/W*.44))))
    const rows=[]
    for(let i=0;i<lineCount;i++){
      const n=chars.splice(0,Math.ceil(chars.length/(lineCount-i))).join('').trim()
      if(n)rows.push(n)
    }
    textWidth=W*.894;textHeight=H*.81
    solid.width=texture.width=W;solid.height=texture.height=H
    s.font='400 190px '+p.font
    s.fillStyle=p.ink
    const leading=textHeight/rows.length
    rows.forEach((text,i)=>{
      const m=s.measureText(text)
      const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight||m.width||1
      const height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent||160
      s.save()
      s.translate((W-textWidth)*.5,(H-textHeight)*.5+leading*(i+.022))
      s.scale(textWidth/width,leading*.958/height)
      s.fillText(text,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);s.restore()
    })
    render(now)
  }
  function fill(img,alpha,offset){
    if(!img?.naturalWidth)return
    const k=1.16*Math.max(W/img.naturalWidth,H/img.naturalHeight)
    v.globalAlpha=alpha
    const w=img.naturalWidth*k,h=img.naturalHeight*k
    v.drawImage(img,(W-w)*.5+W*.074*offset,(H-h)*.5,w,h)
    v.globalAlpha=1
  }
  function render(pos){
    now=pos
    const i=Math.floor(pos),u=pos-i
    const through=Math.sin(Math.PI*u)**6
    const handoff=Math.max(0,Math.min(1,(u-.34)/.32))
    const dx=Math.cos(Math.PI*pos)*.047*Math.min(W,H*1.65)
    const dy=(.043+.016*Math.sin(pos*2*Math.PI))*Math.min(H,W*1.6)
    const zoom=1+through*.135
    v.globalCompositeOperation='source-over';v.fillStyle=p.ink;v.fillRect(0,0,W,H)
    fill(frames[index(i)],1,Math.sin(pos*Math.PI*2))
    fill(frames[index(i+1)],handoff*handoff*(3-2*handoff),Math.sin(pos*Math.PI*2))
    g.clearRect(0,0,W,H)
    g.save()
    g.translate(W*.5,H*.5);g.scale(zoom,zoom);g.translate(-W*.5,-H*.5)
    // Project the back edge of the opening. The overlap of its front and
    // rear silhouettes is the only area that sees the photograph underneath.
    g.drawImage(solid,0,0)
    v.globalCompositeOperation='destination-in'
    v.drawImage(solid,0,0)
    v.save();v.translate(dx,dy);v.drawImage(solid,0,0);v.restore()
    v.globalCompositeOperation='source-over'
    g.drawImage(texture,0,0)
    g.globalCompositeOperation='source-atop'
    g.globalAlpha=.38
    g.fillStyle=p.accent
    g.fillRect(0,0,W,H)
    g.globalAlpha=1;g.drawImage(texture,dx*.14,dy*.16)
    g.restore()
    // The full photograph briefly takes over the surface at the crossing.
    if(through>.002){
      g.save();g.globalAlpha=through
      const img=frames[index(i)],next=frames[index(i+1)]
      for(const [f,a] of [[img,1],[next,handoff]]){
        if(!f?.naturalWidth)continue
        const k=Math.max(W/f.naturalWidth,H/f.naturalHeight)*(1.08+.08*through)
        const w=f.naturalWidth*k,h=f.naturalHeight*k
        g.globalAlpha=through*a
        g.drawImage(f,(W-w)*.5+W*.074*Math.sin(pos*Math.PI*2),(H-h)*.5,w,h)
      }
      g.restore()
    }
  }
  api.resize((w,h)=>{
    const d=Math.min(2,globalThis.devicePixelRatio||1,1740/Math.max(1,w,h))
    W=view.width=Math.max(1,Math.round(w*d));H=view.height=Math.max(1,Math.round(h*d))
    cut()
  })
  root.ownerDocument.fonts?.load('400 190px '+p.font).then(()=>{if(!api.signal.aborted)cut()}).catch(()=>{})
  function emit(){
    const k=index(Math.round(now))
    if(k===selection)return
    selection=k
    root.dispatchEvent(new CustomEvent('select',{detail:{index:k},bubbles:true,composed:true}))
  }
  function pass(goal){
    const from=now
    api.tween(p.duration*Math.max(.24,Math.min(1,Math.abs(goal-now))),t=>{
      render(from+(goal-from)*(.5-.5*Math.cos(t*Math.PI)))
      if(t===1)emit()
    })
  }
  api.on(view,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grab={id:e.pointerId,x:e.clientX,from:now};view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(grab?.id===e.pointerId)render(grab.from+Math.max(-1,Math.min(1,(grab.x-e.clientX)/Math.max(1,.54*view.clientWidth))))
  })
  api.on(view,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const change=now-grab.from
    pass(Math.abs(change)<.011?Math.round(grab.from)+1:Math.round(now+Math.sign(change)*.19))
    grab=null
  })
  api.on(view,'pointercancel',()=>{grab=null;pass(Math.round(now))})
  api.on(view,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault();pass(Math.round(now)+(e.key==='ArrowLeft'?-1:1))
  })
  function seek(t){render(t*t*(3-2*t));if(t===0||t===1)emit()}
  return {seek,play(){pass(Math.round(now)+1)}}
}
