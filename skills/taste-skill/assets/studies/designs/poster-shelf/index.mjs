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
  const stage = make('section', 'poster-shelf', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 640))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const books = options.books || []
  const page = make('div','catalogue',stage)
  const controls = make('div','switch',page)
  const covers = make('button','covers',controls,options.covers||'Covers')
  const spines = make('button','spines',controls,options.spines||'Spines')
  const scroller = make('div','scroller',page)
  scroller.tabIndex = 0
  const head = make('div','head',scroller)
  make('p','title',head,options.title)
  make('h2','',head,options.heading)
  const shelf = make('div','shelf',scroller)
  const reader = make('div','reader',stage)
  reader.inert = true
  const art = image(reader,null)
  const copy = make('div','copy',reader)
  const name = make('h3','name',copy)
  const caption = make('p','artist',copy)
  const close = make('button','close',copy,'← '+(options.close||'Back'))
  let active = -1
  const buttons = books.map((book,i)=>{
    const el = make('button','book',shelf)
    el.setAttribute('aria-label',book.title)
    const ratio = Math.min(1.25,Math.max(.5,Number(book.ratio)||.72))
    el.style.setProperty('--ratio',ratio)
    el.style.setProperty('--length',Math.min(91,59/ratio)+'%')
    if (win.CSS.supports('color',book.tint||'')) el.style.setProperty('--tint',book.tint)
    make('span','spine',el,book.title)
    image(el,book.src)
    listen(el,'click',()=>open(i))
    return el
  })
  function arrange(list,animate = true) {
    if (page.classList.contains('stack')===list && animate) return
    const before = buttons.map(el=>el.getBoundingClientRect())
    const b = scroller.getBoundingClientRect()
    const anchor = before.findIndex(r=>r.bottom>b.top+b.height*.4)
    buttons.forEach(el=>el.getAnimations().forEach(a=>a.cancel()))
    page.classList.toggle('stack',list)
    covers.setAttribute('aria-pressed',String(!list))
    spines.setAttribute('aria-pressed',String(list))
    if (scroller.scrollTop>head.offsetHeight && anchor!==-1) {
      scroller.scrollTop += buttons[anchor].getBoundingClientRect().top-before[anchor].top
    }
    if (motion.matches || !animate) return
    const after = buttons.map(el=>el.getBoundingClientRect())
    buttons.forEach((el,i)=>{
      const a = before[i], z = after[i]
      if (!z.width || !z.height) return
      const start = 'translate('+(a.left-z.left)+'px,'+(a.top-z.top)+'px) scale('+(a.width/z.width)+','+(a.height/z.height)+')'
      el.animate([{transform:start},{transform:'none'}],{
        duration,delay:Math.min(i,8)*24,easing:'cubic-bezier(.57,.03,.16,1)',fill:'backwards'
      })
    })
  }
  function open(i) {
    const item = books[i]
    if (!item) return
    active = i
    picture(art,item.src)
    art.alt = name.textContent = item.title
    caption.textContent = item.credit || ''
    reader.inert = false
    page.inert = true
    stage.classList.add('reading')
    close.focus({preventScroll:true})
    if (!motion.matches) {
      art.getAnimations().forEach(a=>a.cancel())
      art.animate([{opacity:0,transform:'translateY(12%) rotate(-3deg)'},{opacity:1,transform:'none'}],
        {duration,easing:'cubic-bezier(.18,.8,.27,1)'})
    }
    options.onSelect?.(item,i)
  }
  function dismiss() {
    reader.inert = true
    page.inert = false
    stage.classList.remove('reading')
    buttons[active]?.focus({preventScroll:true})
    if (!buttons[active]) return
    const a=buttons[active].getBoundingClientRect()
    const b=scroller.getBoundingClientRect()
    if (a.top<b.top+64 || a.bottom>b.bottom) scroller.scrollTop += a.top-b.top-85
  }
  listen(covers,'click',()=>arrange(false))
  listen(spines,'click',()=>arrange(true))
  listen(close,'click',dismiss)
  listen(reader,'keydown',e=>{
    if (e.key==='Escape') dismiss()
    if (['ArrowLeft','ArrowRight'].includes(e.key)) open((active+books.length+(e.key==='ArrowRight'?1:-1))%books.length)
  })
  arrange(false,false)
  return ()=>{ controller.abort(); stage.remove() }
}
