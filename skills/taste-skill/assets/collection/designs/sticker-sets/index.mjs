export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const limit = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
  const num = (x, fallback, lo, hi) => limit(Number.isFinite(x) ? x : fallback, lo, hi)
  const hex = (x, fallback) => typeof x === 'string' && /^#[\da-f]{6}$/i.test(x) ? x : fallback
  const add = (parent, tag, cls, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, {signal: events.signal})
  function url(src) {
    if (typeof src !== 'string' || !src.trim()) return ''
    if (/^data:image\/(?:png|avif|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/i.test(src)) return src
    try {
      const parsed = new URL(src, doc.baseURI)
      if (['https:', 'http:', 'blob:'].includes(parsed.protocol) ||
          (parsed.protocol === 'file:' && doc.location.protocol === 'file:')) return parsed.href
    } catch {}
    return ''
  }
  const host = add(root, 'div', 'sticker-sets')
  const interactive = options.interactive !== false
  const groups = (Array.isArray(options.groups) ? options.groups : []).filter(Boolean).slice(0, 9)
  const ink = hex(options.ink, '#141016')
  const spacing = num(options.spacing, .16, 0, .7)
  const margin = num(options.margin, .035, 0, .24)
  const thickness = num(options.line,.49,.15,1.25)
  const step = num(options.step,15,0,180)
  const mobileSize = num(options.phoneSize,1,.65,1.26)
  const texture = num(options.texture,.09,0,1)
  const pattern = num(options.patternSize,1,.5,2)
  const set = (key, value) => host.style.setProperty('--ss-'+key,value)
  host.style.backgroundColor = hex(options.background, '#dac5ec')
  host.setAttribute('role',interactive ? 'group' : 'img')
  host.setAttribute('aria-label',options.alt || 'Sticker sets')
  set('ink',ink)
  const row = add(host,'div','ss-row')
  let side = 1, drag = null, suppress = null, top = 33
  if (texture > 0) {
    const paper = doc.createElement('canvas')
    paper.width = paper.height = 161
    const ctx = paper.getContext('2d')
    const grain = ctx.createImageData(161,161)
    let seed = 316
    for (let i=0;i<grain.data.length;i+=4) {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
      grain.data[i] = grain.data[i+1] = grain.data[i+2] = seed >>> 24
      grain.data[i+3] = 255
    }
    ctx.putImageData(grain,0,0)
    set('paper','url('+paper.toDataURL('image/png')+')')
    set('texture',texture)
  }
  function inkArt(node, item) {
    const src = url(item.src)
    if (!src) return
    const wrapper = add(node,'span','ss-plate')
    const stamp = add(wrapper,'span','ss-art')
    if (item.preserveColor) {
      const image = add(stamp,'img','ss-image')
      image.alt = ''
      image.draggable = false
      image.src = src
    } else {
      stamp.style.maskImage = 'url(' + JSON.stringify(src) + ')'
      stamp.style.backgroundColor = hex(item.ink, ink)
    }
    if (item.pattern === 'check' || item.pattern === 'stripe' || item.pattern === 'dots')
      node.classList.add('ss-'+item.pattern)
  }
  function redraw(board) {
    for (const {state, node} of board.items) {
      node.style.left = state.x + '%'
      node.style.top = state.y + '%'
      node.style.transform = 'rotate(' + state.angle + 'deg)'
    }
    const center = item => [item.x + item.size/2, item.y + item.size/2]
    for (const {ctx, from, to} of board.links) {
      const start = center(from), end = center(to)
      const dx = end[0] - start[0], dy = end[1] - start[1]
      const vertical = Math.abs(dx) < Math.abs(dy)
      const length = Math.max(.001, Math.hypot(dx,dy))
      const distance = item => {
        const a = -item.angle * Math.PI / 180
        const localX = dx * Math.cos(a) - dy * Math.sin(a)
        const localY = dx * Math.sin(a) + dy * Math.cos(a)
        return item.size/2 * length / Math.max(.001,Math.abs(localX),Math.abs(localY))
      }
      const trimA = distance(from)/length, trimB = distance(to)/length
      const ax = start[0]+dx*trimA, ay = start[1]+dy*trimA
      const bx = end[0]-dx*trimB, by = end[1]-dy*trimB
      ctx.clearRect(0,0,100,100)
      if (trimA + trimB >= 1) continue
      ctx.strokeStyle = ink
      ctx.fillStyle = ink
      ctx.lineWidth = thickness
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(ax,ay)
      if (vertical) ctx.bezierCurveTo(ax,(ay+by)/2,bx,(ay+by)/2,bx,by)
      else ctx.bezierCurveTo((ax+bx)/2,ay,(ax+bx)/2,by,bx,by)
      ctx.stroke()
      for (const [x,y] of [[ax,ay],[bx,by]]) {
        ctx.beginPath()
        ctx.arc(x,y,thickness*2.15,0,Math.PI*2)
        ctx.fill()
      }
    }
  }
  function notify(entry) {
    if (typeof options.onChange === 'function')
      options.onChange(entry.board.index, entry.index, {...entry.state})
  }
  function update(entry,x,y,angle) {
    const state = entry.state
    state.x = limit(x,0,100-state.size)
    state.y = limit(y,0,100-state.size)
    state.angle = angle % 360
    redraw(entry.board)
  }
  function reset(entry) {
    const initial = entry.initial
    update(entry,initial.x,initial.y,initial.angle)
    entry.node.style.zIndex = ''
    notify(entry)
  }
  function enable(entry) {
    const {node, state} = entry
    node.type = 'button'
    node.setAttribute('aria-label',state.label || 'Sticker')
    node.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown ArrowLeft ArrowRight Home Enter')
    listen(node,'pointerdown',event => {
      if (!event.isPrimary || event.button) return
      suppress = null
      drag = {entry, id:event.pointerId, x:event.clientX, y:event.clientY, a:state.x, b:state.y, moved:false}
      node.setPointerCapture(event.pointerId)
    })
    listen(node,'pointermove',event => {
      if (drag?.entry !== entry || drag.id !== event.pointerId) return
      const x = event.clientX - drag.x, y = event.clientY - drag.y
      if (!drag.moved && Math.hypot(x,y) < 4) return
      if (!drag.moved) node.style.zIndex = String(top++)
      drag.moved = true
      update(entry,drag.a + x*100/side,drag.b + y*100/side,state.angle)
    })
    const release = event => {
      if (drag?.entry !== entry || drag.id !== event.pointerId) return
      const moved = drag.moved
      drag = null
      if (node.hasPointerCapture(event.pointerId)) node.releasePointerCapture(event.pointerId)
      if (moved) { suppress = entry; notify(entry) }
    }
    listen(node,'pointerup',release)
    listen(node,'pointercancel',release)
    listen(node,'lostpointercapture',release)
    listen(node,'click',event => {
      if (event.detail && suppress === entry) { suppress = null; return }
      update(entry,state.x,state.y,state.angle + step)
      notify(entry)
    })
    listen(node,'keydown',event => {
      if (event.key === 'Home' || event.key === 'Escape') {
        event.preventDefault()
        reset(entry)
        return
      }
      const vec = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[event.key]
      if (!vec || event.altKey || event.metaKey || event.ctrlKey) return
      event.preventDefault()
      const amount = event.shiftKey ? 5 : 1
      update(entry,state.x + vec[0]*amount,state.y + vec[1]*amount,state.angle)
      notify(entry)
    })
    listen(node,'focus',() => {
      if (node.matches(':focus-visible') && host.scrollWidth > host.clientWidth) {
        const board = entry.board.element
        const center = board.offsetLeft + board.offsetWidth/2
        host.scrollTo({left:center-host.clientWidth/2, behavior:motion.matches?'instant':'smooth'})
      }
    })
  }
  const boards = groups.map((group,index) => {
    const element = add(row,'div','ss-board')
    if (interactive) {
      element.setAttribute('role','group')
      element.setAttribute('aria-label',group.title || 'Sticker set')
    }
    const board = {element, index, items:[], links:[]}
    const items = (Array.isArray(group.items) ? group.items : []).filter(Boolean).slice(0, 30)
    for (const [i,item] of items.entries()) {
      const node = add(element,interactive ? 'button' : 'div','ss-piece')
      const kind = ['frame','block','cutout'].includes(item.kind) ? item.kind : 'stamp'
      node.classList.add('ss-'+kind)
      const size = num(item.size,24,5,100)
      const initial = {...item, size, x:num(item.x,0,0,100-size), y:num(item.y,0,0,100-size), angle:num(item.angle,0,-360,360)}
      node.style.width = node.style.height = size+'%'
      node.style.setProperty('--ss-tint',hex(item.paper,'#fffdf2'))
      node.style.setProperty('--ss-inset',num(item.padding,.14,0,.4)*100+'%')
      inkArt(node,item)
      if (kind === 'frame') {
        for (let c=0;c<4;c++) add(node,'span','ss-pin ss-pin-'+c)
      }
      const entry = {node,initial,state:{...initial},index:i,board}
      board.items.push(entry)
      if (interactive) enable(entry)
    }
    for (const link of (Array.isArray(group.links) ? group.links : []).slice(0,30)) {
      const from = board.items[link?.from], to = board.items[link?.to]
      if (!from || !to || from === to) continue
      const line = add(element,'canvas','ss-path')
      line.setAttribute('aria-hidden','true')
      const ctx = line.getContext('2d')
      board.links.push({ctx,from:from.state,to:to.state})
    }
    return board
  })
  function layout() {
    const w=host.clientWidth, h=host.clientHeight
    const count = boards.length
    if (!w || !h || !count) return
    const narrow = w < count*208
    const units = narrow ? 1/mobileSize : count + (count-1)*spacing
    side = Math.min(w/(units+margin*2), h/(1+margin*2))
    host.classList.toggle('ss-narrow',narrow)
    set('side',side+'px')
    set('gutter',side*spacing+'px')
    set('pattern',side*.025*pattern+'px')
    set('line',Math.max(1,side*thickness/100)+'px')
    const remaining = w - side * (count + (count-1)*spacing)
    set('margin',Math.max(side*margin,remaining/2)+'px')
    for (const board of boards) {
      const pixels = Math.max(1,Math.min(1400,Math.round(side*limit(win.devicePixelRatio || 1,2,2.5))))
      for (const {ctx} of board.links) {
        ctx.canvas.width = ctx.canvas.height = pixels
        ctx.setTransform(pixels/100,0,0,pixels/100,0,0)
      }
      redraw(board)
    }
  }
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  layout()
  return () => {
    observer.disconnect()
    events.abort()
    if (drag && drag.entry.node.hasPointerCapture(drag.id)) drag.entry.node.releasePointerCapture(drag.id)
    host.remove()
  }
}
