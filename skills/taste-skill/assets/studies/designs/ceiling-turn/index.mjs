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
  const stage = make('div', 'ceiling-turn', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 1430) || 0)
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
  const sections=Array.isArray(options.sections) ? options.sections : []
  stage.style.setProperty('--ink', options.ink || '#c8f6f7')
  stage.style.setProperty('--paper', options.paper || '#041318')
  stage.style.setProperty('--primary', options.primary || '#4ee0db')
  stage.style.setProperty('--secondary', options.secondary || '#ffa85d')
  const panels=sections.map((entry,i)=>{
    const view=make('section','fill section '+(i?'inside':'cover'),stage)
    make('h2','heading',view,entry.heading)
    if(entry.description)make('p','copy',view,entry.description)
    if(entry.stills?.length) {
      const row=make('div','stills',view)
      for(const image of entry.stills) {
        const card=make('figure','card',row)
        picture(card,image.image,image.title)
        make('figcaption','caption',card,image.title)
      }
    }
    return view
  })
  const ceiling=make('div','ceiling',stage)
  ceiling.setAttribute('aria-hidden','true')
  const rig=make('div','fill rig',ceiling)
  const tubes=[]
  for(let i=0;i<8;i++){
    const strip=make('div','tube',rig)
    strip.style.setProperty('--lamp',i%3===0 ? 'var(--secondary)' : 'var(--primary)')
    const horizontal=i<4
    strip.style.top=(horizontal ? 18+i*20 : 49+(i%3-1)*11)+'%'
    strip.style.left=(horizontal ? 49+(i%3-1)*8 : 13+(i-4)*23)+'%'
    strip.style.width=(i%2===0 ? 77 : 96)+'%'
    tubes.push(strip)
  }
  const switcher=make('div','switcher',stage)
  const tabs=sections.map((entry,i)=>{
    const link=make('button','link',switcher,entry.label)
    listen(link,'click',()=>select(i))
    return link
  })
  let active=0, pending=0
  function select(index) {
    if(index===active) { if(target)go(0); return }
    if(!progress || index===pending) { pending=index;go(1);return }
    if(progress<.52)pending=index
    else if(progress>.62){active=pending;pending=index;progress=1-progress}
    else pending=index
    go(1)
  }
  listen(stage,'keydown',e=>{
    if(e.key==='Escape') {
      if(progress>0) go(0)
      else if(active) { select(0);tabs[0].focus({preventScroll:true}) }
    }
  })
  listen(doc.fonts,'loadingdone',()=>draw(progress))
  function draw(p) {
    if(p===1){active=pending;progress=target=p=0}
    const shown=p<.52?active:pending
    const front=ease(p/.48)*(1-ease((p-.54)/.46))
    const hidden=ease((p-.05)/.33)*(1-ease((p-.64)/.34))
    const tight=shown!==0
    const width=stage.clientWidth,height=stage.clientHeight
    const span=Math.max(width*.97,height*.9)
    const rest=tight ? -.02 : .278
    const flat=tight ? -74 : -64
    const center=rest+(0.5-rest)*front
    const zoom=(1+front*.8)
    const perspective=Math.max(width,height)*1.25
    ceiling.style.width=ceiling.style.height=span+'px'
    ceiling.style.top=(100*center)+'%'
    ceiling.style.transform='translate(-50%,-50%) perspective('+perspective+'px) rotateX('+(flat*(1-front)-5*front)+'deg) rotateZ('+(-29+82*front)+'deg) scale('+zoom+')'
    tubes.forEach((tube,i)=>{
      const offset=Math.sin(p*Math.PI)*((i%3)-1)*6
      tube.style.transform='translate(-50%,-50%) rotate('+(i<4?0:90)+'deg) translateX('+offset+'%)'
    })
    panels.forEach((panel,i)=>{
      tabs[i].setAttribute('aria-current',String(i===shown))
      panel.hidden=i!==shown
      panel.inert=i!==shown || !!target
      if(i===shown){
        const heading=panel.firstElementChild
        const reach=width>height ? Math.min(1.66,width*.91/Math.max(1,heading.offsetWidth)) : 1
        heading.style.transform='scaleX('+reach+')'
        panel.style.opacity=String(1-hidden)
        panel.style.transform='translateY('+hidden*62+'%) scale('+(1-.1*hidden)+')'
      }
    })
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
