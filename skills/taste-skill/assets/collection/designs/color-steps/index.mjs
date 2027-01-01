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
  const host = create('div', 'color-steps', root)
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
  host.setAttribute('aria-hidden','true')
  const {ctx,fit}=surface()
  const n=Math.round(num(options.steps,6,2,100))
  const stops=options.colors?.length ? options.colors : ['#eff4ff','#28158e']
  const rgb=stops.map(color=>{
    if(!/^#[a-f0-9]{6}$/i.test(color))return null
    return [1,3,5].map(i=>parseInt(color.slice(i,i+2),16))
  })
  const palette=Array.from({length:n},(_,i)=>{
    const u=i/(n-1)*(stops.length-1)
    const a=Math.floor(u), b=Math.ceil(u)
    if(a===b||!rgb[a]||!rgb[b])return stops[Math.round(u)]
    return 'rgb('+rgb[a].map((c,k)=>Math.round(c+(u-a)*(rgb[b][k]-c))).join(',')+')'
  })
  if(options.reverse)palette.reverse()
  const initial=Math.round(num(options.offset,0,-100,100))
  let w=0,h=0,last=null
  function paint(time){
    const shift=((initial+Math.floor(time))%n+n)%n
    if(!w||last===shift)return
    last=shift
    fit(w,h)
    if(options.corner){
      // A single, pixel-snapped right angle for screens of any proportion.
      const W=ctx.canvas.width,H=ctx.canvas.height,side=Math.min(W,H)
      const reach=side*num(options.bandHeight,1,.02,1)
      const first=(side-reach)*num(options.align,1,0,1)
      ctx.setTransform(options.flipX?-1:1,0,0,options.flipY?-1:1,options.flipX?W:0,options.flipY?H:0)
      for(let i=0;i<n;i++){
        const d=Math.round(first+i*reach/n)
        ctx.fillStyle=palette[(i+shift)%n]
        ctx.fillRect(d,d,W-d,H-d)
      }
      return
    }
    const length=h*num(options.bandHeight,1,.02,1)
    const y0=(h-length)*num(options.align,1,0,1)
    for(let i=0;i<n;i++){
      const y=Math.round(y0+i*length/n)
      ctx.fillStyle=palette[(i+shift)%n]
      ctx.fillRect(0,y,w,Math.round(y0+(i+1)*length/n)-y)
    }
  }
  const refresh=playback(paint,num(options.speed,0,0,8))
  observe((width,height)=>{w=width;h=height;last=null;refresh()})
  return dispose
}
