export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const listeners = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, {signal:listeners.signal})
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  function make(tag, name, parent, text) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  function picture(parent, path, alt = '') {
    const img = make('img', 'photo', parent)
    img.alt = alt
    img.draggable = false
    if (typeof path === 'string' && path.trim()) {
      try {
        const url = new win.URL(path, doc.baseURI)
        if ((url.origin === win.location.origin && ['http:', 'https:', 'file:', 'blob:'].includes(url.protocol)) ||
            /^data:image\/(?:png|webp|jpeg|gif|avif);base64,/i.test(path)) img.src = url.href
      } catch { /* Leave the fallback color in place for invalid paths. */ }
    }
    return img
  }
  const stage = make('div', 'passage-chain', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 3.85))) * 100 + '%'
  const scene = make('div', 'scene', track)
  const steps=Array.isArray(options.steps)?options.steps:[]
  stage.style.setProperty('--ink', options.ink || '#ffedc7')
  stage.style.setProperty('--paper', options.paper || '#1b211a')
  const inventory=make('div','staging',scene)
  inventory.hidden=true
  const screen=make('canvas','fill screen',scene)
  screen.setAttribute('role','img')
  const ctx=screen.getContext('2d')
  const title=make('h2','title',scene,options.heading)
  const name=make('div','name',scene)
  name.setAttribute('aria-live','polite')
  const images=steps.map(entry=>{
    const img=picture(inventory,entry.image)
    listen(img,'load',queue)
    return img
  })
  const bound=n=>Math.max(.03,Math.min(.95,Number(n)||.38))
  function draw(scroll){
    if(!scene.clientWidth || !scene.clientHeight || !steps.length)return
    const scale=Math.min(1.6,win.devicePixelRatio || 1,1800/Math.max(scene.clientWidth,scene.clientHeight))
    const w=Math.round(scene.clientWidth*scale),h=Math.round(scene.clientHeight*scale)
    if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h}
    const limit=steps.length-1
    const track=scroll*limit
    const index=Math.min(limit,reduce.matches?Math.round(track):Math.floor(track))
    const t=reduce.matches?0:ease((track-index-.14)/.82)
    const active=Math.min(limit,index+(t>.64?1:0))
    title.style.opacity=String(1-ease(scroll*8))
    name.style.opacity=String((1-Math.sin(t*Math.PI)**3)*ease(scroll*8))
    if(name.textContent!==steps[active].title){
      name.textContent=steps[active].title
      screen.setAttribute('aria-label',steps[active].title)
    }
    ctx.clearRect(0,0,w,h)
    // Keep an inner view at its native depth. Only its foreground portal
    // expands, so scenery beyond it does not stretch with the arch.
    for(let i=steps.length-1;i>=index;i--){
      const img=images[i]
      if(!img?.naturalWidth)continue
      const phase=i===index?t:0
      const opening=steps[i].opening
      const factor=Math.max(w/img.naturalWidth,h/img.naturalHeight)
      let width=img.naturalWidth*factor,height=img.naturalHeight*factor
      let x=(w-width)/2,y=(h-height)/2
      if(!opening||i===limit){
        ctx.drawImage(img,x,y,width,height)
        continue
      }
      const left=clamp(Number(opening.left)||0),top=clamp(Number(opening.top)||0)
      const span=bound(opening.width),heightFraction=bound(opening.height)
      const cap=Math.min(heightFraction*.47,Math.max(0,Number(opening.radius)||0))
      const cx=left+span*.5,cy=top+(heightFraction+cap)*.5
      const zoom=Math.max(w/(span*width),h/((heightFraction-cap)*height),1)*1.13
      const k=Math.pow(zoom,phase)
      width*=k;height*=k
      x=w*.5-width*(.5+(cx-.5)*phase)
      y=h*.5-height*(.5+(cy-.5)*phase)
      const l=x+left*width,r=l+span*width,begin=y+top*height,end=begin+heightFraction*height
      const rise=height*cap
      ctx.save()
      ctx.beginPath()
      ctx.rect(0,0,w,h)
      ctx.moveTo(l,end)
      if(opening.half){
        ctx.lineTo(l,begin)
        ctx.bezierCurveTo(l+(r-l)*.62,begin,r,begin+rise*.42,r,begin+rise)
      } else {
        ctx.lineTo(l,begin+rise)
        ctx.bezierCurveTo(l,begin-rise*.33,r,begin-rise*.33,r,begin+rise)
      }
      ctx.lineTo(r,end);ctx.closePath()
      ctx.clip('evenodd')
      ctx.drawImage(img,x,y,width,height)
      if(phase>.02 && phase<.98){
        ctx.globalAlpha=Math.sin(Math.PI*phase)*.24
        for(let j=1;j<=3;j++){
          const streak=1+j*.012
          ctx.drawImage(img,w*.5+(x-w*.5)*streak,h*.5+(y-h*.5)*streak,width*streak,height*streak)
        }
      }
      ctx.restore()
    }
  }
  let frame = 0
  function redraw() {
    frame = 0
    const p = clamp(reader.scrollTop / Math.max(1,reader.scrollHeight - reader.clientHeight))
    draw(p)
  }
  function queue() {
    if (!frame) frame = win.requestAnimationFrame(redraw)
  }
  listen(reader, 'scroll', queue)
  listen(reduce, 'change', queue)
  const resize = new win.ResizeObserver(queue)
  resize.observe(stage)
  draw(0)
  return () => {
    resize.disconnect()
    listeners.abort()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
