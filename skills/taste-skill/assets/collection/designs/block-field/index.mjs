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
  const host = create('div', 'block-field', root)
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
  const {ctx,fit} = surface()
  const colors=options.colors?.length ? options.colors : ['#178b85']
  const shapes=(options.shapes||[]).filter(s=>typeof s==='string' && /^[0-9]+(\/[0-9]+)*$/.test(s) && /[1-9]/.test(s)).slice(0,40)
  if(!shapes.length)shapes.push('111/010')
  const masks=shapes.map(str=>str.split('/').slice(0,9).map(row=>row.slice(0,9)))
  const scale=num(options.scale,1,.25,5)
  let state,previous=''
  function layout(w,h) {
    const rng=randomFrom(options.seed)
    const preferred=Math.round(num(options.columns,23,6,150)/scale)
    const cols=clamp(Math.max(preferred,Math.ceil(w*3/h)),5,300)
    const cell=w/cols
    const rows=Math.max(2,Math.ceil(h/cell))
    const count=Math.floor(num(options.clusters,5,1,24))
    const top=Math.max(0,Math.floor(num(options.quiet,.3,0,.96)*h))
    const available=Math.max(0,Math.floor((h-top)/cell+1e-6))
    const clusters=[]
    let cursor=0
    const group=Math.min(count,Math.max(1,Math.floor(cols/3)))
    const order=masks.slice()
    for (let n=order.length-1;n>0;n--){
      const k=Math.floor(rng()*(n+1))
      const a=order[k]; order[k]=order[n];order[n]=a
    }
    for (let i=0;i<group;i++){
      const mask=order[i%order.length]
      const max=Math.max(...mask.map(row=>row.length))
      const start=Math.floor(i*cols/group),end=Math.floor((i+1)*cols/group)
      const col=Math.max(cursor,start+Math.floor(Math.max(0,end-start-max+1)*rng()))
      if(col>=cols)break
      const floor=i%3===1?Math.floor(rng()*Math.max(1,available*.15)):0
      const range=Math.max(0,available-mask.length-floor)
      const height=range>0 && i===Math.floor(group*.62)?Math.max(1,Math.floor(range*.9)):0
      clusters.push({mask,col,floor,range,height,color:colors[i%colors.length],phase:(i+.3+rng()*.52)/group})
      cursor=col+max+1
    }
    state={w,h,cell,cols,rows,clusters,top}
    previous=''
    render()
  }
  function draw(time){
    if (!state)return
    const {w,h,cell,cols,rows,clusters}=state
    const lifts=clusters.map(c=>{
      if(!time && (!options.speed || reduce.matches))return c.height
      const phase=(time/2+c.phase)%1
      return phase<.41?Math.round(c.range*(1-(phase/.41)**1.4)):0
    })
    const key=lifts.join(',')
    if(key===previous)return
    previous=key
    fit(w,h)
    ctx.fillStyle=options.paper;ctx.fillRect(0,0,w,h)
    ctx.strokeStyle=options.rule;ctx.lineWidth=1;ctx.beginPath()
    for(let i=0;i<=cols;i++){
      const x=Math.floor(i*cell)+.5
      ctx.moveTo(x,0);ctx.lineTo(x,h)
    }
    for(let j=0;j<=rows;j++){
      const y=Math.floor(h-j*cell)-.5
      ctx.moveTo(0,y);ctx.lineTo(w,y)
    }
    ctx.globalAlpha=num(options.gridOpacity,.5,0,1);ctx.stroke()
    ctx.globalAlpha=num(options.opacity,1,0,1)
    clusters.forEach(({mask,col,floor,color,range},n)=>{
      ctx.fillStyle=color
      const base=h-(floor+lifts[n]+mask.length)*cell
      for(let y=0;y<mask.length;y++)for(let x=0;x<mask[y].length;x++){
        const digit=Number(mask[y][x])
        if(!digit)continue
        ctx.fillStyle=digit===1?color:colors[(digit-1)%colors.length]
        const l=Math.round((col+x)*cell),r=Math.round((col+x+1)*cell)
        const t=Math.round(base+y*cell),b=Math.round(base+(y+1)*cell)
        if(t<state.top)continue
        ctx.fillRect(l+.6,t+.6,Math.max(1,r-l-1.2),Math.max(1,b-t-1.2))
      }
    })
    ctx.globalAlpha=1
  }
  const render=playback(draw,num(options.speed,0,0,4))
  observe(layout)
  return dispose
}
