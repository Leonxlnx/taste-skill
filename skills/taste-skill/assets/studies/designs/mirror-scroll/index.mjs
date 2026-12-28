export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const controller = new win.AbortController()
  const listen = (element, type, fn, config = {}) =>
    element.addEventListener(type, fn, { ...config, signal: controller.signal })

  function make(tag, className, parent, label) {
    const node = doc.createElement(tag)
    node.className = className
    if (tag === 'button') node.type = 'button'
    if (label != null) node.textContent = label
    parent.append(node)
    return node
  }
  function picture(image, src) {
    if (typeof src !== 'string' || !src.trim()) return
    try {
      const url = new win.URL(src, doc.baseURI)
      if (url.origin === win.location.origin && /^(https?|blob|file):$/.test(url.protocol)) {
        image.src = url.href
      } else if (/^data:image\/(?:png|webp|jpeg|avif);base64,/i.test(src)) {
        image.src = src
      }
    } catch { image.removeAttribute('src') }
  }
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const stage = make('section', 'mirror-scroll', root)
  stage.setAttribute('aria-label',options.title || 'Portfolio')
  if (typeof options.font === 'string') stage.style.fontFamily = options.font
  function image(parent, src, alt = '') {
    const node = make('img','',parent)
    node.alt = alt
    node.draggable = false
    picture(node,src)
    return node
  }
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 620))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const frames = options.frames || []
  const total = frames.length
  const depth = Math.max(0, Math.min(.35, options.perspective ?? .15))
  const belt = make('div','belt',stage)
  belt.tabIndex = 0
  belt.setAttribute('aria-label',options.title||'Series')
  const label = make('button','label',belt)
  label.setAttribute('aria-live','polite')
  make('span','heading',belt,options.title)
  const viewer = make('div','viewer',stage)
  viewer.inert = true
  const original = image(viewer,null)
  const close = make('button','close',viewer,options.close||'Close')
  const planes = []
  let current = -1
  let center = 0
  let target = 0
  let tween = 0
  let drag = null
  let moved = false
  let last = 0
  let height = 0
  let width = 0
  const wrap = i => (i%total+total)%total

  // Project each edge of the strip once so the adjoining images share a seam.
  function edge(d) {
    const stops = [0,.5,.855,1.39,1.73,2.25,2.64,3.22]
    const x = Math.abs(d)+.5
    const n = Math.min(stops.length-2,Math.floor(x))
    const y = n===0 ? Math.abs(d) : stops[n]+(stops[n+1]-stops[n])*(x-n)
    const phase = Math.max(0,x-1)
    return {y:Math.sign(d)*height*y, z:1/(1+depth*(.5-.5*Math.cos(Math.PI*phase)))}
  }
  function draw() {
    if (!total || !height) return
    const near = Math.round(center)
    if (current!==wrap(near)) {
      current = wrap(near)
      label.textContent = frames[current].title
    }
    const start = near-Math.floor(planes.length/2)
    for (let i=start;i<start+planes.length;i++) {
      const row = planes[(i%planes.length+planes.length)%planes.length]
      const d = i-center
      const top = edge(d-.5)
      const bottom = edge(d+.5)
      const by = top.y * top.z
      const a = (bottom.y*bottom.z-by)/height
      const c = (bottom.z-top.z)/height
      const el = row.el
      row.index = i
      if (row.shown!==wrap(i)) {
        const item = frames[wrap(i)]
        picture(row.pic,item.src)
        picture(row.reflected,item.src)
        el.setAttribute('aria-label',item.title)
        row.shown = wrap(i)
      }
      el.style.transform = 'matrix3d(1,0,0,0,0,'+a+',0,'+c+',0,0,1,0,0,'+by+',0,'+top.z+')'
      row.reflected.style.opacity = String((.5-.5*Math.cos(Math.PI*d))**1.25)
      el.style.filter = 'brightness('+(1-Math.min(.56,Math.abs(d)*.095))+')'
      el.tabIndex = i===near ? 0 : -1
      el.setAttribute('aria-current',String(i===near))
    }
  }
  function size() {
    width = Math.min(stage.clientWidth*(stage.clientWidth>stage.clientHeight ? .355 : .79),stage.clientHeight*.67)
    height = width*.62
    stage.style.setProperty('--width',width+'px')
    stage.style.setProperty('--height',height+'px')
    draw()
  }
  function stop() {
    win.cancelAnimationFrame(tween)
    tween = 0
  }
  function settle(forward) {
    stop()
    target = Math.round(forward)
    const from = center
    const start = win.performance.now()
    const focus = doc.activeElement?.classList.contains('plane')
    function step(now) {
      const t = motion.matches ? 1 : Math.max(0,Math.min(1,(now-start)/duration))
      center = target+(from-target)*(1-t)**4
      draw()
      if (t<1) tween = win.requestAnimationFrame(step)
      else if (focus && !belt.inert) belt.querySelector('[aria-current=true]')?.focus({preventScroll:true})
    }
    step(start)
  }
  function show() {
    if (!frames[current]) return
    stop()
    target = center = Math.round(center)
    draw()
    const item = frames[current]
    picture(original,item.src)
    original.alt = item.title
    viewer.inert = false
    belt.inert = true
    stage.classList.add('expanded')
    close.focus({preventScroll:true})
    if (!motion.matches) {
      original.getAnimations().forEach(a=>a.cancel())
      const x = Math.max(0,(stage.clientWidth-width)/2)
      const y = Math.max(0,(stage.clientHeight-height)/2)
      original.animate([{clipPath:'inset('+y+'px '+x+'px)'},{clipPath:'inset(0)'}],{duration,easing:'cubic-bezier(.15,.83,.3,1)'})
    }
    options.onSelect?.(item,current)
  }
  function exit() {
    stage.classList.remove('expanded')
    viewer.inert = true
    belt.inert = false
    belt.querySelector('[aria-current=true]')?.focus({preventScroll:true})
  }
  for (let n=0;n<Math.min(11,total);n++) {
    const el = make('button','plane',belt)
    const row = {el,pic:image(el,null),reflected:image(el,null)}
    planes.push(row)
    listen(el,'click',e=>{
      if (moved && e.detail) return
      if (row.index===Math.round(center)) show()
      else settle(row.index)
    })
  }
  listen(label,'click',e=>{ if (!moved || !e.detail) show() })
  listen(close,'click',exit)
  listen(original,'click',exit)
  listen(belt,'pointerdown',e=>{
    if (e.button!==0 || !total) return
    moved = false
    stop()
    drag = {pos:center,y:e.clientY,id:e.pointerId}
    e.target.setPointerCapture(e.pointerId)
  })
  listen(belt,'pointermove',e=>{
    if (drag?.id!==e.pointerId) return
    const delta = drag.y-e.clientY
    if (Math.abs(delta)>6) moved = true
    if (!moved || !height) return
    center = drag.pos+delta/(height*.84)
    draw()
  })
  function end(e) {
    if (drag?.id!==e.pointerId) return
    drag = null
    if (moved) settle(center)
  }
  listen(belt,'pointerup',end)
  listen(belt,'pointercancel',end)
  listen(belt,'wheel',e=>{
    if (!total || Math.abs(e.deltaY)<2) return
    e.preventDefault()
    if (e.timeStamp-last<duration*.38) return
    last = e.timeStamp
    settle(target+Math.sign(e.deltaY))
  },{passive:false})
  listen(stage,'keydown',e=>{
    if (e.key==='Escape') return exit()
    if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    const step = ['ArrowUp','ArrowLeft'].includes(e.key) ? -1 : 1
    if (viewer.inert) settle(target+step)
    else {target = center = Math.round(center)+step; draw(); show()}
  })
  const observer = new win.ResizeObserver(size)
  observer.observe(stage)
  size()
  return ()=>{ stop(); observer.disconnect(); controller.abort(); stage.remove() }
}
