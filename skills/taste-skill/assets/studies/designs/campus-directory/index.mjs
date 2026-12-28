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
  const stage = make('section', 'campus-directory', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 550))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  if (options.display) stage.style.setProperty('--display',options.display)
  const chapters = options.chapters || []
  const page = make('div','page',stage)
  const cover = image(page,options.cover)
  const blurb = make('div','blurb',page)
  const headline = make('div','headline',blurb,options.headline)
  const introduction = make('div','introduction',blurb,options.introduction)
  const directory = make('nav','directory',stage)
  const photos = make('div','photos',directory)
  const content = make('div','content',directory)
  const groups = make('div','groups',content)
  const notes = make('div','notes',content)
  const back = make('button','return',notes,'← ' + (options.back || 'Back'))
  const strip = make('div','strip',directory)
  make('span','quick',strip,(options.quick || '') + ' →')
  const head = make('div','head',stage)
  const home = make('button','home',head,options.title)
  const toggle = make('button','toggle',head)
  const label = make('span','toggle-name',toggle,options.menu)
  make('span','mark',toggle)
  let active = -1, open = false
  const rows = chapters.map((chapter,i) => {
    const group = make('button','group',groups,chapter.title)
    const photo = image(photos,chapter.src)
    const details = make('div','details',notes)
    const primary = make('button','primary',details,chapter.title + ' →')
    make('div','intro',details,chapter.intro)
    const list = make('div','list',details)
    const entries = (chapter.items || []).map((item,j) => {
      const leaf = make('button','leaf',list,item.name)
      listen(leaf,'click',() => show(i,j))
      return leaf
    })
    listen(primary,'click',() => show(i,0))
    listen(group,'click',e => {
      const next = active===i ? -1 : i
      focus(next)
      if (next>=0 && (!e.detail || compact())) primary.focus({preventScroll:true})
    })
    return {group,photo,details,primary,entries}
  })
  for (const i of options.shortcuts || []) {
    const item = chapters[i]?.items?.[0]
    if (item) listen(make('button','shortcut',strip,item.name),'click',() => show(i,0))
  }
  function compact() { return stage.clientWidth < 720 }
  function focus(index) {
    active = index
    directory.classList.toggle('picked',index>=0)
    rows.forEach(({group,photo,details},i) => {
      const current = i===index
      group.setAttribute('aria-expanded',String(current))
      photo.classList.toggle('active',current)
      details.inert = !current
    })
    groups.inert = compact() && index>=0
    notes.inert = index<0
    notes.scrollTop = 0
  }
  function flip(value,keyboard = false) {
    open = value
    stage.classList.toggle('open',value)
    directory.inert = !value
    page.inert = value
    toggle.setAttribute('aria-expanded',String(value))
    label.textContent = value ? options.close : options.menu
    if (value) {
      focus(-1)
      groups.scrollTop = 0
      if (keyboard) rows[0]?.group.focus({preventScroll:true})
    } else toggle.focus({preventScroll:true})
  }
  function show(i,j) {
    const chapter = chapters[i]
    const item = chapter?.items?.[j]
    picture(cover,chapter?.src || options.cover)
    headline.textContent = item?.name || options.headline || ''
    introduction.textContent = item?.body || options.introduction || ''
    if (open) flip(false)
    if (!motion.matches) blurb.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration})
  }
  function rewind() {
    const old = active
    focus(-1)
    rows[old]?.group.focus({preventScroll:true})
  }
  listen(back,'click',rewind)
  listen(toggle,'click',e => flip(!open,!e.detail))
  listen(home,'click',() => show(-1,0))
  listen(stage,'keydown',e => {
    if (!open) return
    if (e.key==='Escape') {
      e.preventDefault()
      if (active>=0) rewind()
      else flip(false)
    }
    const i = rows.findIndex(row => row.group===e.target)
    if (i>=0 && (e.key==='ArrowDown' || e.key==='ArrowUp')) {
      e.preventDefault()
      rows[(i+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length]?.group.focus()
    }
    if (e.key==='ArrowRight' && i>=0) {
      e.preventDefault()
      focus(i)
      rows[i].primary.focus({preventScroll:true})
    }
    if (e.key==='ArrowLeft' && notes.contains(e.target)) { e.preventDefault(); rewind() }
    if (e.key==='Tab' && !e.shiftKey && e.target===toggle) {
      e.preventDefault()
      ;(groups.inert ? back : rows[0]?.group)?.focus()
    }
  })
  const observer = new win.ResizeObserver(() => { groups.inert = compact() && active>=0 })
  observer.observe(stage)
  toggle.setAttribute('aria-expanded','false')
  directory.inert = true
  focus(-1)
  return () => { controller.abort(); observer.disconnect(); stage.remove() }
}
