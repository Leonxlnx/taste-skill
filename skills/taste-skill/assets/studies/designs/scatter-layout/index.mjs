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
  const stage = make('div', 'scatter-layout', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 3.85))) * 100 + '%'
  const scene = make('div', 'scene', track)
  const entries = Array.isArray(options.entries) ? options.entries : []
  stage.style.setProperty('--ink', options.ink || '#521c27')
  stage.style.setProperty('--paper', options.paper || '#f2ddd2')
  const heading = make('h2','heading',scene)
  make('span','word',heading,options.heading)
  const copy = make('p','copy',scene,options.text)
  // Initial locations are normalized around the headline, in reading order.
  const scatter = [
    [-.18,-.21,.085], [.038,-.18,.128], [.22,-.145,.093], [-.185,.173,.125],
    [-.045,.24,.083], [.127,.134,.15], [.28,.14,.08], [-.27,-.015,.103],
    [.118,-.235,.064], [-.092,-.088,.116], [.008,.117,.091], [.18,.035,.069]
  ]
  const sheets=entries.map((entry,i) => {
    const item = make('div','print',scene)
    const img = picture(item,entry.image,entry.title)
    listen(img,'load',queue)
    return {item,img,start:scatter[i%scatter.length]}
  })
  function draw(scroll) {
    const w=scene.clientWidth, h=scene.clientHeight
    if (!w || !h) return
    const mobile = w < h*.95
    const columns = Math.min(sheets.length || 1,mobile ? 2 : 4)
    const gap = w*(mobile ? .03 : .017)
    const pw = Math.min((w*(mobile ? .9 : .89)-gap*(columns-1))/columns,h*.42)
    const left = (w-(pw*columns+gap*(columns-1)))/2
    const phase = reduce.matches ? (scroll<.32 ? 0 : 1) : ease((scroll-.055)/.38)
    const wall = h*.80
    const heights = Array.from({length:columns},(_,i) => [ .18,0,.115,.26 ][i]*h)
    const positions = sheets.map(({img},i) => {
      const col=i%columns
      const x=left+col*(pw+gap)
      const y=heights[col]
      const ratio = img.naturalHeight/Math.max(1,img.naturalWidth) || 1.45
      const size = pw*ratio
      heights[col]+=size+gap
      return {x,y,size,ratio}
    })
    const last = Math.max(...heights)
    const end = Math.max(0,wall+last+gap-h)
    const past = clamp((scroll-.47)/.53) * end
    const intro = reduce.matches ? phase : ease((scroll-.015)/.31)
    heading.style.top = h*(.492-.266*intro)-past+'px'
    heading.style.transform = 'translate(-50%,-50%) scale(' + (.82+.18*intro) + ')'
    copy.style.top = h*(.47+.4*(1-intro))-past+'px'
    copy.style.opacity = String(intro)
    const scale = mobile ? Math.min(h,w*1.65) : Math.min(w,h*1.72)
    sheets.forEach(({item,start},i) => {
      const out = positions[i]
      const delay = (i%5)*.021
      const morph = reduce.matches ? phase : ease((scroll-.075-delay)/.283)
      const lift = Math.sin(morph*Math.PI)
      const width = start[2]*scale*(1-morph)+pw*morph
      const x = w/2 + start[0]*scale
      const y = h*.49+start[1]*(mobile ? scale*1.1 : h)
      const tx = x*(1-morph)+(out.x+pw/2)*morph + lift*start[0]*w*.25
      const ty = y*(1-morph)+(wall+out.y+out.size/2)*morph - past
      item.style.width = width+'px'
      item.style.height = width*out.ratio+'px'
      item.style.transform = 'translate3d('+(tx-width/2)+'px,'+(ty-width*out.ratio/2)+'px,0)'
    })
  }
  let frame = 0
  function redraw() {
    frame = 0
    const p = clamp(reader.scrollTop / Math.max(1,reader.scrollHeight - reader.clientHeight))
    draw(p)
  }
  function queue() {
    if (!frame) frame = win.requestAnimationFrame(redraw)
  }
  listen(reader, 'scroll', queue)
  listen(reduce, 'change', queue)
  const resize = new win.ResizeObserver(queue)
  resize.observe(stage)
  draw(0)
  return () => {
    resize.disconnect()
    listeners.abort()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
