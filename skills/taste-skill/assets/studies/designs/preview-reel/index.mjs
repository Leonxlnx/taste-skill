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
  const stage = make('section', 'preview-reel', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 560))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const frames = options.frames || []
  const n = frames.length
  const spread = make('div','spread',stage)
  make('h2','',spread,options.title)
  make('span','category',spread,options.heading)
  const heading = make('p','copy',spread)
  heading.setAttribute('aria-live','polite')
  const film = make('div','film',spread)
  film.tabIndex = 0
  const strip = make('div','strip',film)
  const large = make('button','large',spread)
  const older = image(large,null)
  const newer = image(large,null)
  const reader = make('div','reader',stage)
  reader.inert = true
  const full = image(reader,null)
  const close = make('button','close',reader,options.close||'Close')
  let current = -1
  let previous = -Infinity
  let drag = null
  let moved = false
  let lastDirection = 0
  const items = frames.map((frame,i)=>{
    const el = make('button','frame',strip)
    const cell = make('span','cell',el)
    image(cell,frame.src)
    const label = make('span','caption',el,frame.title)
    make('span','subject',label,frame.subject)
    listen(el,'click',e=>{
      if (e.detail && moved) return
      if (i===current) open()
      else select(i)
    })
    return el
  })
  function select(index,animate = true) {
    if (!n) return
    const to = (index%n+n)%n
    const direction = index<current ? -1 : 1
    if (animate && to===current) return
    if (frames[current]) picture(older,frames[current].src)
    current = to
    const item = frames[current]
    picture(newer,item.src)
    newer.alt = item.title
    large.setAttribute('aria-label',item.title)
    heading.textContent = item.note
    items.forEach((button,j)=>{
      const step = (j-to+Math.floor(n/2)+n)%n-Math.floor(n/2)
      const was = Number(button.dataset.slot||0)
      const skip = !animate || Math.abs(step-was)>Math.floor(n/2)
      if (skip) button.style.transition = 'none'
      button.dataset.slot = step
      button.style.setProperty('--slot',step)
      button.setAttribute('aria-current',String(!step))
      button.tabIndex = Math.abs(step)<3 ? 0 : -1
      if (skip) { void button.offsetWidth; button.style.transition = '' }
    })
    if (!reader.inert) {
      picture(full,item.src)
      full.alt = item.title
    }
    if (animate && !motion.matches) {
      const photo = reader.inert ? newer : full
      photo.getAnimations().forEach(a=>a.cancel())
      const positive = (lastDirection||direction)>0
      photo.animate([{clipPath:positive?'inset(100% 0 0 0)':'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],
        {duration,easing:'cubic-bezier(.58,.05,.22,1)'})
      heading.getAnimations().forEach(a=>a.cancel())
      heading.animate([{opacity:0},{opacity:1}],{duration:duration*.8})
    }
    lastDirection = 0
    if (animate) options.onSelect?.(item,current)
  }
  function open() {
    if (!n) return
    const frame = frames[current]
    picture(full,frame.src)
    full.alt = frame.title
    spread.inert = true
    reader.inert = false
    stage.classList.add('reading')
    close.focus({preventScroll:true})
    if (!motion.matches) {
      full.getAnimations().forEach(a=>a.cancel())
      full.animate([{transform:'translate(10%,12%) scale(.75)'},{transform:'none'}],
        {duration,easing:'cubic-bezier(.16,.76,.26,1)'})
    }
    options.onSelect?.(frame,current)
  }
  function dismiss() {
    spread.inert = false
    reader.inert = true
    stage.classList.remove('reading')
    large.focus({preventScroll:true})
  }
  listen(large,'click',open)
  listen(close,'click',dismiss)
  listen(stage,'wheel',e=>{
    if (Math.abs(e.deltaY)<10 || !n) return
    e.preventDefault()
    if (e.timeStamp-previous<duration*.63) return
    previous = e.timeStamp
    select(current+Math.sign(e.deltaY))
  },{passive:false})
  listen(film,'pointerdown',e=>{
    if (e.button!==0) return
    moved = false
    drag = {y:e.clientY,id:e.pointerId}
    e.target.setPointerCapture(e.pointerId)
  })
  listen(film,'pointermove',e=>{
    if (drag?.id!==e.pointerId) return
    const dy = e.clientY-drag.y
    moved ||= Math.abs(dy)>4
    if (moved) strip.style.translate = '0 '+dy+'px'
  })
  function release(e) {
    if (drag?.id!==e.pointerId) return
    const dy = e.clientY-drag.y
    drag = null
    if (!moved) return
    strip.style.translate = ''
    const step = Math.round(dy/(stage.clientHeight/6))
    if (step) {
      lastDirection = -Math.sign(step)
      select(current-step)
    }
    if (!motion.matches) {
      strip.getAnimations().forEach(a=>a.cancel())
      strip.animate([{translate:'0 '+dy+'px'},{translate:'0 0'}],{duration,easing:'cubic-bezier(.23,.82,.22,1)'})
    }
  }
  listen(film,'pointerup',release)
  listen(film,'pointercancel',release)
  listen(stage,'keydown',e=>{
    if (e.key==='Escape' && !reader.inert) return dismiss()
    if (e.key!=='ArrowUp' && e.key!=='ArrowDown') return
    e.preventDefault()
    select(current+(e.key==='ArrowDown'?1:-1))
    if (reader.inert) items[current]?.focus({preventScroll:true})
  })
  select(Math.floor(Number(options.start)||0),false)
  return ()=>{ controller.abort(); stage.remove() }
}
