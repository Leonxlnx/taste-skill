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
  const host = create('div', 'baseline-sprite', root)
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
  function spriteSource(node, src, alt, cells, frames = 1) {
    const img = picture(node, src, '', 'art-original')
    const tile = create('canvas', 'art-frame', node)
    tile.setAttribute('role','img')
    tile.setAttribute('aria-label',alt || 'Illustration')
    img.hidden = true
    let previous = -1, pending = 0
    const render = (frame = 0) => {
      pending = frame
      if(!alive || !img.naturalWidth || previous === frame)return
      previous = frame
      const w = img.naturalWidth/frames, h = img.naturalHeight
      tile.width = Math.max(1,Math.min(w,Math.round(cells || w)))
      tile.height = Math.max(1,Math.round(h / w * tile.width))
      const context = tile.getContext('2d')
      context.imageSmoothingQuality='high'
      context.drawImage(img,frame*w,0,w,h,0,0,tile.width,tile.height)
      tile.style.opacity='1'
    }
    listen(img,'load',()=>render(pending))
    render()
    return {img,tile,render}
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
  const horizon = 100*num(options.baseline,.61,0,1)+'%'
  const floor = create('div','base',host)
  host.style.backgroundColor = options.above
  Object.assign(floor.style,{backgroundColor:options.below,top:horizon,
    borderTop:num(options.lineWidth,0,0,12)+'px solid '+options.line})
  const frames = Math.round(num(options.frames,1,1,100))
  const scene=source(options.sceneImage)?picture(host,options.sceneImage,'','art-scene'):null
  const {img,tile,render} = spriteSource(host,options.image,options.alt,Math.round(num(options.pixels,26,6,1024)),frames)
  const size=num(options.size,.17,.02,1)
  const foot=num(options.foot,.92,0,1)
  const flip=options.flip?-1:1
  const jump=num(options.hopHeight,0,0,2)
  const upper=num(options.baseline,.61,0,1)
  const available=jump?upper*98/Math.max(1,foot+jump):Math.max(14,upper*90)
  Object.assign(tile.style,{width:'min('+(size*100)+'cqw, '+available+'cqh)',top:horizon,left:'0'})
  const initial=num(options.position,.5,0,1),travel=num(options.speed,0,-1,1),rate=num(options.frameRate,8,0,30)
  let step = null, span = size
  function draw(t){
    if (step) {
      tile.style.translate=(100*step.position)+'cqw 0'
      tile.style.transform='translate(-50%,'+(-100*(foot+step.lift))+'%) scaleX('+flip+')'
      render(step.frame)
      return
    }
    // Hold on takeoff and contact frames. Move linearly in the air with constant
    // downward acceleration. The phase stays stable at every playback speed.
    let elapsed=t, lift=0
    if (jump && rate) {
      const period=frames>1?frames/rate:1/rate
      const loop=Math.floor(t/period), phase=t/period-loop
      const fly=clamp((phase-.22)/.51,0,1)
      lift=4*jump*fly*(1-fly)
      elapsed=(loop+fly)*period
    }
    const cycle=1+span, u=initial+span/2+travel*elapsed
    const left=((u%cycle+cycle)%cycle-span/2)*100
    tile.style.translate=left+'cqw 0'
    tile.style.transform='translate(-50%,'+(-100*(foot+lift))+'%) scaleX('+flip+')'
    render(Math.floor(t*rate)%frames)
  }
  const automated = travel || (frames>1 || jump) && rate
  const refresh = playback(draw, automated ? 1:0)
  // A point in the source image, not its bounding box, must sit on the
  // baseline. Fill both sides of that point, even when the crop goes tall.
  if (scene) {
    const row=num(options.sceneLine,upper,.02,.98)
    const focus=num(options.sceneX,.5,0,1)*100
    Object.assign(scene.style,{position:'absolute',top:horizon,left:focus+'%',
      height:'auto',maxWidth:'none',maxHeight:'none',opacity:'0',
      transform:'translate('+(-focus)+'%,'+(-100*row)+'%)'})
    const fit=(w,h)=>{
      if (!alive || !w || !h || !scene.naturalWidth || !scene.naturalHeight) return
      const ratio=scene.naturalWidth/scene.naturalHeight
      const full=Math.max(w, h*ratio*Math.max(upper/row,(1-upper)/(1-row)))
      scene.style.width=full+'px'
      scene.style.opacity='1'
      const aspect=img.naturalWidth ? img.naturalWidth/frames/img.naturalHeight : 1
      const width=Math.min(full*size,h*.99*aspect/Math.max(1,foot+jump))
      tile.style.width=width+'px'
      span=width/w
      refresh()
    }
    const layout=()=>fit(host.clientWidth,host.clientHeight)
    listen(img,'load',layout)
    listen(scene,'load',layout)
    const ro=new win.ResizeObserver(entries=>{
      const {width,height}=entries.at(-1).contentRect
      fit(width,height)
    })
    ro.observe(host)
    cleanups.push(()=>ro.disconnect())
    layout()
  }
  // Idle strips may be positioned from a scrubber or another element's progress.
  if (!automated) listen(root,'sprite:step',event=>{
    if(event.target!==root)return
    const v=event.detail
    step=v && typeof v==='object'?{
      frame:Math.round(num(v.frame,0,0,frames-1)),
      position:num(v.position,initial,0,1),
      lift:num(v.lift,0,-1,4)
    }:null
    refresh()
  })
  return dispose
}
