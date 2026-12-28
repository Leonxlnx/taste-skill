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
  const stage = make('section', 'broadside-menu', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 510))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  if (options.display) stage.style.setProperty('--display',options.display)

  const entries = options.entries || []
  const groups = [...new Set(entries.map(entry => entry.group))]
  const bar = make('header','head',stage)
  const toggle = make('button','toggle',bar)
  make('span','mark',toggle)
  make('span','toggle-name',toggle,options.menu)
  const prev = make('button','previous',bar,'← ' + options.previous)
  const next = make('button','next',bar,options.next + ' →')
  const find = make('button','find',bar)
  find.setAttribute('aria-label',options.search || 'Search')
  const page = make('article','page',stage)
  const cover = image(page,'')
  const marks = make('div','marks',page)
  marks.setAttribute('aria-hidden','true')
  for (const word of options.fragments || []) make('span','fragment',marks,word)
  const copy = make('div','copy',page)
  const category = make('div','category',copy)
  const title = make('div','name',copy)
  const caption = make('div','caption',copy)
  const panel = make('div','panel',stage)
  const channels = make('nav','channels',panel)
  const links = make('div','links',panel)
  const search = make('div','search',stage)
  const query = make('input','query',search)
  query.type = 'search'
  query.placeholder = options.search || ''
  query.setAttribute('aria-label',options.search || 'Search')
  const results = make('div','results',search)
  const empty = make('div','empty',search,options.empty)
  empty.setAttribute('role','status')
  let mode = '', current = 0, filter = ''
  const topics = groups.map(group => {
    const button = make('button','channel',channels,group)
    listen(button,'click',() => narrow(filter===group ? '' : group))
    listen(button,'pointerenter',e => { if (e.pointerType==='mouse') focusGroup(group) })
    listen(button,'focus',() => focusGroup(group))
    return button
  })
  const jumps = entries.map((item,i) => {
    const button = make('button','jump',links,item.title)
    listen(button,'pointerenter',e => { if (e.pointerType==='mouse') preview(i) })
    listen(button,'focus',() => preview(i))
    listen(button,'click',() => pick(i))
    return button
  })
  const matches = entries.map((item,i) => {
    const button = make('button','result',results)
    image(button,item.src)
    make('span','match',button,item.title)
    listen(button,'click',() => pick(i))
    return button
  })
  function focusGroup(group) {
    const i = entries.findIndex(entry => entry.group===group)
    if (i>=0) preview(i)
    jumps.forEach((jump,j) => jump.classList.toggle('related',entries[j].group===group))
  }
  function narrow(group) {
    filter = group
    topics.forEach((topic,i) => topic.setAttribute('aria-pressed',String(groups[i]===group)))
    jumps.forEach((jump,i) => { jump.hidden = !!group && entries[i].group!==group })
    links.scrollLeft = 0
    if (group) focusGroup(group)
    else jumps.forEach(jump => jump.classList.remove('related'))
    if (!motion.matches) links.animate([{opacity:.42},{opacity:1}],{duration:duration*.65})
  }
  function preview(i) {
    const item = entries[i]
    if (!item) return
    picture(cover,item.src)
    cover.alt = title.textContent = item.title
    category.textContent = item.group
    caption.textContent = item.caption
    if (!motion.matches) {
      cover.getAnimations().forEach(anim=>anim.cancel())
      cover.animate([{opacity:.64},{opacity:1}],{duration:duration*.85})
    }
  }
  function pick(i) {
    current = i
    jumps.forEach((jump,j) => jump.setAttribute('aria-current',String(i===j)))
    if (mode) expand('')
    else preview(i)
  }
  function searchFor() {
    const q = query.value.toLowerCase().trim()
    entries.forEach((item,i) => { matches[i].hidden = ![item.title,item.caption,item.group].join(' ').toLowerCase().includes(q) })
    empty.hidden = matches.some(button => !button.hidden)
  }
  function expand(type,keyboard = false) {
    const old = mode
    mode = type
    stage.classList.toggle('open',mode==='menu')
    stage.classList.toggle('finding',mode==='search')
    toggle.setAttribute('aria-expanded',String(mode==='menu'))
    find.setAttribute('aria-expanded',String(mode==='search'))
    panel.inert = mode!=='menu'
    search.inert = mode!=='search'
    if (mode==='search') {
      query.value = ''
      searchFor()
      query.focus({preventScroll:true})
    } else if (mode==='menu') {
      narrow('')
      if (keyboard) topics[0]?.focus({preventScroll:true})
    } else {
      preview(current)
      if (old) (old==='menu'?toggle:find).focus({preventScroll:true})
    }
  }
  listen(query,'input',searchFor)
  listen(toggle,'click',e=>expand(mode==='menu'?'':'menu',!e.detail))
  listen(find,'click',()=>expand(mode==='search'?'':'search'))
  listen(page,'pointerdown',()=>{ if (mode) expand('') })
  listen(next,'click',()=>pick((current+1)%entries.length))
  listen(prev,'click',()=>pick((current+entries.length-1)%entries.length))
  listen(stage,'keydown',e => {
    if (e.key==='Escape' && mode) { e.preventDefault(); expand('') }
    if (e.target===query && e.key==='Enter') { e.preventDefault(); matches.find(match=>!match.hidden)?.click() }
    if (e.target===query && e.key==='ArrowDown') { e.preventDefault(); matches.find(match=>!match.hidden)?.focus() }
    if (!mode && ['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault()
      ;(e.key==='ArrowRight' ? next : prev).click()
    }
  })
  panel.inert = search.inert = true
  toggle.setAttribute('aria-expanded','false')
  find.setAttribute('aria-expanded','false')
  pick(0)
  return () => { controller.abort(); stage.remove() }
}
