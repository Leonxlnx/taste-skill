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
  const host = create('div', 'gesture-prints', root)
  function dispose() {
    if (!alive) return
    alive = false
    for (const fn of cleanups.splice(0)) fn()
    host.remove()
  }
  host.setAttribute('role','group')
  host.setAttribute('aria-label',options.label || 'Photo trail')
  host.style.backgroundColor = options.background || '#f3f3f0'
  const sheets = create('div','gp-sheets',host)
  sheets.setAttribute('aria-hidden','true')
  const status = create('span','gp-status',host)
  status.setAttribute('aria-live','polite')
  status.setAttribute('aria-atomic','true')
  const covers = []
  for (const spec of Array.isArray(options.covers) ? options.covers : []) {
    const src = source(spec?.image)
    if (!src) continue
    const layout = ['upper','lower','margin','band','letter'].includes(spec.layout) && spec.title ? spec.layout : 'photo'
    const artwork = doc.createElement('span')
    artwork.className = 'gp-art gp-'+layout
    artwork.style.backgroundColor = spec.paper || 'white'
    artwork.style.color = spec.ink || 'black'
    const img = create('img','gp-pic',artwork)
    img.alt = ''
    img.draggable = false
    img.src = src
    if (layout !== 'photo') {
      const title = create('span','gp-title',artwork,spec.title)
      title.style.fontFamily = spec.font || 'sans-serif'
      title.style.fontSize = number(spec.fontSize,22,4,190)+'cqw'
      title.style.fontWeight = number(spec.weight,550,100,900)
    }
    covers.push({artwork,alt:spec.alt || spec.title || ''})
  }
  if (!covers.length) return dispose
  host.tabIndex = 0
  host.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowDown ArrowUp Home Enter Space')
  const count = Math.round(number(options.count,10,1,24))
  const ratio = number(options.ratio,.708,.4,1.8)
  const size = number(options.size,.238,.1,.48)
  const distance = number(options.spacing,.48,.12,1.5)
  const tilt = number(options.tilt,-19,-360,360)*Math.PI/180
  const arc = number(options.arc,185,-360,360)*Math.PI/180
  const fade = number(options.fade,.32,0,1)
  const duration = number(options.seconds,.19,0,1)*1000
  const stack = []
  let width = 0, height = 0, paperW = 0, paperH = 0
  let next = 0, carried = 0, pen = null, pointer = null, cursor = null
  let composed = true, keyStep = 0
  function place(sheet,x,y) {
    sheet.x = x
    sheet.y = y
    sheet.el.style.transform = 'translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)'
  }
  function tones() {
    stack.forEach(({el},i) => {
      const u = fade ? limit((i+.4)/(stack.length*fade),0,1) : 1
      const t = u*u*(3-2*u)
      el.style.opacity = i===stack.length-1 ? 1 : .05+.95*t
      el.style.filter = t<.7 && i!==stack.length-1 ? 'blur('+((1-t)*paperW*.008)+'px)' : 'none'
    })
  }
  function add(x,y,animate) {
    // Recycle the oldest position. Only replace its contents when the art changed.
    const sheet = stack.length >= count ? stack.shift() : {el:create('div','gp-sheet',sheets)}
    sheet.animation?.cancel()
    if (sheet.index !== next) {
      sheet.el.replaceChildren(covers[next].artwork.cloneNode(true))
      sheet.index = next
    }
    next = (next+1)%covers.length
    stack.push(sheet)
    sheets.append(sheet.el)
    place(sheet,x,y)
    if (animate && !reduce.matches && duration && sheet.el.animate) {
      sheet.animation = sheet.el.firstChild.animate([
        {transform:'scale(.89)',opacity:.5},
        {transform:'scale(1)',opacity:1}
      ],{duration,easing:'cubic-bezier(.14,.74,.24,1)'})
    }
  }
  function announce() {
    const index = stack.at(-1)?.index
    if (index != null) status.textContent = covers[index].alt
  }
  function point(angle) {
    const w = Math.min(width,height*1.16)
    const h = Math.min(height,width*1.26)
    const rx = Math.min(w*.344,(width-paperW)*.46)
    const ry = Math.min(h*.374,(height-paperH)*.55)
    return {
      x:width*.5+rx*Math.cos(angle),
      y:limit(height*.5-h*.134+ry*Math.sin(angle),paperH*.53,height-paperH*.53)
    }
  }
  function compose() {
    if (!width || !height) return
    next = keyStep = carried = 0
    composed = true
    for (let i=0;i<count;i++) {
      const p = point(tilt+arc*(count-1-i)/Math.max(count-1,1))
      add(p.x,p.y,false)
      pen = p
    }
    cursor = null
    tones()
    announce()
  }
  function layout() {
    const w = host.clientWidth, h = host.clientHeight
    if (!alive || !w || !h || (width===w && height===h)) return
    const sx = w/(width || w), sy = h/(height || h)
    width = w
    height = h
    paperW = Math.min(size*Math.min(w,h*1.04),w*.45,h*.64*ratio)
    paperH = paperW/ratio
    host.style.setProperty('--gp-w',paperW+'px')
    host.style.setProperty('--gp-h',paperH+'px')
    if (composed) compose()
    else {
      stack.forEach(sheet=>place(sheet,sheet.x*sx,sheet.y*sy))
      pen = {x:pen.x*sx,y:pen.y*sy}
      carried = 0
      tones()
    }
  }
  function drop(p,animate) {
    composed = false
    carried = 0
    pen = p
    add(p.x,p.y,animate)
    tones()
  }
  function travel(p) {
    if (!pen || !paperW || reduce.matches) return
    const dx = p.x-pen.x, dy = p.y-pen.y
    const length = Math.hypot(dx,dy)
    if (length < .25) return
    const pitch = Math.max(4,paperW*distance)
    // Keep the unspent part of each segment, including at a change of direction.
    // A rapid jump can cross several stops. Only create those still visible.
    const stops = Math.floor((carried+length)/pitch)
    for (let k=Math.max(1,stops-count+1);k<=stops;k++) {
      const t = (k*pitch-carried)/length
      const x = pen.x+dx*t, y = pen.y+dy*t
      place(stack.at(-1),x,y)
      add(x,y,k===stops)
    }
    carried = (carried+length)%pitch
    pen = p
    composed = false
    place(stack.at(-1),p.x,p.y)
    if (stops) tones()
  }
  function local(e) {
    const b = host.getBoundingClientRect()
    return {
      x:limit((e.clientX-b.left)*width/b.width,paperW*.28,width-paperW*.28),
      y:limit((e.clientY-b.top)*height/b.height,paperH*.28,height-paperH*.28)
    }
  }
  listen(host,'pointerdown',e=>{
    if (!e.isPrimary || e.button !== 0 || !paperW) return
    host.setPointerCapture(e.pointerId)
    pointer = e.pointerId
    cursor = local(e)
    drop(cursor,true)
    announce()
  })
  listen(host,'pointermove',e=>{
    if (!e.isPrimary || !paperW || reduce.matches || (e.pointerType !== 'mouse' && e.pointerId !== pointer)) return
    const p = local(e)
    if (!cursor || Math.hypot(p.x-cursor.x,p.y-cursor.y) > paperW*2.7) {
      drop(p,true)
    } else travel(p)
    cursor = p
  },{passive:true})
  listen(host,'lostpointercapture',()=>{ pointer = null; cursor = null })
  listen(host,'pointerleave',()=>{ if (pointer==null) cursor = null })
  listen(host,'keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || !pen) return
    const delta = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if (delta) {
      const step = paperW*distance
      drop({
        x:limit(pen.x+delta[0]*step,paperW/2,width-paperW/2),
        y:limit(pen.y+delta[1]*step,paperH/2,height-paperH/2)
      },true)
    } else if (e.key===' ' || e.key==='Enter') {
      keyStep++
      const angle = tilt-keyStep*arc/Math.max(3,count-1)
      drop(point(angle),true)
    } else if (e.key==='Home' || e.key==='Escape') compose()
    else return
    e.preventDefault()
    cursor = null
    announce()
  })
  const cancel = () => stack.forEach(sheet=>sheet.animation?.cancel())
  listen(reduce,'change',cancel)
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  cleanups.push(cancel,()=>observer.disconnect())
  layout()
  return dispose
}
