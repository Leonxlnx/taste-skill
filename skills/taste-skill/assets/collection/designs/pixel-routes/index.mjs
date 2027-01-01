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
  const host = create('div', 'pixel-routes', root)
  if (typeof options.font==='string' && options.font.length<=120) host.style.fontFamily=options.font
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
  host.style.backgroundColor = options.background || '#0f1422'
  host.style.setProperty('--ink', options.text || '#ffffff')
  host.setAttribute('role','group')
  host.setAttribute('aria-label',options.alt || options.label || 'Connections')
  const {ctx,fit} = surface()
  const caption = create('div','caption',host,options.label)
  caption.style.fontWeight=String(num(options.fontWeight,450,100,900))
  const art = picture(host, options.image, '', 'reference')
  const px = doc.createElement('canvas'), pc = px.getContext('2d')
  const cells = Math.round(num(options.resolution, 25, 8, 96))
  px.width=px.height=cells
  let copied = false
  function cache() {
    if (copied || !art.naturalWidth) return
    const scale=(cells-2)/Math.max(art.naturalWidth, art.naturalHeight)
    const w=art.naturalWidth*scale, h=art.naturalHeight*scale
    pc.imageSmoothingQuality='high'
    pc.drawImage(art,(cells-w)/2,(cells-h)/2,w,h)
    copied=true
  }
  const banks = ['inputs','outputs'].map(key => (options[key] || []).slice(0,7))
  const nodes = []
  let chosen=null, hover=null, state=null
  function highlight() {
    const active=hover || chosen
    for (const e of nodes) {
      e.button.classList.toggle('faint',!!active && e!==active)
      if (options.interactive) e.button.setAttribute('aria-pressed',String(e===chosen))
    }
    caption.textContent=active?.node.title || options.label || ''
    refresh()
  }
  for (let b=0;b<2;b++) banks[b].forEach((node,i)=>{
    const button=create(options.interactive?'button':'div','endpoint',host)
    button.style.backgroundColor=node.color
    picture(button,node.src,options.interactive?'':node.title,node.preserveColor?'':'invert')
    const entry={button,node,b,i}
    nodes.push(entry)
    if (!options.interactive) return
    button.type='button'
    button.setAttribute('aria-label',node.title)
    button.setAttribute('aria-pressed','false')
    listen(button,'pointerenter',e=>{ if(e.pointerType!=='touch'){ hover=entry;highlight() } })
    listen(button,'pointerleave',()=>{ hover=null;highlight() })
    listen(button,'focus',()=>{ if(button.matches(':focus-visible')){ hover=entry; highlight() } })
    listen(button,'blur',()=>{ hover=null;highlight() })
    listen(button,'click',()=>{
      chosen=chosen===entry?null:entry
      hover=null
      highlight()
      options.onSelect?.(chosen?.node || null,chosen?(b?'outputs':'inputs'):null)
    })
  })
  listen(host,'keydown',e=>{ if (e.key==='Escape') { chosen=hover=null;highlight(); options.onSelect?.(null,null) } })
  function layout(w,h) {
    const tall=h>w*1.04
    const long=tall?h:w, cross=tall?w:h
    const span=Math.min(long*.94,cross*3.58)
    const size=Math.max(24,Math.min(span*.253,cross*.65)*num(options.scale,1,.6,1.22))
    const rowGap=Math.min(cross*.84,Math.min(cross*.68,span*.224)*num(options.bankSpacing,1,.6,1.3))
    const mid=[w/2,h/2-(tall?0:size*.03)]
    const point=(u,v)=>tall?[mid[0]+v,mid[1]+u]:[mid[0]+u,mid[1]+v]
    const letter=clamp(size*.079,9,20)
    const base=mid[1]+size*.567
    Object.assign(caption.style,{left:mid[0]+'px',top:base+'px',maxWidth:size*1.12+'px',fontSize:letter+'px'})
    for(const entry of nodes) {
      const {b,i,button}=entry, n=banks[b].length, sign=b?1:-1
      const lane=n===1?0:i/(n-1)-.5
      const gap=Math.min(rowGap,Math.max(0,cross-size*.31))
      const weight=num(options.endpointSize,1,.62,1.4)
      const block=Math.max(9,Math.min(gap/Math.max(1,n-1)*.84,span*.066*weight))
      const lift=tall&&b ? letter*1.8:0
      const near=size*.65+lift
      const far=span*.497
      const knot=Math.min(far*.83,near+(far-near)*(num(options.elbow,.24,.055,.35)+Math.abs(lane)*.08))
      const p=point(sign*(near+(far-near)*(.61+((i+b)%2?.5:-.5)*num(options.stagger,.33,0,.39))),lane*gap)
      Object.assign(button.style,{width:block+'px',height:block+'px',left:p[0]+'px',top:p[1]+'px'})
      const points=[[near,lane*size*num(options.hubPortSpread,.29,.12,.87)],[knot,lane*size*num(options.hubPortSpread,.29,.12,.87)],[knot,lane*gap],[far,lane*gap]].map(([x,y])=>point(sign*x,y))
      entry.points=points
      entry.lengths=points.slice(1).map(([x,y],j)=>Math.hypot(x-points[j][0],y-points[j][1]))
      entry.total=entry.lengths.reduce((sum,n)=>sum+n,0)
    }
    state={w,h,mid,size}
    refresh()
  }
  function frame(t) {
    if(!state)return
    const {w,h,mid:[x,y],size:r}=state
    fit(w,h)
    const active=hover || chosen
    const step=Math.max(1,r*.012)
    const square=([cx,cy],size)=>ctx.fillRect(cx-size/2,cy-size/2,size,size)
    for (let k=0;k<nodes.length;k++) {
      const e=nodes[k],on=active===e
      const {points,lengths,total}=e
      ctx.globalAlpha=active&&!on?.28:1
      ctx.lineWidth=Math.max(.72,r*.0052*num(options.lineWeight,1,.5,3))
      ctx.setLineDash(options.dash===0?[]:[step*.66,step*1.37*num(options.dash,1,.25,3)])
      ctx.strokeStyle=on ? options.signal : options.line
      ctx.beginPath()
      for(const [a,b] of points)ctx.lineTo(a,b)
      ctx.stroke();ctx.setLineDash([])
      ctx.fillStyle=options.signal
      square(points[0],step*1.9)
      let s=((t*.31+k*.348+.32)%1)
      let dist=(e.b?s:1-s)*total
      for(let j=0;j<lengths.length;j++){
        const d=lengths[j]
        if (d>0 && dist<=d) {
          const u=dist/d
          square(points[j].map((p,l)=>p+(points[j+1][l]-p)*u),step*(on?3.1:2.1))
          break
        }
        dist-=d
      }
    }
    ctx.globalAlpha=1
    ctx.fillStyle=options.panel;ctx.strokeStyle=options.line
    ctx.fillRect(x-r/2,y-r/2,r,r);ctx.lineWidth=1;ctx.strokeRect(x-r/2,y-r/2,r,r)
    cache()
    const area=r*.9, left=x-area/2, top=y-area/2
    ctx.imageSmoothingEnabled=false
    ctx.drawImage(px,left,top,area,area)
    ctx.beginPath()
    for(let i=0;i<=cells;i++){
      const delta=area*i/cells
      ctx.moveTo(left+delta,top);ctx.lineTo(left+delta,top+area)
      ctx.moveTo(left,top+delta);ctx.lineTo(left+area,top+delta)
    }
    ctx.lineWidth=clamp(area/cells*.085,.44,1)
    ctx.strokeStyle=options.grid;ctx.globalAlpha=.77;ctx.stroke()
    ctx.globalAlpha=1
  }
  const refresh=playback(frame,num(options.speed,1,0,6))
  observe(layout)
  listen(art,'load',refresh)
  return dispose
}
