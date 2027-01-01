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
  const host = create('div', 'contact-atlas', root)
  function dispose() {
    if (!alive) return
    alive = false
    for (const fn of cleanups.splice(0)) fn()
    host.remove()
  }
  host.setAttribute('role','region')
  host.setAttribute('aria-label',options.label || options.title || 'Photo archive')
  host.style.backgroundColor = options.background || '#e9e9e6'
  host.style.color = options.ink || '#151718'
  const field = create('div','ca-field',host)
  const heading = create('div','ca-heading',host,options.title)
  heading.setAttribute('aria-hidden','true')
  heading.style.setProperty('--ca-paper',host.style.backgroundColor)
  heading.style.setProperty('--ca-clear',number(options.clearance,.87,0,1))
  heading.style.fontFamily = options.font || 'sans-serif'
  heading.style.fontWeight = number(options.weight,510,100,900)
  heading.style.letterSpacing = number(options.letterSpacing,-.062,-.14,.2)+'em'
  const viewer = create('button','ca-viewer',host)
  viewer.type = 'button'
  viewer.hidden = true
  const shade = create('span','ca-shade',viewer)
  shade.style.backgroundColor = 'rgb(0 0 0 / '+number(options.dim,.69,0,1)+')'
  const large = create('img','ca-large',viewer)
  large.draggable = false
  large.alt = ''
  const rows = []
  for (const spec of Array.isArray(options.rows) ? options.rows : []) {
    const cells = []
    let period = 0
    for (const photo of Array.isArray(spec?.photos) ? spec.photos : []) {
      const src = source(photo?.image)
      if (!src) continue
      cells.push({src,alt:photo.alt || spec.title || 'Photograph',x:period})
      period += 1+number(photo.after,0,0,8)
    }
    if (cells.length) rows.push({cells,period,offset:number(spec.offset,0,-12,12),title:spec.title})
  }
  if (!rows.length) return dispose
  const ratio = number(options.ratio,1.62,.45,3)
  const gapX = number(options.gapX,.163,.01,.9), gapY = number(options.gapY,.32,.01,1.4)
  const first = Math.round(number(options.initialRow,2,0,rows.length-1))
  const inertia = number(options.inertia,.17,0,.7)*1000
  const seconds = number(options.seconds,.42,.1,1.25)
  const mod = (x,k) => (x%k+k)%k
  let width = 0, height = 0, pitchX = 0, pitchY = 0, tileW = 0, tileH = 0
  let panX = 0, panY = 0, periodY = 0, zoom = .5
  let grab = null, suppress = false, focusTile = null, selected = null, raf = 0
  const tiles = []
  // Track pan in column/row units so that the layout survives a resize.
  function render() {
    for (const t of tiles) {
      t.x = mod(t.u+panX+1,t.period)*pitchX-pitchX
      t.y = mod(t.v+panY+1+height/(2*pitchY),periodY)*pitchY-pitchY
      t.el.style.transform = 'translate3d('+t.x+'px,'+t.y+'px,0)'
      t.visible = t.x+tileW>0 && t.x<width && t.y+tileH>0 && t.y<height
    }
  }
  function focusOn(tile,move) {
    if (!tile) return
    if (focusTile) focusTile.el.tabIndex = -1
    tile.el.tabIndex = 0
    focusTile = tile
    if (move) tile.el.focus({preventScroll:true})
  }
  function nearest() {
    let best = null, score = Infinity
    for (const t of tiles) {
      const d = Math.hypot((t.x+tileW/2-width/2)/pitchX,(t.y+tileH/2-height/2)/pitchY)
      if (t.visible && d<score) { best=t; score=d }
    }
    return best
  }
  function settle() {
    const tile = nearest()
    focusOn(tile,field.contains(doc.activeElement))
  }
  function fitTitle() {
    if (!alive || !width || !options.title) return
    heading.style.fontSize = '100px'
    const target = number(options.titleWidth,.575,.15,.98)*width
    const px = target*100/Math.max(1,heading.offsetWidth)
    heading.style.fontSize = Math.min(px,height*.23)+'px'
  }
  function layout() {
    const w = host.clientWidth, h = host.clientHeight
    if (!alive || !w || !h || (width===w && height===h)) return
    const hadFocus = field.contains(doc.activeElement)
    const previous = selected?.cell || focusTile?.cell
    const compact = limit((950-w)/560,0,1)
    width = w
    height = h
    const cols = number(options.columns,9.72,2,17)
    const phone = number(options.phoneColumns,4.15,1.5,8)
    pitchX = Math.max(w/(cols+(phone-cols)*compact),Math.min(w/2,h/18))
    tileW = pitchX/(1+gapX)
    tileH = tileW/ratio
    pitchY = tileH+tileW*gapY
    zoom = (1-compact)*number(options.zoom,.51,.22,.96)+compact*number(options.phoneZoom,.87,.28,1)
    const copiesY = Math.ceil((height+pitchY)/(rows.length*pitchY))
    periodY = copiesY*rows.length
    const fragment = doc.createDocumentFragment()
    tiles.length = 0
    field.style.setProperty('--ca-w',tileW+'px')
    field.style.setProperty('--ca-h',tileH+'px')
    // Repeat a row only when its full period cannot cover the visible interval.
    for (let y=0;y<periodY;y++) {
      const row = rows[y%rows.length]
      const copies = Math.ceil((width+pitchX)/(row.period*pitchX))
      for (let j=0;j<copies;j++) for (const cell of row.cells) {
        const el = create('button','ca-thumb',fragment)
        el.type = 'button'
        el.tabIndex = -1
        el.dataset.slot = tiles.length
        el.setAttribute('aria-label',row.title ? row.title+' — '+cell.alt : cell.alt)
        const img = create('img','ca-pic',el)
        img.alt = ''
        img.draggable = false
        img.src = cell.src
        const u = cell.x+row.offset+j*row.period
        const v = y-first-.5-tileH/(2*pitchY)
        tiles.push({el,img,cell,u,v,period:row.period*copies})
      }
    }
    field.replaceChildren(fragment)
    render()
    const retained = tiles.find(t=>t.cell===previous && t.visible)
    focusOn(retained || nearest(),hadFocus)
    fitTitle()
    if (selected) {
      selected = retained || tiles.find(t=>t.cell===previous)
      cancelAnimation()
      sizeViewer()
    }
  }
  function revealBoard() { host.classList.add('ca-browse') }
  function stop() {
    if (raf) win.cancelAnimationFrame(raf)
    raf = 0
  }
  function coast(vx,vy) {
    stop()
    if (reduce.matches || !inertia || Math.hypot(vx,vy)<.028) { settle(); return }
    let last = win.performance.now()
    function step(now) {
      raf = 0
      if (!alive) return
      const dt = limit(now-last,0,42)
      last = now
      const decay = Math.exp(-dt/inertia)
      panX += vx*inertia*(1-decay)/pitchX
      panY += vy*inertia*(1-decay)/pitchY
      vx *= decay
      vy *= decay
      render()
      if (Math.hypot(vx,vy)>.018) raf = win.requestAnimationFrame(step)
      else settle()
    }
    raf = win.requestAnimationFrame(step)
  }
  function lookup(target) {
    const thumb = target.closest('.ca-thumb')
    return thumb && field.contains(thumb) ? tiles[Number(thumb.dataset.slot)] : null
  }
  listen(field,'pointerdown',e=>{
    if (e.button!==0 || !e.isPrimary || selected || grab) return
    stop()
    suppress = false
    const box = host.getBoundingClientRect()
    const target = lookup(e.target)?.el || field
    target.setPointerCapture(e.pointerId)
    grab = {id:e.pointerId,x:e.clientX,y:e.clientY,sx:width/box.width,sy:height/box.height,
      left:panX,top:panY,t:e.timeStamp,vx:0,vy:0,active:false}
  })
  listen(field,'pointermove',e=>{
    if (e.pointerId!==grab?.id) return
    const dx = (e.clientX-grab.x)*grab.sx, dy = (e.clientY-grab.y)*grab.sy
    if (!grab.active && Math.hypot(dx,dy)<5) return
    if (!grab.active) {
      grab.active = true
      revealBoard()
      host.classList.add('ca-grab')
    }
    const dt = Math.max(8,e.timeStamp-grab.t)
    const left = grab.left+dx/pitchX, top = grab.top+dy/pitchY
    grab.vx = limit(.37*grab.vx+.63*(left-panX)*pitchX/dt,-2,2)
    grab.vy = limit(.37*grab.vy+.63*(top-panY)*pitchY/dt,-2,2)
    grab.t = e.timeStamp
    panX = left
    panY = top
    render()
  })
  function end(e) {
    if (e.pointerId !== grab?.id) return
    const state = grab
    grab = null
    if (!state.active) return
    suppress = true
    host.classList.remove('ca-grab')
    if (e.type==='pointerup' && e.timeStamp-state.t<72) coast(state.vx,state.vy)
    else settle()
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) listen(field,type,end)
  let morph = null, veil = null
  function cancelAnimation() {
    if (morph) morph.onfinish = null
    morph?.cancel()
    veil?.cancel()
    morph = veil = null
  }
  function rectangle(x,y,w,h) {
    return {transform:'translate3d('+x+'px,'+y+'px,0)',width:w+'px',height:h+'px'}
  }
  function sizeViewer() {
    if (!selected) return
    const img = selected.img
    const aspect = img.naturalWidth ? img.naturalWidth/img.naturalHeight : ratio
    const w = Math.min(width*zoom,height*.79*aspect), h = w/aspect
    const finish = rectangle((width-w)/2,(height-h)/2,w,h)
    Object.assign(large.style,finish)
    return finish
  }
  function animate(open,done) {
    cancelAnimation()
    const start = rectangle(selected.x,selected.y,tileW,tileH)
    const finish = sizeViewer()
    if (reduce.matches || !large.animate) { done?.(); return }
    const timing = {duration:seconds*1000*(open ? 1 : .78),easing:'cubic-bezier(.2,.8,.2,1)'}
    // Animate the crop rectangle, keeping object-fit active as its aspect changes.
    morph = large.animate(open ? [start,finish] : [finish,start],timing)
    veil = shade.animate({opacity:open ? [0,1] : [1,0]},timing)
    morph.onfinish = () => { if (alive) done?.() }
  }
  function show(tile) {
    stop()
    revealBoard()
    focusOn(tile,false)
    selected = tile
    viewer.hidden = false
    viewer.setAttribute('aria-label','Close enlarged photograph — '+tile.cell.alt)
    large.src = tile.cell.src
    field.inert = true
    viewer.focus({preventScroll:true})
    animate(true)
  }
  function close(instant=false) {
    if (!selected) return
    const finish = () => {
      const original = selected
      selected = null
      viewer.hidden = true
      field.inert = false
      cancelAnimation()
      focusOn(original?.visible ? original : nearest(),true)
    }
    if (instant) finish()
    else animate(false,finish)
  }
  listen(field,'click',e=>{
    if (e.detail && suppress) { suppress=false; return }
    const tile = lookup(e.target)
    if (tile) show(tile)
  })
  listen(viewer,'click',()=>close())
  listen(large,'load',sizeViewer)
  listen(field,'focusin',e=>{ if (e.target.matches(':focus-visible')) revealBoard() })
  function shift(dx,dy) {
    stop()
    revealBoard()
    panX -= dx
    panY -= dy
    render()
    const tile = nearest()
    if (!tile) return
    // Cross sparse gaps without requiring multiple key presses on the same work.
    if (tile===focusTile && dx) {
      const candidates = tiles.filter(t=>t!==tile && Math.abs(t.y-tile.y)<1)
      let best = Infinity
      for (const t of candidates) best = Math.min(best,mod((t.x-tile.x)*dx/pitchX,t.period))
      if (best<Infinity) {
        panX -= dx*best
        render()
      }
    }
    focusOn(nearest(),true)
  }
  listen(host,'keydown',e=>{
    if (e.metaKey || e.ctrlKey || e.altKey || grab) return
    if (selected) {
      if (e.key==='Escape') { e.preventDefault(); close() }
      else if (e.key==='Tab') close(true)
      return
    }
    const direction = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if (direction) shift(...direction)
    else if (e.key==='Home' || e.key==='Escape') {
      stop()
      panX = panY = 0
      render()
      focusOn(nearest(),true)
      host.classList.remove('ca-browse')
    } else return
    e.preventDefault()
  })
  listen(reduce,'change',()=>{
    stop()
    cancelAnimation()
    if (selected) sizeViewer()
    else settle()
  })
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  cleanups.push(stop,cancelAnimation,()=>observer.disconnect())
  layout()
  doc.fonts?.ready.then(fitTitle)
  return dispose
}
