export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const listeners = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, {signal:listeners.signal})
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  function make(tag, name, parent, text) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  function picture(parent, path, alt = '') {
    const img = make('img', 'photo', parent)
    img.alt = alt
    img.draggable = false
    if (typeof path === 'string' && path.trim()) {
      try {
        const url = new win.URL(path, doc.baseURI)
        if ((url.origin === win.location.origin && ['http:', 'https:', 'file:', 'blob:'].includes(url.protocol)) ||
            /^data:image\/(?:png|webp|jpeg|gif|avif);base64,/i.test(path)) img.src = url.href
      } catch { /* Leave the fallback color in place for invalid paths. */ }
    }
    return img
  }
  const stage = make('div', 'ember-edge', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 1810) || 0)
  function tick(now) {
    frame = 0
    const step = reduce.matches || !duration ? 1 : Math.max(0, now - last) / duration
    last = now
    progress = target > progress ? Math.min(target, progress + step) : Math.max(target, progress - step)
    draw(progress)
    if (progress !== target) frame = win.requestAnimationFrame(tick)
  }
  function go(to) {
    target = to
    if (frame) win.cancelAnimationFrame(frame)
    last = win.performance.now()
    tick(last)
  }
  stage.style.setProperty('--ink', options.ink || '#f6ebe1')
  stage.style.setProperty('--paper', options.paper || '#10060a')
  const toggle = make('button', 'fill surface', stage)
  const side = (path,title,copy) => {
    const layer = make('span', 'fill layer', toggle)
    picture(layer,path)
    const type = make('span', 'type', layer)
    if (copy) make('span','line',type,copy)
    make('span','name',type,title)
    return layer
  }
  const front = side(options.before,options.frontTitle,options.frontLine)
  const reverse = side(options.after,options.reverseTitle,options.reverseLine)
  const canvas = make('canvas','fill heat',stage)
  canvas.setAttribute('aria-hidden','true')
  const pen = canvas.getContext('2d')
  let origin = [.5,.48]
  listen(toggle,'click',e => {
    if (progress === 0) {
      const r = toggle.getBoundingClientRect()
      origin = e.detail ? [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)] : [.5,.48]
    }
    go(1-target)
  })
  listen(toggle,'keydown',e => { if (e.key === 'Escape') go(0) })

  // A fixed two-dimensional noise field keeps the edge coherent while its radius changes.
  const table = new Float32Array(16384)
  let seed = 891
  for (let i=0; i<table.length; i++) {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0
    table[i] = seed / 2147483648 - 1
  }
  function noise(x,y) {
    const i = Math.floor(x), j = Math.floor(y)
    const dx = ease(x-i), dy = ease(y-j)
    const a = (j&127)*128, b = ((j+1)&127)*128
    const l = i&127, r = (i+1)&127
    return (table[a+l]*(1-dx)+table[a+r]*dx)*(1-dy) +
           (table[b+l]*(1-dx)+table[b+r]*dx)*dy
  }
  function draw(p) {
    front.setAttribute('aria-hidden',String(p >= .5))
    reverse.setAttribute('aria-hidden',String(p < .5))
    reverse.hidden = p === 0
    front.hidden = p === 1
    canvas.hidden = p === 0 || p === 1
    if (canvas.hidden || !pen) {
      reverse.style.clipPath = 'none'
      return
    }
    const w=stage.clientWidth, h=stage.clientHeight
    const x=origin[0]*w, y=origin[1]*h
    const reach = Math.hypot(Math.max(x,w-x),Math.max(y,h-y))
    const radius = (p*.58+Math.pow(p,3)*.65)*reach
    const scale = Math.max(100,Math.min(w,h))
    const unit = Math.min(1,radius/(.22*scale)) * scale
    const detail = Math.min(850,Math.max(150,Math.ceil(radius*2)))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    pen.clearRect(0,0,w,h)
    pen.beginPath()
    const mask = []
    for (let i=0; i<detail; i++) {
      const angle = 2*Math.PI*i/detail
      const dx = Math.cos(angle), dy = Math.sin(angle)
      const u = (x + dx*radius)/scale, v = (y + dy*radius)/scale
      let length = radius
      for (let octave=0, f=5, amp=.082; octave<6; octave++,f*=2.14,amp*=.5) {
        length += noise(u*f,v*f)*unit*amp
      }
      const px=x+dx*length, py=y+dy*length
      mask.push(px.toFixed(1)+'px '+py.toFixed(1)+'px')
      if (!i) pen.moveTo(px,py)
      else pen.lineTo(px,py)
    }
    pen.closePath()
    reverse.style.clipPath = 'polygon(' + mask.join(',') + ')'
    const edge = Math.max(1.2,scale*.003)
    pen.lineJoin = 'round'
    pen.shadowColor = '#100a08'
    pen.shadowBlur = edge*5
    pen.strokeStyle = '#190f0cbb'
    pen.lineWidth = edge*7
    pen.stroke()
    pen.shadowColor = options.ember || '#fd591b'
    pen.shadowBlur = edge*4
    pen.strokeStyle = options.ember || '#fd591b'
    pen.lineWidth = edge*2.7
    pen.stroke()
    pen.shadowBlur = 0
    pen.lineWidth = edge
    pen.strokeStyle = '#fff4bd'
    pen.stroke()
  }
  const resize = new win.ResizeObserver(() => draw(progress))
  resize.observe(stage)
  draw(progress)
  return () => {
    listeners.abort()
    resize.disconnect()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
