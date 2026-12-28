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
  const stage = make('section', 'blur-atlas', root)
  stage.setAttribute('aria-label',options.title || 'Portfolio')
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 620))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const items = options.entries||[]
  const n = items.length
  const field = make('div','field',stage)
  field.tabIndex = 0
  field.setAttribute('aria-label',options.title||'Archive')
  const heading = make('h2','',stage,options.title)
  const viewer = make('div','viewer',stage)
  viewer.inert = true
  const close = make('button','close',viewer)
  close.setAttribute('aria-label',options.close||'Close')
  const card = make('div','card',viewer)
  const full = image(card,null)
  const label = make('span','label',card)
  stage.style.setProperty('--blur',Math.min(40,Math.max(0,Number(options.blur) || 0))+'px')
  const columns = Math.max(2,Math.ceil(Math.sqrt(n*2)))
  const cells = []
  let occupied = 0
  let x = 0, y = 0
  let width = 0, height = 0
  let cellWidth = 0, cellHeight = 0
  let moved = false
  let drag = null
  let current = -1
  let animation = 0
  let clear = 0
  const mod = (value,total)=>(value%total+total)%total

  items.forEach((item,index)=>{
    const el = make('button','object',field)
    el.setAttribute('aria-label',item.title)
    image(el,item.src).decoding='async'
    if ((occupied*7+Math.floor(occupied/columns)*3)%9<4) occupied++
    cells.push({el,column:occupied%columns,row:Math.floor(occupied/columns)})
    occupied++
    listen(el,'click',event=>{ if (!moved || event.detail===0) open(index) })
  })
  const rows = Math.max(1,Math.ceil(occupied/columns))
  function position() {
    if (!cellWidth || !cellHeight) return
    const spanX = columns*cellWidth
    const spanY = rows*cellHeight
    for (const cell of cells) {
      const px = mod(cell.column*cellWidth+x+cellWidth*.5,spanX)-cellWidth*.5
      const py = mod(cell.row*cellHeight+y+cellHeight*.5,spanY)-cellHeight*.5
      const visible = px>0 && py>0 && px+cellWidth<width && py+cellHeight<height
      cell.el.style.transform = 'translate('+px+'px,'+py+'px)'
      cell.el.dataset.onscreen = visible
      cell.el.tabIndex = visible ? 0 : -1
    }
  }
  function size() {
    width = stage.clientWidth
    height = stage.clientHeight
    cellWidth = width/Math.max(1,Math.min(columns-1,width>height ? 9.65 : 4.65))
    cellHeight = height/Math.max(1,Math.min(rows-1,height>width ? 9 : 7.3))
    stage.style.setProperty('--cw',cellWidth+'px')
    stage.style.setProperty('--ch',cellHeight+'px')
    position()
  }
  function stop() {
    win.cancelAnimationFrame(animation)
    win.clearTimeout(clear)
    stage.classList.remove('moving')
  }
  function open(i) {
    if (!n) return
    stop()
    current = mod(i,n)
    const item = items[current]
    const b = cells[current].el.getBoundingClientRect()
    const frame = field.getBoundingClientRect()
    const entering = viewer.inert
    picture(full,item.src)
    full.alt = label.textContent = item.title
    field.inert = true
    viewer.inert = false
    stage.classList.add('reading')
    close.focus({preventScroll:true})
    if (!motion.matches) {
      const from = entering ? 'translate('+(b.x+b.width/2-frame.x-frame.width/2)+'px,'+(b.y+b.height/2-frame.y-frame.height/2)+'px) scale(.24)' : 'scale(.9)'
      card.getAnimations().forEach(a=>a.cancel())
      card.animate([{transform:from,opacity:.45},{transform:'none',opacity:1}],
        {duration,easing:'cubic-bezier(.16,.76,.26,1)'})
    }
    options.onSelect?.(item,current)
  }
  function dismiss() {
    viewer.inert = true
    field.inert = false
    stage.classList.remove('reading')
    const cell = cells[current]?.el
    const target = cell?.dataset.onscreen==='true' ? cell : field
    target.focus({preventScroll:true})
  }
  function pan(dx,dy) {
    x += dx
    y += dy
    position()
    if (motion.matches) return
    stage.classList.add('moving')
    win.clearTimeout(clear)
    clear = win.setTimeout(()=>stage.classList.remove('moving'),185)
  }
  listen(field,'pointerdown',e=>{
    if (e.button!==0) return
    stop()
    moved = false
    drag = {x:e.clientX,y:e.clientY,id:e.pointerId,vx:0,vy:0}
    e.target.setPointerCapture(e.pointerId)
  })
  listen(field,'pointermove',e=>{
    if (drag?.id!==e.pointerId) return
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y
    moved ||= Math.hypot(dx,dy)>6
    if (!moved) return
    drag.vx = dx
    drag.vy = dy
    drag.x = e.clientX
    drag.y = e.clientY
    pan(dx,dy)
  })
  listen(field,'pointerup',e=>{
    if (drag?.id!==e.pointerId) return
    const {vx,vy} = drag
    drag = null
    if (!moved || motion.matches) return
    const start = win.performance.now()
    let last = 0
    function coast(now) {
      const t = Math.min(1,Math.max(0,(now-start)/duration))
      const weight = 1-(1-t)**3
      if (motion.matches) return stop()
      pan((weight-last)*vx*2.7,(weight-last)*vy*2.7)
      last = weight
      if (t<1) animation = win.requestAnimationFrame(coast)
    }
    animation = win.requestAnimationFrame(coast)
  })
  listen(field,'pointercancel',()=>{ drag = null })
  listen(field,'wheel',e=>{
    e.preventDefault()
    pan(-e.deltaX,-e.deltaY)
  },{passive:false})
  listen(close,'click',dismiss)
  listen(stage,'keydown',e=>{
    if (e.key==='Escape') return dismiss()
    const delta = {ArrowRight:[-1,0],ArrowLeft:[1,0],ArrowDown:[0,-1],ArrowUp:[0,1]}[e.key]
    if (!delta) return
    e.preventDefault()
    if (!viewer.inert) return open(current-delta[0]-delta[1])
    field.focus({preventScroll:true})
    pan(delta[0]*cellWidth,delta[1]*cellHeight)
  })
  const observer = new win.ResizeObserver(size)
  observer.observe(stage)
  size()
  return ()=>{ stop(); observer.disconnect(); controller.abort(); stage.remove() }
}
