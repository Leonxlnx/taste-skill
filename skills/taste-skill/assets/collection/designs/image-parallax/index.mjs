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
  const host = create('div', 'image-parallax', root)
  function dispose() {
    if (!alive) return
    alive = false
    for (const fn of cleanups.splice(0)) fn()
    host.remove()
  }
  host.style.backgroundColor = options.background || '#f5f4f1'
  const lens = create('button','ip-lens',host)
  lens.type = 'button'
  lens.setAttribute('aria-label',options.label || 'Change the depth of the photo field')
  lens.setAttribute('aria-pressed','false')
  lens.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Home Escape')
  const covers = []
  for (const spec of Array.isArray(options.covers) ? options.covers : []) {
    const src = source(spec?.image)
    if (!src) continue
    const type = ['screen','margin','upper','lower'].includes(spec.treatment) ? spec.treatment : 'photo'
    const art = doc.createElement('span')
    art.className = 'ip-art ip-'+type
    art.style.backgroundColor = spec.paper || 'white'
    art.style.color = spec.ink || 'black'
    const image = create('img','ip-image',art)
    image.alt = spec.alt || ''
    image.draggable = false
    image.src = src
    if (type !== 'photo' && spec.title) {
      const title = create('span','ip-title',art,spec.title)
      title.style.fontFamily = spec.font || 'sans-serif'
      title.style.fontWeight = number(spec.weight,500,100,900)
      title.style.fontSize = number(spec.fontSize,26,4,80)+'cqw'
    }
    covers.push(art)
  }
  if (!covers.length) { lens.disabled=true; return dispose }
  const ratio = number(options.ratio,.708,.4,2)
  const scale = number(options.size,1,.45,1.8)
  const count = Math.round(number(options.count,67,0,180))
  const blur = number(options.blur,1.55,0,6)
  const fade = number(options.depthFade,.56,0,.92)
  const strength = number(options.parallax,.15,0,.42)
  const dolly = number(options.dolly,.34,0,.6)
  const response = number(options.response,.125,0,.6)*1000
  const layers = Array.isArray(options.layers) ? options.layers : []
  const camera = {x:0,y:0,z:0}, target = {...camera}
  let width = 0, height = 0, basis = 0, nearest = 1
  let raf = 0, last = 0, pointer = null, suppress = false
  let planes = []
  function project() {
    // All sheets have the same world width. Project through a camera with unit focal length.
    const eyeX = camera.x*strength, eyeY = camera.y*strength
    const eyeZ = camera.z*dolly*nearest
    const aim = 1/(nearest*3.1)
    for (const p of planes) {
      const inverse = 1/(p.z-eyeZ)
      const x = width/2 + basis*((p.x-eyeX)*inverse + aim*eyeX)
      const y = height/2 + basis*((p.y-eyeY)*inverse + aim*eyeY)
      p.el.style.transform = 'translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scale('+(p.z*inverse)+')'
    }
  }
  function stop() {
    if (raf) win.cancelAnimationFrame(raf)
    raf = last = 0
  }
  function update(now) {
    raf = 0
    if (!alive || doc.hidden) return
    const dt = last ? Math.min(64,Math.max(1,now-last)) : 16
    last = now
    const k = reduce.matches || !response ? 1 : 1-Math.exp(-dt/response)
    let moving = false
    for (const axis of ['x','y','z']) {
      const d = target[axis]-camera[axis]
      if (Math.abs(d)<.0008 || k===1) camera[axis] = target[axis]
      else {
        camera[axis] += d*k
        moving = true
      }
    }
    project()
    if (moving) raf = win.requestAnimationFrame(update)
    else last = 0
  }
  function request() {
    if (reduce.matches || !response) {
      stop()
      update(win.performance.now())
    } else if (!raf && !doc.hidden) raf = win.requestAnimationFrame(update)
  }
  function layout() {
    const w = host.clientWidth, h = host.clientHeight
    if (!alive || !w || !h || (w===width && h===height)) return
    width = w
    height = h
    basis = Math.min(w,h)
    let seed = Math.floor(number(options.seed,38,0,2147483647))
    const rand = () => (seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296
    const parts = []
    // Author the front silhouette in screen space, then unproject into the volume.
    const insert = (index,x,y,span) => {
      const z = .205/span
      parts.push({index:index%covers.length,x:x*z,y:y*z,z,span})
    }
    let slot = 0
    for (const band of layers) {
      if (!band) continue
      const n = Math.round(number(band.count,3,1,18))
      const phase = number(band.phase,0,-720,720)*Math.PI/180
      const rx = number(band.radiusX,.12,0,.7), ry = number(band.radiusY,.12,0,.7)
      const centerY = number(band.centerY,0,-.7,.7)
      const width0 = number(band.width,.17,.015,.48)
      for (let i=0;i<n;i++) {
        const a = phase+2*Math.PI*i/n
        const variation = n<=2 ? 1-i*.03 : .88+.23*rand()
        const distance = n<=2 ? 1 : .9+.18*rand()
        insert(slot++,rx*Math.cos(a)*distance,centerY+ry*Math.sin(a)*distance,width0*variation)
      }
    }
    const distant = []
    // Best of several seeded candidates gives the small prints breathing room.
    for (let i=0;i<count;i++) {
      const span = .016+.022*rand()**1.8
      let best = null, bestScore = -Infinity
      for (let attempt=0;attempt<12;attempt++) {
        const x = (rand()-.5)*w/basis, y = (rand()-.5)*h/basis
        let clearance = Math.hypot(x,y)-.19
        for (const p of distant) clearance = Math.min(clearance,Math.hypot(x-p.x,(y-p.y)*ratio)-(span+p.span)/2)
        const score = Math.min(.09,clearance)*(.8+.4*rand())
        if (score>bestScore) { bestScore=score; best={x,y,span} }
      }
      distant.push(best)
      insert(Math.floor(rand()*covers.length),best.x,best.y,span)
    }
    nearest = Math.min(...parts.map(p=>p.z),1.2)
    const batch = doc.createDocumentFragment()
    planes = parts.sort((a,b)=>b.z-a.z)
    for (const p of planes) {
      const el = create('span','ip-plane',batch)
      p.el = el
      el.setAttribute('aria-hidden','true')
      el.append(covers[p.index].cloneNode(true))
      const print = basis*p.span*scale
      el.style.width = print+'px'
      el.style.height = print/ratio+'px'
      const depth = limit((p.z-1)/7.5,0,1)
      const edgeX = Math.abs(p.x/p.z)*basis/w, edgeY = Math.abs(p.y/p.z)*basis/h
      const edge = limit((Math.max(edgeX,edgeY)-.375)*8,0,1)
      const softness = blur*(.11*depth+edge*edge*.89)
      if (softness>.1) el.style.filter = 'blur('+softness+'px)'
      el.style.opacity = 1-fade*Math.sqrt(depth)
    }
    lens.replaceChildren(batch)
    project()
  }
  function point(e) {
    const rect = lens.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    target.x = limit(2*(e.clientX-rect.left)/rect.width-1,-1,1)
    target.y = limit(2*(e.clientY-rect.top)/rect.height-1,-1,1)
    request()
  }
  function center() {
    target.x = target.y = 0
    request()
  }
  function moveIn(value) {
    target.z = value
    lens.setAttribute('aria-pressed',String(!!value))
    request()
  }
  listen(lens,'pointerdown',e=>{
    if (e.button!==0 || !e.isPrimary) return
    pointer = {id:e.pointerId,x:e.clientX,y:e.clientY}
    suppress = false
    lens.setPointerCapture(e.pointerId)
  })
  listen(lens,'pointermove',e=>{
    if (!e.isPrimary) return
    if (pointer && Math.hypot(pointer.x-e.clientX,pointer.y-e.clientY)>5) suppress = true
    if (!reduce.matches && (e.pointerType==='mouse' || pointer?.id===e.pointerId)) point(e)
  },{passive:true})
  listen(lens,'lostpointercapture',()=>{ pointer = null })
  listen(lens,'pointerleave',e=>{ if (!pointer && e.pointerType==='mouse') center() })
  listen(lens,'click',e=>{
    if (suppress && e.detail) { suppress=false; return }
    moveIn(1-target.z)
  })
  listen(lens,'keydown',e=>{
    const d = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if (d) {
      target.x = limit(target.x+d[0]*.4,-1,1)
      target.y = limit(target.y+d[1]*.4,-1,1)
      request()
    } else if (e.key==='Home' || e.key==='Escape') {
      center()
      moveIn(0)
    } else return
    e.preventDefault()
  })
  listen(reduce,'change',center)
  listen(doc,'visibilitychange',()=>doc.hidden ? stop() : request())
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  cleanups.push(stop,()=>observer.disconnect())
  layout()
  return dispose
}
