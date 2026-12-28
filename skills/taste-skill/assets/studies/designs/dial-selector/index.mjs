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
  const stage = make('section', 'dial-selector', root)
  stage.setAttribute('aria-label',options.title || 'Navigation')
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 680))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const parts = options.views || []
  const page = make('article','page',stage)
  const cover = image(page,'')
  const description = make('div','description',page)
  const heading = make('div','heading',description)
  const note = make('p','note',description)
  const next = make('button','next',page,options.next)
  const menu = make('nav','chooser',stage)
  const exhibition = make('div','exhibit',menu)
  const frames = parts.map(view => image(exhibition,view.preview || view.src))
  const list = make('div','list',menu)
  const head = make('header','head',stage)
  const home = make('button','home',head,options.title)
  const toggle = make('button','toggle',head)
  make('span','line',toggle)
  let current = 0, active = 0, open = false
  const entries = parts.map((part,i) => {
    const button = make('button','entry',list,part.name)
    listen(button,'pointerenter',e => { if (e.pointerType === 'mouse') preview(i,true) })
    listen(button,'focus',() => preview(i,true))
    listen(button,'click',() => choose(i))
    return button
  })
  const number = make('span','number',list)
  number.setAttribute('aria-hidden','true')
  const observer = new win.ResizeObserver(() => preview(active,false))
  observer.observe(list)
  function preview(i,animate) {
    if (!entries[i]) return
    const old = number.offsetTop
    frames.forEach((frame,j) => frame.classList.toggle('show',j===i))
    entries.forEach((entry,j) => entry.classList.toggle('selected',j===i))
    const offset = entries[i].offsetTop + entries[i].clientHeight * .24
    number.textContent = String(i+1).padStart(2,'0')
    number.style.top = offset + 'px'
    if (animate && !motion.matches && i!==active) {
      number.getAnimations().forEach(a=>a.cancel())
      number.animate([{transform:'translateY('+(old-offset)+'px)',opacity:.1},{transform:'translateY(0)',opacity:1}],{
        duration:duration*.65,easing:'cubic-bezier(.15,.83,.28,1)'
      })
    }
    active = i
  }
  function change(value, keyboard = false) {
    open = value
    stage.classList.toggle('open',open)
    toggle.setAttribute('aria-label',(open ? options.close : options.open) || 'Menu')
    toggle.setAttribute('aria-expanded',String(open))
    page.inert = open
    home.disabled = open
    menu.inert = !open
    if (open) {
      preview(current,false)
      if (keyboard) entries[current]?.focus({preventScroll:true})
    } else toggle.focus({preventScroll:true})
  }
  function choose(i) {
    const part = parts[i]
    if (!part) return
    current = i
    picture(cover,part.src)
    cover.alt = part.name
    heading.textContent = part.name
    note.textContent = part.description
    entries.forEach((entry,j) => entry.setAttribute('aria-current',String(i===j)))
    if (open) change(false)
    if (!motion.matches) description.animate(
      [{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'translateY(0)'}],
      {duration,easing:'cubic-bezier(.21,.76,.32,1)'}
    )
  }
  listen(home, 'click', () => choose(0))
  listen(next, 'click', () => choose((current+1) % parts.length))
  listen(toggle, 'click', e => change(!open,!e.detail))
  listen(stage, 'keydown', e => {
    if (!open) return
    if (e.key==='Escape') { e.preventDefault(); change(false); return }
    const index = entries.indexOf(e.target)
    if (e.key==='Tab' && e.target===toggle && !e.shiftKey) { e.preventDefault(); entries[0]?.focus() }
    if (e.key==='Tab' && index===0 && e.shiftKey) { e.preventDefault(); toggle.focus() }
    if (e.key==='ArrowDown' || e.key==='ArrowUp') {
      e.preventDefault()
      entries[(active+(e.key==='ArrowDown'?1:-1)+entries.length) % entries.length]?.focus()
    }
  })
  menu.inert = true
  toggle.setAttribute('aria-label',options.open || 'Menu')
  toggle.setAttribute('aria-expanded','false')
  choose(0)
  preview(0,false)
  return () => { controller.abort(); observer.disconnect(); stage.remove() }
}
