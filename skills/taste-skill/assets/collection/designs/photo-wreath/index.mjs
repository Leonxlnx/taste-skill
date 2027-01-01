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
  const host = create('div', 'photo-wreath', root)
  function dispose() {
    if (!alive) return
    alive = false
    for (const fn of cleanups.splice(0)) fn()
    host.remove()
  }
  host.setAttribute('role','region')
  host.setAttribute('aria-label', options.label || 'Photo orbit')
  host.style.backgroundColor = options.background || '#faf6ee'
  host.style.color = options.ink || '#241e1a'
  host.style.fontFamily = options.font || 'Georgia, serif'
  const track = create('div', 'pw-track', host)
  const stage = create('div', 'pw-stage', track)
  const question = create('div', 'pw-question', stage)
  const label = create('div', 'pw-chapter', question, options.chapter)
  label.style.fontFamily = options.captionFont || 'sans-serif'
  label.style.fontWeight = number(options.captionWeight,470,100,900)
  const selectable = options.selectable === true
  const title = create('div', 'pw-title', question)
  title.style.fontWeight = number(options.weight,400,100,900)
  create('span','',title,options.lead)
  create('em','',title,options.emphasis)
  create('span','',title,options.ending)
  const pieces = []
  let span = 0
  for (const spec of Array.isArray(options.items) ? options.items : []) {
    if (!spec) continue
    const src = source(spec.image)
    const el = create(src ? selectable ? 'button' : 'img' : 'span', 'pw-piece', stage)
    el.style.backgroundColor = spec.color || 'transparent'
    if (src) {
      const img = selectable ? create('img','',el) : el
      img.alt = spec.alt || ''
      img.draggable = false
      img.src = src
      if (selectable) {
        const index = pieces.length
        el.type = 'button'
        el.setAttribute('aria-label', spec.alt || String(index + 1))
        el.setAttribute('aria-pressed','false')
        listen(el,'click',() => {
          pick(index)
          root.dispatchEvent(new win.CustomEvent('wreath:select',{detail:{index}}))
        })
      }
    } else el.setAttribute('aria-hidden', 'true')
    pieces.push({el,spec,angle:span})
    span += number(spec.gap, 15, 1, 360)
  }
  // Normalize the gap weights so edited runs always close one revolution.
  for (const piece of pieces) piece.angle = 360*piece.angle/span
  let chosen = -1
  function pick(index) {
    if (!selectable || !Number.isInteger(index)) return
    if (index !== -1 && pieces[index]?.el.tagName !== 'BUTTON') return
    if (chosen !== -1) pieces[chosen].el.setAttribute('aria-pressed','false')
    chosen = index
    if (chosen !== -1) pieces[chosen].el.setAttribute('aria-pressed','true')
    label.textContent = chosen < 0 ? options.chapter || '' : String(chosen+1).padStart(2,'0')+' / '+String(pieces.length).padStart(2,'0')
  }
  listen(root,'wreath:seek',e=>pick(e.detail?.index))
  const grain = number(options.grain,.048,0,.25)
  if (grain > 0) {
    const paper = doc.createElement('canvas')
    paper.width = paper.height = 151
    const ink = paper.getContext('2d')
    const map = ink.createImageData(151,151)
    let seed = 1939
    for (let i=0;i<map.data.length;i+=4) {
      seed = Math.imul(1664525, seed) + 1013904223 >>> 0
      map.data[i] = map.data[i+1] = map.data[i+2] = seed >>> 24
      map.data[i+3] = grain*255
    }
    ink.putImageData(map,0,0)
    host.style.backgroundImage = 'url(' + paper.toDataURL() + ')'
  }
  let width = 0, height = 0, diameter = 0, drag = null
  let position = number(options.start,.5,0,1)
  const rotation = number(options.rotation,-19,-360,360)
  const travel = number(options.travel,150,-540,540)
  const length = number(options.scrollLength,1.7,.3,5)
  function draw() {
    if (!alive || !diameter) return
    const p = reduce.matches ? .5 : position
    for (const {el,spec,angle} of pieces) {
      // The first sector arrives from the left. Gaps and upright crops rotate together.
      const turn = (angle+rotation+(p-.5)*travel)*Math.PI/180
      const r = diameter*.425*number(spec.radius,1,.76,1.14)
      const x = width/2 + Math.sin(turn)*r
      const y = height/2 - Math.cos(turn)*r
      const arrival = limit((p-.4*(angle/360)+.085)/.12,0,1)
      const coverage = p >= .5 ? 1 : arrival*arrival*(3-2*arrival)
      el.style.opacity = coverage
      if (selectable && el.tagName === 'BUTTON') el.disabled = coverage < .25
      el.style.transform = 'translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scale('+(.55+.45*coverage)+')'
    }
  }
  function fitTitle() {
    if (!alive || !diameter) return
    let size = number(options.fontSize,.065,.028,.14)*diameter
    question.style.width = Math.min(diameter*.71,width*.88) + 'px'
    label.style.fontSize = Math.max(10, Math.min(20,diameter*.023))+'px'
    label.style.marginBottom = diameter*.031+'px'
    for (let i=0;i<14;i++) {
      title.style.fontSize = size+'px'
      if ((question.offsetHeight<=diameter*.355 && title.scrollWidth<=title.clientWidth+1) || size<=12) break
      size *= .93
    }
  }
  function layout() {
    if (!alive) return
    width = host.clientWidth
    height = host.clientHeight
    if (!width || !height) return
    const compact = limit((.99-width/height)/.48,0,1)
    diameter = Math.min(width*(.986+compact*.16),height*.984)*number(options.diameter,1,.55,1.25)
    const density = Math.min(1,Math.sqrt(15/Math.max(1,pieces.length)))
    const multiplier = density*number(options.scale,1,.35,1.7)
    for (const {el,spec} of pieces) {
      const w = diameter*number(spec.width,.105,.008,.28)*multiplier
      el.style.width = w+'px'
      el.style.height = w/number(spec.ratio,1.3,.42,3)+'px'
    }
    stage.style.height = height + 'px'
    const active = !reduce.matches && !!travel && !!pieces.length
    host.tabIndex = active ? 0 : -1
    track.style.height = height*(active ? 1+length : 1)+'px'
    host.scrollTop = position*(host.scrollHeight-height)
    fitTitle()
    draw()
  }
  function scroll() {
    const length = host.scrollHeight-height
    if (reduce.matches || !length) return
    position = limit(host.scrollTop/length,0,1)
    draw()
  }
  listen(host, 'scroll', scroll, {passive:true})
  listen(host, 'pointerdown', e => {
    if (selectable && e.target.closest?.('button')) return
    if (e.pointerType === 'touch' || e.button !== 0 || !e.isPrimary || host.tabIndex<0) return
    host.setPointerCapture(e.pointerId)
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,top:host.scrollTop}
    host.classList.add('pw-drag')
  })
  listen(host, 'pointermove', e => {
    if (e.pointerId !== drag?.id) return
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y
    const distance = Math.abs(dx)>Math.abs(dy) ? dx : -dy
    host.scrollTop = drag.top + distance*length*height/diameter
  })
  listen(host,'lostpointercapture', () => { drag = null; host.classList.remove('pw-drag') })
  listen(host,'keydown', e => {
    if (selectable && e.target.closest?.('button')) {
      const buttons = pieces.map(p=>p.el).filter(el=>el.tagName==='BUTTON'&&!el.disabled)
      const idx = buttons.indexOf(e.target.closest('button'))
      if (idx<0) return
      const step = {ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1}[e.key]
      if(step){e.preventDefault();buttons[(idx+step+buttons.length)%buttons.length].focus({preventScroll:true})}
      return
    }
    const dir = {ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1}[e.key]
    if (host.tabIndex<0 || !dir) return
    e.preventDefault()
    host.scrollTop += dir*(host.scrollHeight-height)/14
  })
  listen(reduce, 'change', layout)
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  cleanups.push(() => observer.disconnect())
  layout()
  doc.fonts?.ready.then(fitTitle)
  return dispose
}
