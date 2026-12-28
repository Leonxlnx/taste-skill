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
  const stage = make('section', 'caption-axis', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 540))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const entries = options.frames || []
  const page = make('div','page',stage)
  const sheet = make('div','sheet',page)
  sheet.tabIndex = 0
  sheet.setAttribute('aria-label',options.title || 'Archive')
  const axis = make('nav','axis',page)
  make('span','name',axis,options.title)
  const cue = make('button','cue',axis)
  const title = make('span','',cue)
  cue.disabled = true
  const filters = make('div','filters',axis)
  const viewer = make('div','viewer',stage)
  viewer.inert = true
  const original = make('button','original',viewer)
  original.setAttribute('aria-label',options.close||'Close')
  const photo = image(original,null)
  const bar = make('div','bar',viewer)
  const caption = make('span','caption',bar)
  const previous = make('button','previous',bar,options.previous||'Prev')
  const next = make('button','next',bar,options.next||'Next')
  const exit = make('button','exit',bar,options.close||'Close')
  const tiles = []
  const choices = []
  let current = -1
  let filtered = []
  let touched = null

  function highlight(index) {
    if (index===current) return
    current = index
    const label = entries[index]?.title || ''
    title.textContent = label
    cue.disabled = !label
    cue.style.width = label ? (title.offsetWidth+10)+'px' : '0px'
    tiles.forEach((tile,i)=>tile.classList.toggle('highlight',i===index))
  }
  function filter(category) {
    highlight(-1)
    filtered = []
    tiles.forEach((tile,i)=>{
      const show = !category || entries[i].category===category
      tile.hidden = !show
      if (!show) return
      filtered.push(i)
      if (!motion.matches) {
        const picture = tile.firstElementChild
        picture.getAnimations().forEach(a=>a.cancel())
        picture.animate([{opacity:.15,transform:'translateY(12%)'},{opacity:1,transform:'none'}],
          {duration:duration*.75,delay:Math.min(filtered.length,12)*13,easing:'ease-out',fill:'backwards'})
      }
    })
    for (const choice of choices) choice.node.setAttribute('aria-pressed',String(choice.category===category))
    sheet.scrollTop = 0
  }
  function inspect(index,forward = 0) {
    const item = entries[index]
    if (!item) return
    const tile = tiles[index]
    const b = tile.firstElementChild.getBoundingClientRect()
    const frame = stage.getBoundingClientRect()
    const entering = viewer.inert
    highlight(index)
    viewer.inert = false
    page.inert = true
    stage.classList.add('reading')
    picture(photo,item.src)
    photo.alt = item.title
    caption.textContent = (index+1) + '  ' + item.title
    previous.disabled = next.disabled = filtered.length<2
    if (entering) exit.focus({preventScroll:true})
    if (!motion.matches) {
      const dx = b.x+b.width/2-frame.x-frame.width/2
      const dy = b.y+b.height/2-frame.y-frame.height/2
      const from = entering
        ? 'translate('+dx+'px,'+dy+'px) scale('+(b.width/frame.width)+')'
        : 'translateX('+(forward*11)+'%)'
      photo.getAnimations().forEach(a=>a.cancel())
      photo.animate([{transform:from,opacity:.32},{transform:'none',opacity:1}],
        {duration:duration*(entering?1:.65),easing:'cubic-bezier(.15,.83,.26,1)'})
    }
    options.onSelect?.(item,index)
  }
  function advance(by) {
    const i = filtered.indexOf(current)
    const n = filtered.length
    if (n>1) inspect(filtered[(i+by+n)%n],by)
  }
  function close() {
    stage.classList.remove('reading')
    viewer.inert = true
    page.inert = false
    tiles[current]?.focus({preventScroll:true})
  }
  entries.forEach((item,index)=>{
    const tile = make('button','tile',sheet)
    tile.setAttribute('aria-label',item.title)
    image(tile,item.src)
    make('span','ordinal',tile,index+1)
    tiles.push(tile)
    listen(tile,'pointerenter',event=>{
      if (event.pointerType!=='touch') highlight(index)
    })
    listen(tile,'focus',()=>highlight(index))
    listen(tile,'click',()=>inspect(index))
  })
  for (const category of [null,...new Set(entries.map(entry=>entry.category))]) {
    const node = make('button','filter',filters,category || options.all || 'All')
    choices.push({node,category})
    listen(node,'click',()=>filter(category))
  }
  filter(null)
  let slipped = false
  listen(original,'click',event=>{ if (!slipped || event.detail===0) close() })
  listen(exit,'click',close)
  listen(previous,'click',()=>advance(-1))
  listen(next,'click',()=>advance(1))
  listen(cue,'click',()=>inspect(current))
  listen(original,'pointerdown',event=>{
    slipped = false
    if (event.pointerType==='touch') touched = event.clientX
  })
  listen(original,'pointerup',event=>{
    if (touched===null) return
    const dx = touched-event.clientX
    touched = null
    if (Math.abs(dx)<38) return
    slipped = true
    advance(Math.sign(dx))
  })
  listen(stage,'keydown',event=>{
    if (event.key==='Escape' && !viewer.inert) return close()
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return
    const by = event.key==='ArrowRight' ? 1 : -1
    event.preventDefault()
    if (!viewer.inert) return advance(by)
    const n=filtered.length
    const index = filtered[(filtered.indexOf(current)+by+n)%n]
    tiles[index]?.focus()
  })
  return () => { controller.abort(); stage.remove() }
}
