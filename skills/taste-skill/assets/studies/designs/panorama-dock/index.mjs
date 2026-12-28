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
  const stage = make('section', 'panorama-dock', root)
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 820))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const stops = options.stops || []
  const page = make('article','page',stage)
  const photographs = stops.map(item => {
    const image = make('img','',page)
    image.alt = item.title
    picture(image,item.src)
    return image
  })
  const title = make('h2','',page)
  const trigger = make('button','trigger',stage)
  make('div','heading',stage,options.title)
  const dock = make('nav','dock',stage)
  dock.setAttribute('aria-label',options.menu || 'Route')
  const compact = make('div','compact',dock)
  const belt = make('div','belt',dock)
  const strip = make('div','strip',belt)
  const footer = make('div','footer',dock)
  make('span','subtitle',footer,options.subtitle)
  const notes = make('span','notes',footer)
  const position = make('span','position',footer)
  const links = []
  const labels = []
  let active = 0
  let selected = -1
  let open = false
  let requested = 0
  let frame = 0
  let previousTime = 0
  const limit = () => Math.max(0,belt.scrollWidth-belt.clientWidth)

  function updateNotes(index) {
    if (selected === index || !stops[index]) return
    selected = index
    notes.textContent = stops[index].description
    position.textContent = (index+1) + ' / ' + stops.length
  }
  function pan(now) {
    const dt = Math.min(60,now-previousTime)
    previousTime = now
    const distance = requested-belt.scrollLeft
    if (motion.matches || Math.abs(distance)<2) {
      belt.scrollLeft = requested
      frame = 0
      return
    }
    const step = distance*(1-Math.exp(-dt/(duration*.16)))
    belt.scrollLeft += Math.sign(distance)*Math.max(1,Math.abs(step))
    frame = win.requestAnimationFrame(pan)
  }
  function aim(x) {
    requested = Math.min(limit(),Math.max(0,x))
    if (frame) return
    previousTime = win.performance.now()
    frame = win.requestAnimationFrame(pan)
  }
  function stopPan() {
    win.cancelAnimationFrame(frame)
    frame = 0
  }
  function center(index) {
    const item = links[index]
    if (item) aim(item.offsetLeft+item.offsetWidth/2-belt.clientWidth/2)
  }
  function setOpen(value,keyboard) {
    open = value
    stage.classList.toggle('open',value)
    belt.inert = !value
    compact.inert = value
    trigger.textContent = value ? options.close || 'Close' : options.menu || 'Route'
    trigger.setAttribute('aria-expanded',String(value))
    if (value) {
      updateNotes(active)
      center(active)
      if (keyboard) links[active]?.focus({preventScroll:true})
    } else {
      stopPan()
      if (keyboard) trigger.focus({preventScroll:true})
    }
  }
  function choose(index,activate) {
    if (!stops[index]) return
    active = index
    title.textContent = stops[index].title
    photographs.forEach((image,i) => {
      image.classList.toggle('active',i === index)
      image.setAttribute('aria-hidden',String(i!==index))
      links[i].setAttribute('aria-current',String(i===index))
      labels[i].setAttribute('aria-current',String(i===index))
    })
    updateNotes(index)
    if (activate) {
      setOpen(false,true)
      options.onSelect?.(stops[index],index)
    }
  }

  stops.forEach((item,index) => {
    const button = make('button','stop',strip)
    links.push(button)
    const word = make('button','short',compact,item.label)
    labels.push(word)
    const number = make('span','ordinal',button,String(index+1).padStart(3,'0'))
    number.setAttribute('aria-hidden','true')
    make('span','label',button,item.label)
    const frame = make('span','image',button)
    const photo = make('img','',frame)
    picture(photo,item.src)
    photo.alt = ''
    listen(word,'click',() => choose(index,true))
    listen(button,'click',() => choose(index,true))
    listen(button,'pointerenter',() => updateNotes(index))
    listen(button,'focus',() => {
      updateNotes(index)
      if (button.matches(':focus-visible')) center(index)
    })
  })
  choose(0,false)
  setOpen(!!options.open,false)
  listen(trigger,'click',() => setOpen(!open,trigger.matches(':focus-visible')))
  listen(belt,'pointermove',event => {
    if (event.pointerType !== 'mouse' || event.buttons) return
    const rect = belt.getBoundingClientRect()
    const ratio = (event.clientX - rect.left)/Math.max(1,rect.width)
    aim(limit()*(ratio-.08)/.84)
  })
  listen(belt,'pointerdown',stopPan)
  listen(belt,'wheel',event => {
    if (event.ctrlKey) return
    if (Math.abs(event.deltaX)>Math.abs(event.deltaY)) {stopPan();return}
    const x = frame ? requested : belt.scrollLeft
    if ((event.deltaY<0 && x<=0) || (event.deltaY>0 && x>=limit())) return
    event.preventDefault()
    aim(x+event.deltaY*(event.deltaMode ? 22 : 1))
  },{passive:false})
  listen(stage,'keydown',event => {
    if (event.key === 'Escape' && open) return setOpen(false,true)
    const items = open ? links : labels
    const index = items.indexOf(event.target)
    if (index<0) return
    const i = {ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:items.length-1}[event.key]
    if (typeof i !== 'number') return
    event.preventDefault()
    const next = Math.max(0,Math.min(i,items.length-1))
    items[next].focus({preventScroll:open})
    if (open) center(next)
  })
  const observer = new win.ResizeObserver(() => {
    if (open && links.length) center(Math.max(0,selected))
  })
  observer.observe(belt)
  return () => {
    controller.abort()
    observer.disconnect()
    stopPan()
    stage.remove()
  }
}
