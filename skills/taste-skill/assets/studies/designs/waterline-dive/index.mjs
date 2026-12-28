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
  const stage = make('div', 'waterline-dive', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 3.3))) * 100 + '%'
  const scene = make('div', 'scene', track)
  const stops=Array.isArray(options.stops) ? options.stops.slice(0,3) : []
  stage.style.setProperty('--ink', options.ink || '#ffefd2')
  stage.style.setProperty('--paper', options.paper || '#06454f')
  stage.style.setProperty('--accent', options.accent || '#fff7ed')
  const staging=make('div','staging',scene)
  staging.hidden=true
  const screen=make('canvas','fill screen',scene)
  const context=screen.getContext('2d')
  screen.setAttribute('role','img')
  make('h2','heading',scene,options.heading)
  const path=make('div','path',scene)
  const images=stops.map(entry=>{
    const image=picture(staging,entry.image)
    listen(image,'load',queue)
    return image
  })
  const markers=stops.map((entry,i)=>{
    const button=make('button','marker',path,entry.title)
    listen(button,'click',()=>reader.scrollTo({
      top:(reader.scrollHeight-reader.clientHeight)*[0,.652,1][i],
      behavior:reduce.matches?'auto':'smooth'
    }))
    return button
  })
  function draw(scroll){
    const W=scene.clientWidth,H=scene.clientHeight
    if(!W||!H||!images.length)return
    const resolution=Math.min(1.7,win.devicePixelRatio || 1,1850/Math.max(W,H))
    const w=Math.round(W*resolution),h=Math.round(H*resolution)
    if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h}
    const p=reduce.matches?(scroll<.485?0:scroll<.81?.652:1):scroll
    const drop=ease(p/.56),level=ease((p-.43)/.19),dive=ease((p-.664)/.304)
    const active=Math.min(stops.length-1,level<.52?0:dive<.53?1:2)
    markers.forEach((element,i)=>element.setAttribute('aria-current',String(i===active)))
    screen.setAttribute('aria-label',stops[active].alt || stops[active].title)
    const small=w<h
    function paint(index,angle,zoom,slide,down){
      const image=images[Math.min(index,images.length-1)]
      if(!image?.naturalWidth)return
      const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle))
      const mix=Math.max(((w+2*Math.abs(slide))*c+h*s)/image.naturalWidth,
                         ((h+2*Math.abs(down))*c+(w+2*Math.abs(slide))*s)/image.naturalHeight)*zoom
      const dw=image.naturalWidth*mix,dh=image.naturalHeight*mix
      context.save()
      const crop=index===2 && small ? Math.max(0,dw-w)*.177:0
      context.translate(w*.5+slide-crop,h*.5+down)
      context.rotate(angle)
      context.drawImage(image,-dw*.5,-dh*.5,dw,dh)
      context.restore()
    }
    context.clearRect(0,0,w,h)
    if(level<1)paint(0,(1-drop)*.364-.04,1+2.42*drop*drop,-w*(small?.06:.155)*(1-drop),0)
    if(level>0 && dive<1){
      context.globalAlpha=level
      paint(1,0,1.04+.56*ease((p-.489)/.47),0,-h*.068*dive)
      context.globalAlpha=1
    }
    if(dive>0) {
      context.save()
      context.beginPath()
      context.moveTo(-2,h+2)
      const crest=Math.sin(Math.PI*dive)
      for(let i=0;i<=100;i++){
        const u=i/100
        const rise=.074*Math.sin(u*6.28+p*12)+.026*Math.sin(u*15.3-p*9)+.009*Math.cos(u*48+p*38)
        context.lineTo(u*(w+4)-2,h*(1.025-1.05*dive+rise*crest))
      }
      context.lineTo(w+2,h+2)
      context.closePath()
      context.save()
      context.clip()
      paint(2,-.048*(1-dive),1.2-.17*dive,0,h*.073*(1-dive))
      context.restore()
      context.lineWidth=crest*h*.004
      context.strokeStyle='rgba(215,255,255,'+.83*crest+')'
      context.shadowColor='#d7fff8'
      context.shadowBlur=h*.024*crest
      context.stroke()
      context.restore()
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
