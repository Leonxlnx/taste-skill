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
  const host = create('div', 'integration-orbit', root)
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
  const pool=(options.items || []).filter(t=>t?.src).slice(0,32)
  const orbit=create('div','circle',host)
  host.setAttribute('role','group')
  host.setAttribute('aria-label',options.center?.name || 'Integrations')
  host.style.backgroundColor=options.background
  host.style.setProperty('--mono',num(options.desaturate,1,0,1))
  host.style.setProperty('--dim',num(options.opacity,.28,0,1))
  const hub=create('div','hub',orbit)
  const center=options.center || pool[0] || {name:'',src:''}
  const hubImage=picture(hub,center.src,center.name)
  const radius=num(options.diameter,.7,.36,.91)*.5
  const side=Math.min(num(options.iconSize,.1,.036,.3),.95-radius*2,2*radius*Math.sin(Math.PI/Math.max(3,pool.length))*.76)
  hub.style.width=hub.style.height=Math.min(num(options.centerSize,.24,.05,.6),radius*1.72-side)*100+'%'
  let selected=-1, pause=false, elapsed=0, previous=0
  function select(index){
    selected=selected===index?-1:index
    const model=pool[selected] || center
    hubImage.alt=model.name
    hubImage.src=source(model.src)
    if(!reduce.matches)hubImage.animate([{opacity:.12,transform:'scale(.72)'},{opacity:1,transform:'scale(1)'}],{duration:280,easing:'cubic-bezier(.2,.82,.22,1)'})
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)))
    options.onSelect?.(pool[selected] || null)
  }
  const buttons=pool.map((item,i)=>{
    const node=create(options.interactive?'button':'div','satellite',orbit)
    node.style.width=node.style.height=side*100+'%'
    picture(node,item.src,options.interactive?'':item.name)
    if(options.interactive){
      node.type='button'
      node.setAttribute('aria-label',item.name)
      node.setAttribute('aria-pressed','false')
      listen(node,'click',()=>select(i))
      listen(node,'keydown',event=>{
        if(event.key==='Escape'){select(-1);return}
        const d=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1})[event.key]
        if(!d)return
        event.preventDefault()
        buttons[(i+d+pool.length)%pool.length].focus({preventScroll:true})
      })
    }
    return node
  })
  const phase=(num(options.phase,0,-360,360)-90)*Math.PI/180
  const speed=num(options.speed,0,-16,16)
  function draw(t){
    if (!pause && !orbit.contains(doc.activeElement)) elapsed+=t-previous
    previous=t
    const phi=phase+Math.PI*(reduce.matches?0:elapsed)/30
    buttons.forEach((node,i)=>{
      const theta=phi+i*2*Math.PI/buttons.length
      node.style.left=(50+radius*100*Math.cos(theta))+'%'
      node.style.top=(50+radius*100*Math.sin(theta))+'%'
    })
  }
  playback(draw,speed)
  observe((w,h)=>{orbit.style.width=orbit.style.height=Math.min(w,h)+'px'})
  listen(orbit,'pointerenter',e=>{if(e.pointerType!=='touch')pause=true})
  listen(orbit,'pointerleave',()=>{pause=false})
  return dispose
}
