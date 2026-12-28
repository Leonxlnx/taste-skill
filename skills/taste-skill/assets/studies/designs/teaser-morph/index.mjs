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
  const stage = make('div', 'teaser-morph', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 920) || 0)
  function tick(now) {
    frame = 0
    const step = reduce.matches || !duration ? 1 : Math.max(0, now - last) / duration
    last = now
    progress = target > progress ? Math.min(target, progress + step) : Math.max(target, progress - step)
    draw(progress)
    if (progress !== target) frame = win.requestAnimationFrame(tick)
  }
  function go(to) {
    target = to
    if (frame) win.cancelAnimationFrame(frame)
    last = win.performance.now()
    tick(last)
  }
  const entries = Array.isArray(options.entries) ? options.entries : []
  stage.style.setProperty('--ink', options.ink || '#282f22')
  stage.style.setProperty('--paper', options.paper || '#eeefe2')
  stage.style.setProperty('--tint', options.tint || '#39543d')
  const layout = make('div','fill layout',stage)
  const directory = make('div','directory',layout)
  make('h2','name',directory,options.heading)
  const links = make('div','links',directory)
  const reader = make('div','reader',layout)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label',options.heading || 'Projects')
  const pictureBox = make('div','cover',reader)
  const details = make('div','details',reader)
  const credits = make('div','credits',details)
  const text = make('p','copy',details)
  const markup = make('button','teaser',reader)
  const upcoming = make('span','upcoming',markup)
  const preview = make('span','preview',markup)
  const flight = make('div','flight',stage)
  flight.setAttribute('aria-hidden','true')
  let current=0, pending=-1, start, end, touchY=null, overshoot=0
  let receiveFocus=false
  const list = entries.map((entry,i) => {
    const link = make('button','jump',links,entry.title)
    listen(link,'click',() => {
      if(i===current) reader.scrollTop=0
      else travel(i,false)
    })
    return link
  })
  function render(i) {
    current=i
    const entry=entries[i]
    if(!entry) { markup.hidden=true; return }
    pictureBox.replaceChildren()
    picture(pictureBox,entry.image,entry.title)
    credits.replaceChildren()
    make('strong','artist',credits,entry.artist)
    make('span','date',credits,entry.date)
    text.textContent=entry.description
    const next=entries[(i+1)%entries.length]
    markup.hidden=entries.length<2
    upcoming.textContent=(options.next || 'Next')+' ↗'
    preview.replaceChildren()
    picture(preview,next.image,next.title)
    list.forEach((button,j) => button.setAttribute('aria-current',i===j?'true':'false'))
    reader.scrollTop=0
    overshoot=0
  }
  function travel(i,fromPreview) {
    if(entries.length<2 || pending!==-1) return
    pending=i
    const bounds=stage.getBoundingClientRect()
    const area=reader.getBoundingClientRect(), item=preview.getBoundingClientRect()
    const w=Math.max(1,bounds.width), h=Math.max(1,bounds.height)
    start={right:(bounds.right-area.right)/w,bottom:(bounds.bottom-area.bottom)/h,width:item.width/w,height:item.height/h}
    end={right:start.right,bottom:start.bottom+(area.height-pictureBox.offsetHeight)/h,width:area.width/w,height:pictureBox.offsetHeight/h}
    if(fromPreview) {
      start.right=(bounds.right-item.right)/w
      start.bottom=(bounds.bottom-item.bottom)/h
    }
    receiveFocus = markup === doc.activeElement
    flight.replaceChildren()
    picture(flight,entries[i].image)
    progress=0
    go(1)
  }
  function advance() { travel((current+1)%Math.max(1,entries.length),true) }
  const atEnd=()=>reader.scrollTop+reader.clientHeight>=reader.scrollHeight-3
  listen(markup,'click',advance)
  listen(reader,'wheel',e => {
    if(!atEnd() || e.deltaY<=0 || pending!==-1) { overshoot=0; return }
    overshoot+=e.deltaY*(e.deltaMode===1 ? 18 : 1)
    if(overshoot>=90)advance()
  })
  listen(reader,'touchstart',e => { touchY=atEnd() ? e.touches[0]?.clientY : null })
  listen(reader,'touchend',e => {
    if(touchY!=null && touchY-e.changedTouches[0]?.clientY>45) advance()
    touchY=null
  })
  listen(stage,'keydown',e => {
    if(e.key==='Escape' && pending!==-1) go(0)
    if(atEnd() && e.target===reader && (e.key==='PageDown'||e.key==='ArrowDown')) {e.preventDefault();advance()}
  })
  render(0)
  function draw(p) {
    if (pending===-1) { flight.hidden=true; return }
    if (p===1 || (!p && !target)) {
      if(p===1)render(pending)
      pending=-1
      flight.hidden=true
      reader.style.opacity='1'
      reader.style.transform='none'
      if(receiveFocus) reader.focus({preventScroll:true})
      return
    }
    flight.hidden=false
    const grow = ease((p-.025)/.914)
    const lift = ease((p-.14)/.86)
    for(const key of ['right','bottom','width','height']) {
      const t=key==='bottom' ? lift : grow
      flight.style[key]=(start[key]+(end[key]-start[key])*t)*100+'%'
    }
    reader.style.opacity=String(1-ease(p/.47))
    reader.style.transform='translateY('+(-5*lift)+'%)'
  }
  const resize = new win.ResizeObserver(() => draw(progress))
  resize.observe(stage)
  draw(progress)
  return () => {
    listeners.abort()
    resize.disconnect()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
