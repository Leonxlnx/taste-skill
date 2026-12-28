export const meta = {
  id:'race-finish',title:'At the tape',kind:'component',
  tags:['sport','slit scan','kinetic','photography'],
  use:'Cut from one race photograph to the next through a diagonal finish camera.',
  interaction:'Scrub to aim the slit. Pull vertically to stretch its exposure. Tap or use the arrow keys to advance.',
  ratio:1.8,
  defaults:{
    paper:'#192121',ink:'#081214',accent:'#eaff48',font:'Archivo, Arial, sans-serif',
    images:['@motion/0','@motion/7','@motion/2','@motion/1'],
    duration:2180,angle:12,stretch:.32
  }
}

export function mount(root,p,api){
  api.css(`
    .finish{display:block;position:absolute;inset:0;width:100%;height:100%;background:var(--paper);touch-action:none;cursor:ew-resize}
    .finish:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
  `)
  const view=api.el('canvas',{class:'finish',role:'group',tabindex:'0','aria-label':'Finish camera. Drag the exposure or press the arrow keys to change the photograph.'},root)
  const ctx=view.getContext('2d',{alpha:false})
  const urls=(p.images||[]).filter(Boolean)
  const assets=new Map()
  const cap=(v,l,h)=>Math.max(l,Math.min(h,v))
  const mod=i=>((i%urls.length)+urls.length)%urls.length
  let w=1,h=1,shear=0,pad=0,current=0,grab=null
  let from=0,to=0,gate=.355,trail=cap(Number(p.stretch)||.32,.08,.6)
  const rest=trail
  const cache=[]
  function load(n){
    if(!urls.length)return
    const id=mod(n)
    if(assets.has(id))return assets.get(id)
    const photo=api.el('img',{alt:'',decoding:'async'})
    assets.set(id,photo)
    api.on(photo,'load',()=>{if(from===id||to===id)paint()})
    photo.src=urls[id]
    return photo
  }
  // Shear the negative first. Undoing this on projection keeps the untouched
  // parts of the photograph straight while a single diagonal line is scanned.
  function plate(id){
    const image=load(id)
    if(!image?.naturalWidth)return null
    const known=cache.findIndex(a=>a.id===id)
    if(known!==-1){
      // Protect the source plate from reuse while the destination is prepared.
      const [hit]=cache.splice(known,1)
      cache.push(hit)
      return hit.canvas
    }
    const canvas=cache.length<2?api.el('canvas'):cache.shift().canvas
    canvas.width=w+2*pad
    canvas.height=h
    const c=canvas.getContext('2d')
    const iw=image.naturalWidth,ih=image.naturalHeight
    const f=Math.max(w/iw,h/ih)
    c.setTransform(1,0,shear,1,pad-shear*h/2,0)
    c.drawImage(image,(w-iw*f)/2,(h-ih*f)/2,iw*f,ih*f)
    cache.push({id,canvas})
    return canvas
  }
  function paint(){
    if(!ctx||!urls.length)return
    const a=plate(from), b=from===to?a:plate(to)
    const front=a||b,back=b||a
    if(!front)return
    const edge=gate*w+pad, span=trail*w, extent=w+2*pad
    ctx.setTransform(1,0,0,1,0,0)
    ctx.fillStyle=p.paper
    ctx.fillRect(0,0,w,h)
    ctx.setTransform(1,0,-shear,1,-pad+shear*h/2,0)
    ctx.drawImage(front,0,0)
    if(front!==back&&edge>0){
      const end=Math.min(edge,extent)
      ctx.drawImage(back,0,0,end,h,0,0,end,h)
    }
    if(edge<0||edge-span>extent)return
    const sample=cap(edge,pad+1,pad+w-2)
    const count=Math.floor(cap(span*.41,34,136))
    for(let i=0;i<count;i++){
      const t=i/count,next=(i+1)/count
      const l=edge-span+span*t,r=edge-span+span*next
      if(r<0||l>=extent)continue
      const ease=(1-t)**3
      const x=sample-1-span*(ease*.115+.003*Math.sin(63*t)*Math.sin(7*t))
      const alpha=cap(t*3,0,1)
      ctx.globalAlpha=alpha
      ctx.drawImage(back,Math.max(0,x),0,1.3,h,l,0,r-l+.85,h)
    }
    ctx.globalAlpha=1
    const glaze=ctx.createLinearGradient(edge-span,0,edge,0)
    glaze.addColorStop(0,'transparent')
    glaze.addColorStop(.76,p.ink)
    glaze.addColorStop(1,'transparent')
    ctx.globalAlpha=.2
    ctx.fillStyle=glaze
    ctx.fillRect(edge-span,0,span,h)
    ctx.globalAlpha=.96
    ctx.fillStyle=p.accent
    ctx.fillRect(edge,0,Math.max(1,w*.0021),h)
    ctx.globalAlpha=1
  }
  api.resize((width,height)=>{
    const factor=Math.min(globalThis.devicePixelRatio||1,2,1600/Math.max(1,width,height))
    view.width=w=Math.max(1,Math.round(width*factor))
    view.height=h=Math.max(1,Math.round(height*factor))
    shear=cap(Math.tan(cap(Number(p.angle)||0,-32,32)*Math.PI/180),-.34*w/h,.34*w/h)
    pad=Math.ceil(Math.abs(shear)*h/2)+2
    cache.length=0
    paint()
  })
  const smooth=t=>t*t*(3-2*t)
  function exposure(t,start,end,origin=.355,length=rest){
    const empty=-.21, full=1.25+rest*1.35
    if(t<.18){
      const q=smooth(t/.18)
      from=to=start
      gate=origin+(empty-origin)*q
      trail=length+(rest-length)*q
    }else if(t<.79){
      const q=(t-.18)/.61
      from=start;to=end
      gate=empty+(full-empty)*smooth(q)
      trail=rest*(1+Math.sin(q*Math.PI)*.44)
    }else{
      const q=smooth((t-.79)/.21)
      from=to=end
      gate=empty+(.355-empty)*q
      trail=rest
    }
    current=gate<.5?from:to
    paint()
  }
  function seek(t){if(urls.length)exposure(t,0,mod(1))}
  function play(step=1){
    if(!urls.length)return
    const start=current,end=mod(start+step),origin=gate,length=trail
    load(end)
    api.tween(p.duration,t=>exposure(t,start,end,origin,length))
  }
  api.on(view,'pointerdown',e=>{
    if(e.button!==0||grab)return
    api.stop()
    grab={id:e.pointerId,x:e.clientX,y:e.clientY,gate,trail,box:view.getBoundingClientRect(),moved:false}
    view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(!grab||e.pointerId!==grab.id)return
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y
    if(Math.hypot(dx,dy)>3)grab.moved=true
    if(!grab.moved)return
    from=to=current
    gate=cap(grab.gate+dx/Math.max(1,grab.box.width),.04,.98)
    trail=cap(grab.trail-dy/Math.max(1,grab.box.height),.035,.74)
    paint()
  })
  function release(e){
    if(!grab||grab.id!==e.pointerId)return
    const tap=!grab.moved&&e.type==='pointerup'
    grab=null
    if(tap)play()
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(view,name,release)
  api.on(view,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault()
    play(e.key==='ArrowLeft'?-1:1)
  })
  if(urls.length)load(1)
  seek(0)
  return {seek,play:()=>play()}
}
