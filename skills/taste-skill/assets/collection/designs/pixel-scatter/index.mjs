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
  const host = create('div', 'pixel-scatter', root)
  function dispose() {
    if (!alive) return
    alive = false
    for (const release of cleanups.splice(0)) release()
    host.remove()
  }
  const surface = (parent = host) => {
    const canvas = create('canvas', 'surface', parent)
    canvas.setAttribute('aria-hidden','true')
    const ctx = canvas.getContext('2d')
    const fit = (w, h) => {
      const scale = Math.min(win.devicePixelRatio || 1, 2, 8192 / Math.max(1,w,h))
      const x = Math.max(1,Math.round(w*scale)), y = Math.max(1,Math.round(h*scale))
      if (canvas.width !== x || canvas.height !== y) { canvas.width=x; canvas.height=y }
      ctx.setTransform(scale,0,0,scale,0,0)
      ctx.clearRect(0,0,w,h)
    }
    return {canvas, ctx, fit}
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
  function randomFrom(seed) {
    let value = seed >>> 0
    return () => {
      value = (value + 0x6d2b79f5) >>> 0
      let x = Math.imul(value ^ (value >>> 15), value | 1)
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296
    }
  }
  host.setAttribute('aria-hidden','true')
  const {ctx,fit}=surface()
  const count=Math.floor(num(options.density,10,0,180))
  const colors=options.colors?.length ? options.colors : ['#c5c6e8']
  const strength=num(options.opacity,.44,0,1)
  let state=null
  function arrange(w,h){
    const rng=randomFrom(options.seed)
    const cell=Math.max(2,Math.round(Math.min(w,h)*.094*num(options.scale,1,.25,3.8)))
    const offX=Math.round(rng()*cell),offY=Math.round(rng()*cell)
    const halfW=num(options.clearWidth,.6,0,1)*w/2
    const halfH=num(options.clearHeight,.4,0,1)*h/2
    const pixels=[]
    for(let i=0;i<count*85&&pixels.length<count;i++){
      const x=Math.floor((rng()*w+offX)/cell)*cell-offX
      const y=Math.floor((rng()*h+offY)/cell)*cell-offY
      const pair=rng()<num(options.pairs,.25,0,1)
      const width=cell*(pair&&rng()>.5?2:1)
      const height=cell*(pair&&width===cell?2:1)
      if(x<w/2+halfW&&x+width>w/2-halfW&&y<h/2+halfH&&y+height>h/2-halfH)continue
      if(pixels.some(p=>x<p.x+p.width+cell*.5&&x+width+cell*.5>p.x&&y<p.y+p.height+cell*.5&&y+height+cell*.5>p.y))continue
      pixels.push({x,y,width,height,color:colors[Math.floor(rng()*colors.length)],alpha:.63+.37*rng(),offset:rng()*Math.PI*2})
    }
    state={w,h,pixels}
    refresh()
  }
  function draw(time){
    if(!state)return
    const {w,h,pixels}=state
    fit(w,h)
    ctx.fillStyle=options.paper;ctx.fillRect(0,0,w,h)
    for(const p of pixels){
      const pulse=time ? .69+.31*Math.cos(p.offset+time*1.65):1
      ctx.globalAlpha=strength*p.alpha*pulse
      ctx.fillStyle=p.color
      ctx.fillRect(p.x,p.y,p.width,p.height)
    }
    ctx.globalAlpha=1
  }
  const refresh=playback(draw,num(options.speed,0,0,6))
  observe(arrange)
  return dispose
}
