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
  const stage = make('section', 'channel-focus', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 670))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const channels = (options.channels||[]).filter(group=>group.photos?.length)
  const n = channels.length
  const field = make('div','field',stage)
  field.tabIndex = 0
  field.setAttribute('aria-label',options.title||'Collections')
  const track = make('div','track',field)
  const heading = make('button','heading',field)
  heading.setAttribute('aria-live','polite')
  const title = make('span','name',heading)
  const count = make('sup','',heading)
  const viewer = make('div','viewer',stage)
  viewer.inert = true
  const close = make('button','close',viewer,options.close||'Close')
  const category = make('span','category',viewer)
  const display = make('button','display',viewer)
  const large = image(display,null)
  const slit = make('div','slit',viewer)
  const reel = make('div','reel',slit)
  const columns = []
  const thumbs = []
  let current = 0
  let frame = 0
  let drag = null
  let moved = false
  let last = -Infinity
  const mod = (x,total) => (x%total+total)%total

  function select(index,animate = true) {
    if (!n) return
    const old = current
    current = mod(index,n)
    const group = channels[current]
    columns.forEach(({el,minis},i)=>{
      const slot = mod(i-current+Math.floor(n/2),n)-Math.floor(n/2)
      const prev = Number(el.dataset.slot||0)
      const skip = !animate || Math.abs(slot-prev)>1
      el.dataset.slot = slot
      if (skip) el.style.transition = 'none'
      el.style.transform = 'translateX('+slot*100+'%)'
      el.setAttribute('aria-current',String(i===current))
      minis.forEach(button=>button.tabIndex = i===current ? 0 : -1)
      if (skip) { void el.offsetWidth; el.style.transition = '' }
    })
    title.textContent = category.textContent = group.title
    count.textContent = '('+group.photos.length+')'
    stage.style.setProperty('--tone',win.CSS.supports('color',group.tone||'') ? group.tone : 'var(--ink)')
    if (animate && !motion.matches && current!==old) {
      heading.getAnimations().forEach(a=>a.cancel())
      heading.animate([{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0)'}],{duration:duration*.75,easing:'ease-out'})
    }
  }
  function show(index) {
    const group = channels[current]
    if (!group) return
    frame = mod(index,group.photos.length)
    picture(large,group.photos[frame])
    large.alt = group.title+' '+(frame+1)
    display.setAttribute('aria-label',group.title+' '+(frame+1)+' →')
    thumbs.forEach((button,i)=>{
      button.hidden = i>=group.photos.length
      if (button.hidden) return
      picture(button.firstElementChild,group.photos[i])
      button.setAttribute('aria-label',group.title+' '+(i+1))
      button.setAttribute('aria-current',String(i===frame))
    })
    reel.style.transform = 'translateY(calc(-1 * var(--step) * '+(frame+.5)+'))'
    if (!motion.matches) {
      large.getAnimations().forEach(a=>a.cancel())
      large.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],
        {duration:duration*.73,easing:'cubic-bezier(.16,.76,.22,1)'})
    }
    options.onSelect?.(group,frame)
  }
  function open(index) {
    if (!n) return
    field.inert = true
    viewer.inert = false
    stage.classList.add('reading')
    close.focus({preventScroll:true})
    show(index)
  }
  function exit() {
    field.inert = false
    viewer.inert = true
    stage.classList.remove('reading')
    columns[current]?.minis[frame]?.focus({preventScroll:true})
  }
  channels.forEach((group,i)=>{
    const el = make('div','channel',track)
    const minis = group.photos.map((src,j)=>{
      const button = make('button','mini',el)
      image(button,src).decoding = 'async'
      button.setAttribute('aria-label',group.title+' '+(j+1))
      listen(button,'click',e=>{
        if (moved && e.detail) return
        if (i===current) open(j)
        else select(i)
      })
      return button
    })
    el.style.setProperty('--rows',Math.ceil(minis.length/2))
    columns.push({el,minis})
  })
  const max = Math.max(0,...channels.map(group=>group.photos.length))
  for (let i=0;i<max;i++) {
    const button = make('button','thumb',reel)
    image(button,null)
    thumbs.push(button)
    listen(button,'click',()=>show(i))
  }
  listen(heading,'click',()=>open(0))
  listen(display,'click',()=>show(frame+1))
  listen(close,'click',exit)
  listen(stage,'wheel',e=>{
    const distance = Math.abs(e.deltaX)>Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    if (!distance || !n) return
    e.preventDefault()
    if (e.timeStamp-last<duration*.6) return
    last = e.timeStamp
    if (viewer.inert) select(current+Math.sign(distance))
    else show(frame+Math.sign(distance))
  },{passive:false})
  listen(field,'pointerdown',e=>{
    if (e.button!==0) return
    moved = false
    drag = {x:e.clientX,id:e.pointerId}
    e.target.setPointerCapture(e.pointerId)
  })
  listen(field,'pointermove',e=>{
    if (drag?.id!==e.pointerId) return
    const dx = e.clientX-drag.x
    moved ||= Math.abs(dx)>7
    if (moved) track.style.transform = 'translateX('+dx+'px)'
  })
  function end(e) {
    if (drag?.id!==e.pointerId) return
    const dx = e.clientX-drag.x
    const step = columns[0]?.el.offsetWidth || 1
    drag = null
    if (!moved) return
    const delta = Math.abs(dx)>step*.21 ? Math.sign(dx)*Math.max(1,Math.round(Math.abs(dx)/step)) : 0
    select(current-delta,false)
    track.style.transform = ''
    if (!motion.matches) {
      track.getAnimations().forEach(a=>a.cancel())
      track.animate([{transform:'translateX('+(dx-delta*step)+'px)'},{transform:'none'}],
        {duration:duration*.8,easing:'cubic-bezier(.12,.8,.29,1)'})
    }
  }
  listen(field,'pointerup',end)
  listen(field,'pointercancel',end)
  listen(stage,'keydown',e=>{
    if (e.key==='Escape') return exit()
    if (!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    const delta = ['ArrowLeft','ArrowUp'].includes(e.key) ? -1 : 1
    if (viewer.inert) { field.focus({preventScroll:true}); select(current+delta) }
    else show(frame+delta)
  })
  select(0,false)
  return ()=>{ controller.abort(); stage.remove() }
}
