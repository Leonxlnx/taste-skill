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
  const stage = make('section', 'index-bellows', root)
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 560))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const chapters = options.chapters || []
  const page = make('article','page',stage)
  const photographs = chapters.map(chapter => {
    const image = make('img','',page)
    picture(image,chapter.src)
    image.alt = chapter.alt || ''
    return image
  })
  const subject = make('h2','subject',page)
  make('div','caption',page,options.title)
  const panel = make('nav','panel',stage)
  panel.setAttribute('aria-label',options.title || options.menu || 'Index')
  make('div','intro',panel,options.intro)
  const rows = make('div','rows',panel)
  const switcher = make('button','switcher',stage)
  const buttons = []
  let active = 0

  function setPanel(open, returnFocus = false) {
    panel.inert = !open
    stage.classList.toggle('open',open)
    switcher.textContent = open ? options.close || 'Close' : options.menu || 'Index'
    switcher.setAttribute('aria-expanded',String(open))
    if (returnFocus) switcher.focus({preventScroll:true})
  }
  function show(index,choose) {
    if (!chapters[index]) return
    active = index
    photographs.forEach((image,i) => {
      image.classList.toggle('visible',i === index)
      image.setAttribute('aria-hidden',String(i !== index))
      buttons[i].setAttribute('aria-current',String(i === index))
    })
    subject.textContent = chapters[index].title
    if (choose) {
      setPanel(false,true)
      options.onSelect?.(chapters[index],index)
    }
  }
  chapters.forEach((chapter,i) => {
    const button = make('button','row',rows)
    buttons.push(button)
    make('span','word',button,chapter.title)
    const arrow = make('span','arrow',button,'→')
    arrow.setAttribute('aria-hidden','true')
    if (win.CSS.supports('color',chapter.tint || ''))
      button.style.setProperty('--tone',chapter.tint)
    listen(button,'click',() => show(i,true))
  })
  listen(switcher,'click',() => {
    const opening = panel.inert
    setPanel(opening)
    if (opening && switcher.matches(':focus-visible')) buttons[active]?.focus({preventScroll:true})
  })
  listen(stage,'keydown',event => {
    if (panel.inert) return
    if (event.key === 'Escape') return setPanel(false,true)
    const i = buttons.indexOf(event.target)
    const next = {ArrowDown:i+1,ArrowUp:i < 0 ? buttons.length-1 : i-1,Home:0,End:buttons.length-1}[event.key]
    if (typeof next !== 'number' || !buttons.length) return
    event.preventDefault()
    buttons[(next+buttons.length)%buttons.length].focus({preventScroll:true})
  })
  listen(page,'click',() => { if (!panel.inert) setPanel(false,true) })
  show(0,false)
  setPanel(!!options.open)

  // Fit the capitals to their own row, including long edited chapter names.
  let alive = true
  function fit() {
    const width = panel.clientWidth * .78
    const cap = Math.min(panel.clientWidth * .154,panel.clientHeight * .177)
    for (const word of rows.querySelectorAll('.word')) {
      word.style.fontSize = cap+'px'
      const ratio = Math.min(1,width/Math.max(1,word.scrollWidth))
      word.style.fontSize = Math.floor(cap*ratio)+'px'
    }
  }
  const observer = new win.ResizeObserver(fit)
  observer.observe(panel)
  doc.fonts.ready.then(() => { if (alive) fit() })
  return () => {
    alive = false
    controller.abort()
    observer.disconnect()
    stage.remove()
  }
}
