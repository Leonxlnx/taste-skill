export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const limit = (n, low, high) => Math.min(high, Math.max(low, n))
  const number = (n, fallback, low, high) => limit(Number.isFinite(n) ? n : fallback, low, high)
  const create = (tag, cls, parent, text) => {
    const el = doc.createElement(tag)
    el.className = cls
    if (text != null) el.textContent = text
    parent.append(el)
    return el
  }
  function source(value) {
    if (typeof value !== 'string' || !value.trim()) return ''
    if (/^data:image\/(?:jpeg|png|webp|avif);base64,/i.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
    } catch {}
    return ''
  }
  const cleanups = []
  const listen = (target, type, fn, config) => {
    target.addEventListener(type, fn, config)
    cleanups.push(() => target.removeEventListener(type, fn, config))
  }
  let alive = true
  const host = create('div', 'portfolio-wash', root)
  function dispose() {
    if (!alive) return
    alive = false
    for (const fn of cleanups.splice(0)) fn()
    host.remove()
  }
  host.setAttribute('aria-hidden','true')
  host.style.backgroundColor = options.background || '#090a10'
  host.style.fontFamily = options.captionFont || 'sans-serif'
  const field = create('div','pm-field',host)
  const wash = create('div','pm-wash',host)
  const top = number(options.topOpacity,.53,0,1)
  const bottom = number(options.bottomOpacity,.97,0,1)
  const start = number(options.fadeStart,0,0,.98)
  const end = number(options.fadeEnd,1,start+.01,1)
  // Use one gradient across the stage. Offset rows must share the same light level.
  wash.style.setProperty('--pm-floor',options.background || '#090a10')
  wash.style.setProperty('--pm-tint',options.tint || '#111a44')
  wash.style.setProperty('--pm-top',top*100+'%')
  wash.style.setProperty('--pm-bottom',bottom*100+'%')
  wash.style.setProperty('--pm-start',start*100+'%')
  wash.style.setProperty('--pm-end',end*100+'%')
  const rows = []
  const projects = (Array.isArray(options.projects) ? options.projects : [])
    .map(item => ({...item,src:source(item?.image)})).filter(item=>item.src)
  if (!projects.length) return dispose
  const offsets = Array.isArray(options.offsets) && options.offsets.length ? options.offsets : [-.24,.19,.23]
  const move = number(options.parallax,.12,0,.5)
  const gap = number(options.gap,.052,0,.25)
  const ratio = number(options.ratio,1.48,.67,2.7)
  const radius = number(options.radius,.024,0,.2)
  const mod = (v,m) => (v%m+m)%m
  let width = 0, height = 0, pitch = 0
  function board(parent,item) {
    const treatment = options.showType !== false && ['bleed','inset','split','horizon'].includes(item.layout) ? item.layout : 'image'
    const tile = create('div','pm-project pm-'+treatment,parent)
    tile.style.backgroundColor = item.paper
    tile.style.color = item.ink
    const photo = create('img','pm-photo',tile)
    photo.alt = ''
    photo.draggable = false
    photo.src = item.src
    if (treatment === 'image') return
    const head = create('div','pm-head',tile)
    create('span','pm-category',head,item.category)
    create('span','pm-detail',head,item.detail)
    const title = create('div','pm-title',tile,item.title)
    title.style.fontFamily = item.font || 'inherit'
    title.style.fontWeight = number(item.weight,500,100,900)
    title.style.fontSize = number(item.fontSize,11,3,32)+'cqw'
  }
  function layout() {
    const w = host.clientWidth, h = host.clientHeight
    if (!alive || !w || !h || (width === w && height === h)) return
    width = w
    height = h
    const compact = limit(Math.max((850-w)/510,(1.25-w/h)/.79),0,1)
    const wide = number(options.columns,3.38,1,9)
    const narrow = number(options.phoneColumns,1.75,.85,5)
    // Keep at least part of the second row in short landscape slots.
    pitch = Math.min(w/(wide+(narrow-wide)*compact),h*ratio*.69*(1+gap))
    const tileW = pitch/(1+gap)
    const tileH = tileW/ratio
    const stride = tileH+tileW*gap
    const heightCount = Math.min(20,Math.ceil(h/stride)+1)
    const batch = doc.createDocumentFragment()
    field.style.setProperty('--pm-w',tileW+'px')
    field.style.setProperty('--pm-h',tileH+'px')
    field.style.setProperty('--pm-radius',radius*tileW+'px')
    field.style.setProperty('--pm-gap',tileW*gap+'px')
    rows.length = 0
    let index = 0
    for (let r=0;r<heightCount;r++) {
      const row = create('div','pm-row',batch)
      const phase = number(offsets[r%offsets.length],0,-2,2)
      const first = Math.floor(-phase-move)
      const last = Math.ceil(w/pitch-phase+move)
      row.style.left = (phase+first)*pitch+'px'
      row.style.top = r*stride+'px'
      rows.push(row)
      // Account for cropped and offstage neighbors without counting them twice.
      const firstVisible = Math.floor(-phase)
      for (let k=first;k<last;k++) board(row,projects[mod(index+k-firstVisible,projects.length)])
      index += Math.ceil(w/pitch-phase)-firstVisible
    }
    field.replaceChildren(batch)
  }
  function shift(value) {
    const delta = reduce.matches ? 0 : pitch*move*value
    for (let i=0;i<rows.length;i++) {
      rows[i].style.transform = 'translate3d('+(delta*(i%2 ? -.82 : 1))+'px,0,0)'
    }
  }
  if (move) {
    listen(root,'pointermove',e=>{
      if (reduce.matches || !e.isPrimary) return
      const box = host.getBoundingClientRect()
      if (box.width) shift(limit((e.clientX-box.left)*2/box.width-1,-1,1))
    },{passive:true})
    for (const type of ['pointerleave','pointercancel','pointerup']) listen(root,type,()=>shift(0),{passive:true})
    listen(reduce,'change',()=>shift(0))
  }
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  cleanups.push(()=>observer.disconnect())
  layout()
  return dispose
}
