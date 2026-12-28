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
  const stage = make('section', 'project-globe', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 560))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'land', 'sea', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const projects = options.projects||[]
  const page = make('div','page',stage)
  const bar = make('div','bar',page)
  make('h2','',bar,options.title)
  const controls = make('div','switch',bar)
  const grid = make('button','grid',controls,options.grid||'Grid')
  const list = make('button','list',controls,options.list||'List')
  const map = make('button','map',controls,options.map||'Map')
  const search = make('input','search',bar)
  search.type = 'search'
  search.placeholder = options.search||'Search'
  search.setAttribute('aria-label',search.placeholder)
  const body = make('div','body',page)
  const geography = make('div','geography',body)
  const world = make('div','world',geography)
  world.tabIndex = 0
  world.setAttribute('aria-label',options.map||'Map')
  const canvas = make('canvas','',world)
  canvas.setAttribute('aria-hidden','true')
  const ctx = canvas.getContext('2d')
  const library = make('div','library',body)
  library.tabIndex = 0
  const empty = make('p','empty',body,options.empty||'No results')
  const reader = make('div','reader',stage)
  reader.inert = true
  const back = make('button','back',reader,'← '+(options.back||'Back'))
  const original = image(reader,null)
  const copy = make('div','copy',reader)
  const place = make('span','place',copy)
  const title = make('h3','',copy)
  const artist = make('span','artist',copy)
  const radians = Math.PI/180
  const round = 2*Math.PI
  let lon = (Number(options.longitude)||0)*radians
  const tilt = Math.max(-85,Math.min(85,Number(options.latitude)||0))*radians
  const cos = Math.cos(tilt), sin = Math.sin(tilt)
  const width = 2048, height = width/2
  let stencil = null
  let lookup = null
  let pixels = null
  let diameter = 0
  let current = -1
  let mode = 'map'
  let moving = 0
  let drag = null
  let slipped = false
  let matches = projects.map(()=>true)
  const texture = doc.createElement('img')

  // Project the sphere once. A drag then shifts only the longitude in the lookup table.
  function setup() {
    if (!world.clientWidth) return
    const next = Math.min(780,Math.round(world.clientWidth*Math.min(win.devicePixelRatio,1.4)))
    if (diameter===next) return
    diameter = next
    canvas.width = canvas.height = diameter
    lookup = new Int32Array(diameter*diameter)
    pixels = ctx.createImageData(diameter,diameter)
    for (let y=0;y<diameter;y++) {
      const north = 1-(2*y+1)/diameter
      for (let x=0;x<diameter;x++) {
        const east = (2*x+1)/diameter-1
        const square = 1-north*north-east*east
        const id = y*diameter+x
        if (square<0) { lookup[id] = -1; continue }
        const depth = Math.sqrt(square)
        const lat = Math.asin(Math.max(-1,Math.min(1,north*cos+depth*sin)))
        const angle = Math.atan2(east,depth*cos-north*sin)
        const col = Math.floor(width*(.5+angle/round)) & (width-1)
        const row = Math.min(height-1,Math.max(0,Math.floor(height*(.5-lat/Math.PI))))
        lookup[id] = row*width+col
      }
    }
    draw()
  }
  function draw() {
    if (mode!=='map' || !diameter) return
    if (stencil) {
      const shift = Math.round(lon*width/round)
      for (let i=0;i<lookup.length;i++) {
        const p = lookup[i]
        if (p<0) continue
        const index = (p & -width) | ((p+shift) & (width-1))
        pixels.data[4*i+3] = stencil[index]
      }
      ctx.putImageData(pixels,0,0)
      ctx.globalCompositeOperation = 'source-in'
      ctx.fillStyle = win.getComputedStyle(canvas).color
      ctx.fillRect(0,0,diameter,diameter)
      ctx.globalCompositeOperation = 'source-over'
    }
    points.forEach(({pin,lat,lng},i)=>{
      const x = Math.cos(lat)*Math.sin(lng-lon)
      const z = Math.cos(lat)*Math.cos(lng-lon)
      const y = Math.sin(lat)*cos-z*sin
      const facing = z*cos+Math.sin(lat)*sin
      pin.hidden = !matches[i] || facing<.02
      pin.style.left = (50+50*x)+'%'
      pin.style.top = (50-50*y)+'%'
      pin.classList.toggle('west',x>.48)
    })
  }
  function stop() {
    win.cancelAnimationFrame(moving)
    moving = 0
  }
  function turn(to) {
    stop()
    const base = lon
    const delta = Math.atan2(Math.sin(to-base),Math.cos(to-base))
    const start = win.performance.now()
    function step(now) {
      const t = motion.matches ? 1 : Math.max(0,Math.min(1,(now-start)/duration))
      lon = base+delta*(1-(1-t)**3)
      draw()
      if (t<1) moving = win.requestAnimationFrame(step)
    }
    step(start)
  }
  function filter() {
    const query = search.value.toLocaleLowerCase().trim()
    matches = projects.map((p,i)=>{
      const match = [p.city,p.title,p.artist].join(' ').toLocaleLowerCase().includes(query)
      points[i].button.hidden = !match
      return match
    })
    const first = matches.indexOf(true)
    empty.hidden = first!==-1
    geography.hidden = mode!=='map' || first===-1
    library.hidden = mode==='map' || first===-1
    library.scrollTop = 0
    if (mode==='map' && first!==-1) {
      setup()
      draw()
      if (query && points.every(p=>p.pin.hidden)) turn(points[first].lng)
    }
  }
  function switchTo(value) {
    stop()
    mode = value
    for (const button of [grid,list,map]) button.setAttribute('aria-pressed',String(button.className===mode))
    library.classList.toggle('rows',mode==='list')
    filter()
    if (!motion.matches) {
      const surface = mode==='map' ? geography : library
      surface.getAnimations().forEach(a=>a.cancel())
      surface.animate([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
        {duration:duration*.75,easing:'ease-out'})
    }
  }
  function select(index) {
    const item = projects[index]
    if (!item) return
    stop()
    current = index
    picture(original,item.src)
    original.alt = title.textContent = item.title
    place.textContent = item.city
    artist.textContent = item.artist
    reader.inert = false
    page.inert = true
    stage.classList.add('reading')
    back.focus({preventScroll:true})
    if (!motion.matches) {
      original.getAnimations().forEach(a=>a.cancel())
      original.animate([{transform:'scale(.88)',opacity:.1},{transform:'none',opacity:1}],
        {duration,easing:'cubic-bezier(.15,.83,.26,1)'})
    }
    options.onSelect?.(item,index)
  }
  function dismiss() {
    page.inert = false
    reader.inert = true
    stage.classList.remove('reading')
    const entry = points[current]
    if (entry) (mode==='map' ? entry.pin : entry.button).focus({preventScroll:true})
  }
  const points = projects.map((item,i)=>{
    const pin = make('button','pin',world)
    pin.setAttribute('aria-label',item.city+' · '+item.title)
    make('span','city',pin,item.city)
    const button = make('button','work',library)
    image(button,item.src)
    make('span','title',button,item.title)
    make('span','location',button,item.city)
    listen(pin,'click',e=>{ if (!slipped || !e.detail) select(i) })
    listen(button,'click',()=>select(i))
    return {pin,button,lat:item.latitude*radians,lng:item.longitude*radians}
  })
  listen(texture,'load',()=>{
    const source = doc.createElement('canvas')
    source.width = width
    source.height = height
    const buffer = source.getContext('2d')
    buffer.drawImage(texture,0,0,width,height)
    const data = buffer.getImageData(0,0,width,height).data
    stencil = new Uint8Array(width*height)
    for (let i=0;i<stencil.length;i++) stencil[i] = data[4*i]
    draw()
  })
  picture(texture,options.landMask)
  listen(grid,'click',()=>switchTo('grid'))
  listen(list,'click',()=>switchTo('list'))
  listen(map,'click',()=>switchTo('map'))
  listen(search,'input',filter)
  listen(back,'click',dismiss)
  listen(world,'pointerdown',e=>{
    if (e.button!==0) return
    stop()
    slipped = false
    drag = {x:e.clientX,lon,id:e.pointerId}
    e.target.setPointerCapture(e.pointerId)
  })
  listen(world,'pointermove',e=>{
    if (drag?.id!==e.pointerId) return
    const dx = drag.x-e.clientX
    slipped ||= Math.abs(dx)>5
    if (!slipped) return
    lon = drag.lon+dx/Math.max(1,world.clientWidth)*Math.PI
    draw()
  })
  function end(e) {
    if (drag?.id===e.pointerId) drag = null
  }
  listen(world,'pointerup',end)
  listen(world,'pointercancel',end)
  listen(stage,'keydown',e=>{
    if (e.key==='Escape' && !reader.inert) return dismiss()
    if (e.target===search || mode!=='map' || !reader.inert) return
    if (e.key!=='ArrowLeft' && e.key!=='ArrowRight') return
    e.preventDefault()
    world.focus({preventScroll:true})
    turn(lon+(e.key==='ArrowRight' ? 45 : -45)*radians)
  })
  const observer = new win.ResizeObserver(setup)
  observer.observe(world)
  switchTo('map')
  return ()=>{
    stop()
    observer.disconnect()
    controller.abort()
    texture.removeAttribute('src')
    stencil = lookup = pixels = null
    canvas.width = canvas.height = diameter = 0
    stage.remove()
  }
}
