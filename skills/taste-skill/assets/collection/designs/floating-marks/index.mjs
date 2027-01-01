export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
  const num = (n, fallback, min, max) => clamp(Number.isFinite(n) ? n : fallback, min, max)
  const create = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const cleanups = []
  const listen = (element, name, fn, config) => {
    element.addEventListener(name, fn, config)
    cleanups.push(() => element.removeEventListener(name, fn, config))
  }
  let alive = true
  const host = create('div', 'floating-marks', root)
  function dispose() {
    if (!alive) return
    alive = false
    for (const release of cleanups.splice(0)) release()
    host.remove()
  }
  function source(value) {
    if (typeof value !== 'string' || !value.trim()) return ''
    if (/^data:image\/(png|avif|jpeg|webp|gif);base64,/i.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol==='file:' && doc.location.protocol==='file:')) return url.href
    } catch {}
    return ''
  }
  function picture(parent, value, alt = '', cls = '') {
    const image = create('img', cls, parent)
    image.alt = alt
    image.draggable = false
    const src = source(value)
    if (src) image.src = src
    else image.hidden = true
    return image
  }
  function observe(layout) {
    let width = 0, height = 0
    const apply = () => {
      const w = host.clientWidth, h = host.clientHeight
      if (!alive || !w || !h || (width === w && height === h)) return
      width=w; height=h
      layout(w,h)
    }
    const observer = new win.ResizeObserver(apply)
    observer.observe(host)
    cleanups.push(() => observer.disconnect())
    apply()
  }
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  function playback(draw, speed) {
    let time = 0, last = 0, raf = 0, visible = true
    function allowed() {
      return alive && visible && !doc.hidden && !reduce.matches && speed !== 0
    }
    function run(now) {
      raf = 0
      if (!allowed()) return
      time += last ? Math.min(64,now-last) * speed / 1000 : 0
      last=now
      draw(time)
      raf=win.requestAnimationFrame(run)
    }
    function sync() {
      if (raf) win.cancelAnimationFrame(raf)
      last=raf=0
      if (alive) draw(reduce.matches ? 0 : time)
      if (allowed()) raf=win.requestAnimationFrame(run)
    }
    const io = new win.IntersectionObserver(entries => {
      visible=entries[entries.length-1].isIntersecting
      sync()
    })
    io.observe(host)
    listen(doc,'visibilitychange',sync)
    listen(reduce,'change',sync)
    cleanups.push(() => { io.disconnect(); win.cancelAnimationFrame(raf) })
    sync()
    return () => { if (alive) draw(reduce.matches ? 0 : time) }
  }
  host.style.backgroundColor = options.background
  host.style.setProperty('--rule',options.grid)
  host.setAttribute('role','group')
  host.setAttribute('aria-label',options.description || 'Logos')
  const lattice = create('div','lattice',host)
  lattice.style.opacity=num(options.gridOpacity,.5,0,1)
  const tiles=(options.marks || []).slice(0,40).map((mark,i)=>{
    const plate=create('div','plate',host)
    plate.style.backgroundColor=mark.color || options.tile
    plate.style.borderRadius=num(options.rounding,0,0,120)+'px'
    const img=picture(plate,mark.src,mark.name)
    const w=100*num(mark.size,options.markSize || .46,.04,1)+'%'
    img.style.width=w;img.style.height=w
    return {mark,plate,i,depth:.55+.45*((i*7+1)%5)/4}
  })
  let size=0,tx=0,ty=0,dx=0,dy=0
  const tilt=num(options.tilt,0,0,3)
  function layout(w,h){
    const tall=h>w*1.12
    size=Math.max(12,Math.min(w*(tall?.202:.121),h*(tall?.166:.284))*num(options.tileSize,1,.4,1.8))
    const step=clamp(size*.286*num(options.gridSize,1,.4,5),9,250)
    host.style.setProperty('--step',step+'px')
    for(const {plate,mark,i,depth} of tiles){
      const defaultX=num(mark.x,50,-40,140),defaultY=num(mark.y,50,-40,140)
      const x=tall ? num(mark.phoneX,defaultY,-40,140):defaultX
      const y=tall ? num(mark.phoneY,defaultX,-40,140):defaultY
      const s=size*(tall?.95:1)
      const opacity=clamp(num(options.shadowOpacity,.2,0,.98)*depth*100,0,100)
      const color='color-mix(in srgb, '+options.shadow+' '+opacity+'%, transparent)'
      Object.assign(plate.style,{
        width:s+'px',height:s+'px',left:(x*w/100-s/2)+'px',top:(y*h/100-s/2)+'px',
        boxShadow:(-.08*s)+'px '+(.29*s*depth)+'px '+(.38*s)+'px '+(-.024*s)+'px '+color
      })
    }
    refresh()
  }
  const speed=num(options.speed,0,0,6)
  function draw(t){
    dx+=(tx-dx)*.072
    dy+=(ty-dy)*.072
    for(const {plate,i,depth} of tiles) {
      const px=reduce.matches?0:dx*size*depth*.14*tilt
      const py=reduce.matches?0:dy*size*depth*.14*tilt
      const offset=speed&&!reduce.matches?Math.sin(i*1.73+t*1.62)*size*.038:0
      plate.style.transform='translate3d('+px+'px,'+(py+offset)+'px,0)'
    }
  }
  const refresh=playback(draw,speed || (tilt ? 1:0))
  observe(layout)
  listen(host,'pointermove',e=>{
    if (!tilt || reduce.matches || e.pointerType==='touch')return
    const box=host.getBoundingClientRect()
    tx=2*(e.clientX-box.left)/box.width-1
    ty=2*(e.clientY-box.top)/box.height-1
  })
  listen(host,'pointerleave',()=>{tx=ty=0})
  return dispose
}
