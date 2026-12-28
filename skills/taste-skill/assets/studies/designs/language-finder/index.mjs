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
  const stage = make('section', 'language-finder', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 560))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'muted', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const locales = options.locales || []
  const terms = options.terms || []
  let locale = locales.find(l => l.id===options.language) || locales[0] || {}
  let selected = 0, preview = 0, open = false
  const page = make('article','page',stage)
  const art = image(page,'')
  const title = make('div','title',page)
  const word = make('div','word',title)
  const others = make('div','others',title)
  const next = make('button','next',page)
  const sheet = make('nav','sheet',stage)
  const index = make('div','index',sheet)
  const termsList = terms.map((term,i) => {
    const button = make('button','term',index)
    listen(button,'pointerenter',e => { if (e.pointerType === 'mouse') highlight(i) })
    listen(button,'focus',() => highlight(i))
    listen(button,'click',() => select(i))
    return button
  })
  const form = make('div','form',sheet)
  const query = make('input','query',form)
  query.type = 'search'
  const submit = make('button','submit',form,'→')
  const foot = make('div','foot',sheet)
  const tile = make('button','tile',foot)
  const photo = image(tile,'')
  const languages = make('div','languages',foot)
  const switches = locales.map(lang => {
    const button = make('button','locale',languages,lang.id.toUpperCase())
    button.lang = lang.id
    listen(button,'click',() => {
      locale = lang
      query.value = ''
      language()
    })
    return button
  })
  const signature = make('div','signature',foot)
  const bar = make('div','head',stage)
  const mast = make('button','mast',bar)
  const toggle = make('button','toggle',bar)
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()
  const label = (i,lang = locale) => terms[i]?.[lang.id] || terms[i]?.[locales[0]?.id] || ''
  function highlight(i) {
    termsList.forEach((button,j) => button.classList.toggle('on',i===j))
    preview = i
    tile.disabled = submit.disabled = i<0
    tile.setAttribute('aria-label', label(i) || locale.empty || 'No results')
    if (!terms[i]) return
    picture(photo,terms[i].src)
    if (!motion.matches) photo.animate([{opacity:.42},{opacity:1}],{duration:duration*.55})
  }
  function filter() {
    const q = normalize(query.value)
    termsList.forEach((button,i) => {
      button.disabled = !normalize(label(i)).includes(q)
    })
    const match = termsList.findIndex(button => !button.disabled)
    highlight(q || !terms[selected] ? match : selected)
    signature.textContent = match < 0 ? locale.empty || '' : locale.name || ''
  }
  function update() {
    stage.lang = locale.id || ''
    word.textContent = label(selected)
    others.replaceChildren()
    locales.forEach(lang => {
      if (lang.id === locale.id) return
      const button = make('button','translation',others)
      make('span','code',button,lang.id.toUpperCase())
      make('span','meaning',button,label(selected,lang))
      button.lang = lang.id
      button.dataset.lang = lang.id
      button.setAttribute('aria-label',lang.id.toUpperCase()+' '+label(selected,lang))
    })
    if (terms[selected]) picture(art,terms[selected].src)
    art.alt = label(selected)
    next.textContent = (locale.next || '') + ' →'
    mast.textContent = locale.name || options.title || ''
    toggle.setAttribute('aria-label', (open ? locale.close : locale.open) || 'Menu')
  }
  function language() {
    termsList.forEach((button,i) => { button.textContent = label(i) })
    switches.forEach((button,i) => button.setAttribute('aria-pressed',String(locale.id===locales[i].id)))
    query.placeholder = locale.search || ''
    query.setAttribute('aria-label',locale.search || 'Find')
    submit.setAttribute('aria-label',locale.search || 'Find')
    update()
    filter()
  }
  function show(value) {
    open = value
    stage.classList.toggle('open',value)
    page.inert = value
    sheet.inert = !value
    toggle.setAttribute('aria-expanded',String(value))
    toggle.setAttribute('aria-label',(value ? locale.close : locale.open) || 'Menu')
    if (value) {
      query.value = ''
      filter()
      sheet.scrollTop = 0
    } else toggle.focus({preventScroll:true})
  }
  function select(index) {
    if (!terms[index]) return
    selected = index
    update()
    if (open) show(false)
    if (!motion.matches) art.animate([{opacity:.35},{opacity:1}],{duration})
  }
  listen(others,'click',e => {
    const chosen = locales.find(lang => lang.id===e.target.dataset.lang)
    if (chosen) { locale = chosen; language(); toggle.focus() }
  })
  listen(query,'input',filter)
  listen(toggle,'click',e => { show(!open); if (!e.detail && open) termsList[selected]?.focus() })
  listen(mast,'click',() => select(0))
  listen(next,'click',() => select((selected+1)%terms.length))
  listen(submit,'click',() => select(preview))
  listen(tile,'click',() => select(preview))
  listen(stage,'keydown',e => {
    if (!open) return
    if (e.key==='Escape') {
      e.preventDefault()
      if (query.value) { query.value = ''; filter(); query.focus() }
      else show(false)
    }
    if (e.key==='Enter' && e.target===query) { e.preventDefault(); select(preview) }
    if ((e.key==='ArrowDown' || e.key==='ArrowUp') && (e.target===query || termsList.includes(e.target))) {
      e.preventDefault()
      const valid = termsList.filter(button => !button.disabled)
      const i = valid.indexOf(e.target)
      const j = (i+(e.key==='ArrowDown'?1:-1)+valid.length)%valid.length
      valid[j]?.focus()
    }
    if (e.key==='Tab' && !e.shiftKey && e.target===toggle) {
      e.preventDefault()
      ;(termsList.find(button => !button.disabled) || query).focus()
    }
  })
  toggle.setAttribute('aria-expanded','false')
  sheet.inert = true
  language()
  return () => { controller.abort(); stage.remove() }
}
