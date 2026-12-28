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
  const stage = make('section', 'pixel-directory', root)
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 430))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const subjects = options.subjects || []
  const page = make('article','page',stage)
  const hero = make('img','',page)
  const heading = make('h2','',page)
  const directory = make('nav','directory',stage)
  directory.setAttribute('aria-label',options.title || 'Contents')
  const rows = make('div','rows',directory)
  const film = make('button','film',directory)
  const still = make('img','',film)
  const caption = make('span','caption',directory)
  make('div','name',stage,options.title)
  const trigger = make('button','trigger',stage)
  const entries = []
  let current = null
  let preview = null
  let timer = 0

  function raster(label,parent) {
    // Render editable lettering at signboard resolution. CSS enlarges whole pixels.
    const canvas = make('canvas','letters',parent)
    const context = canvas.getContext('2d')
    const font = '20px Arial, sans-serif'
    const text = label.toUpperCase()
    canvas.setAttribute('aria-hidden','true')
    context.font = font
    canvas.width = Math.ceil(context.measureText(text).width)+4
    canvas.height = 21
    context.font = font
    context.fillText(text,1,18)
    const pixels = context.getImageData(0,0,canvas.width,canvas.height)
    for (let i=3;i<pixels.data.length;i+=4) pixels.data[i] = pixels.data[i] > 86 ? 255 : 0
    context.putImageData(pixels,0,0)
    context.globalCompositeOperation = 'source-in'
    context.fillStyle = win.getComputedStyle(stage).color
    context.fillRect(0,0,canvas.width,canvas.height)
    canvas.style.width = (canvas.width/21)+'em'
  }
  function frame(entry) {
    if (!entry || entry === preview) return
    preview = entry
    const {item} = entry
    picture(still,item.src)
    still.alt = item.alt || ''
    caption.textContent = item.title
    film.setAttribute('aria-label',item.title)
    if (!motion.matches) {
      still.getAnimations().forEach(a => a.cancel())
      still.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],
        {duration:duration*.55,easing:'cubic-bezier(.15,.64,.21,1)'})
    }
  }
  function pause() { win.clearTimeout(timer) }
  function run() {
    pause()
    if (motion.matches || directory.inert || entries.length < 2) return
    timer = win.setTimeout(() => {
      frame(entries[(entries.indexOf(preview)+1)%entries.length])
      run()
    },Math.max(1800,duration*5))
  }
  function toggle(open,focus) {
    stage.classList.toggle('open',open)
    directory.inert = !open
    trigger.textContent = open ? options.close || 'Close' : options.menu || 'Contents'
    trigger.setAttribute('aria-expanded',String(open))
    if (open) frame(current)
    if (focus) {
      const target = open && current ? current.node : trigger
      target.focus({preventScroll:true})
    }
    run()
  }
  function select(entry,activate) {
    if (!entry) return
    current = entry
    entries.forEach(e=>e.node.setAttribute('aria-current',String(e===entry)))
    heading.textContent = entry.item.title
    picture(hero,entry.item.src)
    hero.alt = entry.item.alt || ''
    if (activate) {
      toggle(false,true)
      options.onSelect?.(entry.item)
    }
  }
  function entryFor(item,parent,main) {
    const node = make('button',main ? 'primary' : 'secondary',parent)
    const entry = {node,item}
    entries.push(entry)
    if (main) {
      node.setAttribute('aria-label',item.title)
      raster(item.title,node)
    } else node.textContent = item.title
    const point = () => { pause(); frame(entry) }
    listen(node,'pointerenter',point)
    listen(node,'focus',point)
    listen(node,'click',() => select(entry,true))
  }
  subjects.forEach((subject,i) => {
    const row = make('div','line',rows)
    const number = make('span','number',row,i+1)
    number.setAttribute('aria-hidden','true')
    entryFor(subject,row,true)
    const parts = make('div','parts',row)
    for (const part of subject.parts || []) entryFor(part,parts,false)
  })
  select(entries[0],false)
  toggle(!!options.open,false)
  listen(rows,'pointerleave',run)
  listen(directory,'focusout',event => {
    if (!directory.contains(event.relatedTarget)) run()
  })
  listen(film,'focus',pause)
  listen(film,'pointerenter',pause)
  listen(film,'pointerleave',run)
  listen(film,'click',() => select(preview,true))
  listen(motion,'change',run)
  listen(trigger,'click',() => toggle(directory.inert,trigger.matches(':focus-visible')))
  listen(stage,'keydown',event => {
    if (directory.inert) return
    if (event.key === 'Escape') return toggle(false,true)
    const index = entries.findIndex(entry => entry.node === event.target)
    if (!entries.length) return
    const n = entries.length
    const i = {ArrowDown:index+1,ArrowUp:index-1,Home:0,End:n-1}[event.key]
    if (typeof i !== 'number') return
    event.preventDefault()
    entries[(i+n)%n].node.focus()
  })
  return () => {
    pause()
    controller.abort()
    stage.remove()
  }
}
