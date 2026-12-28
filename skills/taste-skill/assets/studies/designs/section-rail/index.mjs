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
  const stage = make('section', 'section-rail', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 620))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent', 'paper', 'highlight']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const entries = options.entries || []
  const bar = make('header','mast',stage)
  const word = make('button','word',bar,options.title)
  const nav = make('nav','topics',bar)
  const lens = make('button','glass',bar)
  lens.setAttribute('aria-label',options.search || 'Search')
  const box = make('div','box',stage)
  const side = make('aside','side',box)
  const label = make('label','label',side)
  make('span','prompt',label,options.indexLabel)
  const query = make('input','query',label)
  query.type = 'search'
  query.placeholder = options.search || ''
  const results = make('div','results',side)
  const empty = make('div','empty',side,options.empty)
  empty.setAttribute('role','status')
  const rail = make('button','spine',box)
  const spine = make('span','vertical',rail)
  make('span','glass',rail)
  const paper = make('div','paper',box)
  const front = make('button','cover',paper)
  image(front, options.cover)
  make('span','intro',front,options.intro)
  const article = make('article','article',paper)
  const path = make('div','path',article)
  const crumb = make('button','crumb',path,options.home)
  const subject = make('span','subject',path)
  const lead = make('div','lead',article)
  const columns = make('div','columns',article)
  const body = make('div','body',columns)
  const illustration = image(columns,'')
  let selected = -1
  const topics = entries.map((item,i) => {
    const button = make('button','topic',nav,item.title)
    listen(button,'click',() => set(i))
    return button
  })
  const items = entries.map((item,i) => {
    const button = make('button','item',results,item.title)
    listen(button,'click',() => set(i))
    return button
  })
  function filter() {
    const q = query.value.toLowerCase().trim().split(/\s+/)
    items.forEach((item,i) => {
      const row = entries[i]
      const haystack = [row.title,row.lead,row.body].join(' ').toLowerCase()
      item.hidden = !q.every(word => haystack.includes(word))
    })
    empty.hidden = items.some(item => !item.hidden)
  }
  function expand(value, focus = false) {
    const open = selected === -1 || value
    stage.classList.toggle('expanded',open)
    side.inert = !open
    rail.inert = open
    lens.setAttribute('aria-expanded',String(open))
    rail.setAttribute('aria-expanded',String(open))
    if (open && focus) query.focus({preventScroll:true})
    if (!open && (side.contains(doc.activeElement) || doc.activeElement===lens)) rail.focus({preventScroll:true})
  }
  function set(i) {
    const entry = entries[i]
    selected = entry ? i : -1
    front.hidden = !!entry
    article.hidden = !entry
    if (entry) {
      spine.textContent = subject.textContent = entry.title
      rail.setAttribute('aria-label',entry.title + ' — ' + options.search)
      lead.textContent = entry.lead
      body.textContent = entry.body
      picture(illustration,entry.src)
      illustration.alt = entry.title
      topics[i].focus({preventScroll:true})
    } else if (article.contains(doc.activeElement)) word.focus({preventScroll:true})
    items.forEach((item,j) => {
      topics[j].setAttribute('aria-current',String(i===j))
      item.setAttribute('aria-current',String(i===j))
    })
    query.value = ''
    filter()
    expand(!entry)
    paper.scrollTop = 0
    if (!motion.matches) (entry ? article : front).animate(
      [{opacity:.35,transform:'translateY(13px)'},{opacity:1,transform:'translateY(0)'}],
      {duration,easing:'cubic-bezier(.27,.9,.28,1)'}
    )
  }
  listen(front,'click',() => set(0))
  listen(query,'input',filter)
  listen(lens,'click',() => expand(side.inert || selected<0,true))
  listen(rail,'click',() => expand(true,true))
  listen(word,'click',() => set(-1))
  listen(crumb,'click',() => set(-1))
  listen(stage,'keydown', e => {
    if (e.key==='Escape' && !side.inert) {
      e.preventDefault()
      if (query.value) { query.value = ''; filter(); query.focus() }
      else if (selected !== -1) expand(false)
      else word.focus()
    }
    if (!side.contains(e.target)) return
    const visible = items.filter(item => !item.hidden)
    if (e.key==='Enter' && e.target===query) { e.preventDefault(); visible[0]?.click() }
    if (e.key==='ArrowDown' || e.key==='ArrowUp') {
      e.preventDefault()
      const index = visible.indexOf(e.target)
      const next = index + (e.key==='ArrowDown' ? 1 : -1)
      ;(visible[next] || query).focus()
    }
  })
  set(-1)
  return () => { controller.abort(); stage.remove() }
}
