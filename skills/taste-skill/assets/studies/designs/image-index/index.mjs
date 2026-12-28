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
  const stage = make('section', 'image-index', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 460))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const entries = options.entries || []
  const groups = [...new Set(entries.map(item => item.material))]
  const head = make('header','head',stage)
  const home = make('button','home',head,options.title)
  const categories = make('button','categories',head,options.byMaterial)
  const gallery = make('button','gallery',head,options.byObject)
  const page = make('div','page',stage)
  const figure = make('div','figure',page)
  const feature = image(figure, '')
  const label = make('div','label',figure)
  const kicker = make('div','kicker',label)
  const name = make('div','name',label)
  const related = make('div','related',page)
  const pair = Array.from({length:2}, () => {
    const button = make('button','teaser',related)
    const pic = image(button, '')
    const title = make('span','link',button)
    return { button, pic, title }
  })
  const veil = make('div','veil',stage)
  const shelf = make('nav','shelf',stage)
  const rail = make('div','rail',shelf)
  const track = make('input','track',shelf)
  track.type = 'range'
  track.min = '0'
  track.setAttribute('aria-label', options.byObject || 'Browse')
  const index = make('div','index',shelf)
  const filters = make('div','filters',index)
  const list = make('div','list',index)
  const listTitle = make('div','list-title',list)
  const links = make('div','links',list)
  const featured = make('button','featured',list)
  const featuredImg = image(featured, '')
  const featuredTitle = make('span','link',featured)
  let mode = '', current = 0, filter = '', choice = 0
  let pointer = null, dragged = false

  const cards = entries.map((item, i) => {
    const button = make('button','card',rail)
    const crop = make('div','crop',button)
    image(crop, item.src)
    make('span','link',button,item.title)
    listen(button, 'click', event => {
      if (!(dragged && event.detail)) select(i)
      dragged = false
    })
    return button
  })
  const rows = entries.map((item,i) => {
    const button = make('button','row',links,item.title)
    listen(button, 'click', () => select(i))
    listen(button, 'pointerenter', e => { if (e.pointerType === 'mouse') recommend(i) })
    listen(button, 'focus', () => recommend(i))
    return button
  })
  const chips = groups.map(group => {
    const chip = make('button','filter',filters,group)
    listen(chip,'click',() => show(group))
    return chip
  })
  function recommend(i) {
    choice = i
    picture(featuredImg,entries[i]?.src)
    featuredTitle.textContent = entries[i]?.title || ''
  }
  function show(group) {
    filter = group
    chips.forEach((chip,i) => chip.setAttribute('aria-pressed',String(groups[i] === group)))
    rows.forEach((row,i) => { row.hidden = entries[i].material !== group })
    listTitle.textContent = group || ''
    recommend(Math.max(0,entries.findIndex(entry => entry.material === group)))
    if (!motion.matches) list.animate([{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:duration * .58})
  }
  function select(i, restore = true) {
    const item = entries[i]
    if (!item) return
    current = i
    picture(feature,item.src)
    feature.alt = item.title
    kicker.textContent = item.material
    name.textContent = item.title
    pair.forEach(({button,pic,title},n) => {
      const next = entries[(current + n + 1) % entries.length]
      button.hidden = entries.length < n + 2
      picture(pic,next.src)
      title.textContent = next.title
    })
    cards.forEach((card,j) => card.setAttribute('aria-current',String(i===j)))
    if (restore) {
      open('')
      if (!motion.matches) feature.animate([{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:duration * 1.8,easing:'ease-out'})
    }
  }
  function measure() {
    const max = rail.scrollWidth - rail.clientWidth
    track.max = String(max)
    track.value = String(rail.scrollLeft)
    track.disabled = max <= 0
    track.style.setProperty('--extent', Math.min(100, rail.clientWidth / (rail.scrollWidth || 1) * 100) + '%')
  }
  function open(next) {
    const old = mode
    mode = next
    stage.classList.toggle('open', !!next)
    categories.setAttribute('aria-expanded',String(next==='index'))
    gallery.setAttribute('aria-expanded',String(next==='rail'))
    page.inert = !!next
    shelf.inert = !next
    if (next) {
      rail.hidden = track.hidden = next !== 'rail'
      index.hidden = next !== 'index'
      if (next === 'index') show(filter || groups[0])
      else {
        measure()
        if (!motion.matches) cards.forEach((card,i) => card.animate(
          [{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],
          {duration:duration*.75,easing:'ease-out',delay:Math.min(i,8)*duration*.038,fill:'backwards'}
        ))
      }
    } else if (old) (old === 'index' ? categories : gallery).focus({preventScroll:true})
  }
  pair.forEach(({button},n) => listen(button, 'click', () => select((current + n + 1) % entries.length)))
  listen(home, 'click', () => select(0))
  listen(featured, 'click', () => select(choice))
  listen(categories, 'click', () => open(mode==='index'?'':'index'))
  listen(gallery, 'click', () => open(mode==='rail'?'':'rail'))
  listen(veil, 'click', () => open(''))
  listen(track, 'input', () => { rail.scrollLeft = track.valueAsNumber })
  listen(rail, 'scroll', measure, {passive:true})
  listen(rail,'pointerdown', e => {
    dragged = false
    if (e.pointerType === 'mouse' && e.button === 0) pointer = {x:e.clientX, start:rail.scrollLeft, id:e.pointerId}
  })
  listen(rail,'pointermove', e => {
    if (!pointer || e.pointerId!==pointer.id) return
    const dx = e.clientX - pointer.x
    if (Math.abs(dx) > 5 && !dragged) {
      dragged = true
      rail.setPointerCapture(e.pointerId)
    }
    if (dragged) rail.scrollLeft = pointer.start - dx
  })
  for (const event of ['pointerup','pointercancel','lostpointercapture','pointerleave'])
    listen(rail, event, () => { pointer = null })
  listen(stage,'keydown', e => {
    if (e.key==='Escape' && mode) { e.preventDefault(); open('') }
    const items = cards.includes(e.target) ? cards : chips.includes(e.target) ? chips : []
    if (items.length && ['ArrowRight','ArrowLeft'].includes(e.key)) {
      e.preventDefault()
      const i = (items.indexOf(e.target) + (e.key==='ArrowRight' ? 1 : -1) + items.length) % items.length
      items[i].focus()
    }
  })
  const observer = new win.ResizeObserver(measure)
  observer.observe(rail)
  select(0,false)
  open('')
  return () => { controller.abort(); observer.disconnect(); stage.remove() }
}
