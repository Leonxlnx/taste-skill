export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const listeners = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, {signal:listeners.signal})
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  function make(tag, name, parent, text) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  function picture(parent, path, alt = '') {
    const img = make('img', 'photo', parent)
    img.alt = alt
    img.draggable = false
    if (typeof path === 'string' && path.trim()) {
      try {
        const url = new win.URL(path, doc.baseURI)
        if ((url.origin === win.location.origin && ['http:', 'https:', 'file:', 'blob:'].includes(url.protocol)) ||
            /^data:image\/(?:png|webp|jpeg|gif|avif);base64,/i.test(path)) img.src = url.href
      } catch { /* Leave the fallback color in place for invalid paths. */ }
    }
    return img
  }
  const stage = make('div', 'night-inspection', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 1080) || 0)
  function tick(now) {
    frame = 0
    const step = reduce.matches || !duration ? 1 : Math.max(0, now - last) / duration
    last = now
    progress = target > progress ? Math.min(target, progress + step) : Math.max(target, progress - step)
    draw(progress)
    if (progress !== target) frame = win.requestAnimationFrame(tick)
  }
  function go(to) {
    target = to
    if (frame) win.cancelAnimationFrame(frame)
    last = win.performance.now()
    tick(last)
  }
  const diameter=Math.max(15,Math.min(76,Number(options.diameter)||37))
  const zoom=Math.max(1,Math.min(5,Number(options.magnification)||1.75))
  stage.style.setProperty('--ink', options.ink || '#18262c')
  stage.style.setProperty('--paper', options.paper || '#f8f2e6')
  stage.style.setProperty('--light', options.light || '#ffb969')
  const field=make('div','fill field',stage)
  const plate=make('div','fill plate',field)
  const day=make('div','fill daylight',plate)
  picture(day,options.image,options.description)
  const night=make('div','fill night',plate)
  picture(night,options.image)
  const light=make('div','fill light',plate)
  picture(light,options.image)
  const lens=make('button','lens',field)
  lens.setAttribute('aria-label',(options.lens || 'Move lens')+' · ← ↑ → ↓')
  const enlarged=make('span','enlarged',lens)
  const detail=make('span','fill detail',enlarged)
  picture(detail,options.image)
  const torch=make('span','fill torch',enlarged)
  picture(torch,options.image)
  const toggle=make('button','toggle',stage)
  let x=.53,y=.61
  function place(){
    const w=field.clientWidth,h=field.clientHeight
    const d=Math.min(w,h)*diameter/100
    const u=x*w,v=y*h
    Object.assign(lens.style,{left:u+'px',top:v+'px',width:d+'px',height:d+'px'})
    Object.assign(enlarged.style,{width:w*zoom+'px',height:h*zoom+'px',left:(d*.5-u*zoom)+'px',top:(d*.5-v*zoom)+'px'})
    plate.style.setProperty('--x',u+'px')
    plate.style.setProperty('--y',v+'px')
    plate.style.setProperty('--d',d+'px')
  }
  function position(e) {
    const b=field.getBoundingClientRect()
    if(!b.width||!b.height)return
    x=clamp((e.clientX-b.left)/b.width)
    y=clamp((e.clientY-b.top)/b.height)
    place()
  }
  listen(field,'pointerdown',e=>{
    if(!e.isPrimary)return
    if(field.setPointerCapture)field.setPointerCapture(e.pointerId)
    position(e)
  })
  listen(field,'pointermove',e=>{ if(e.isPrimary && (e.pointerType==='mouse' || e.buttons))position(e) })
  listen(lens,'click',e=>{if(!e.detail)go(1-target)})
  listen(lens,'keydown',e=>{
    const distance=e.shiftKey?.14:.042
    const direction={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if(!direction)return
    e.preventDefault()
    x=clamp(x+direction[0]*distance)
    y=clamp(y+direction[1]*distance)
    place()
  })
  listen(toggle,'click',()=>go(1-target))
  listen(stage,'keydown',e=>{if(e.key==='Escape')go(0)})
  function draw(p) {
    const t=ease(p)
    night.style.opacity=String(t)
    light.style.opacity=String(ease((p-.27)/.69))
    torch.style.opacity=String(ease((p-.14)/.82))
    plate.style.setProperty('--power',(.82+1.4*ease(p))+'')
    lens.style.setProperty('--beam',t)
    field.dataset.dark=String(p>.52)
    toggle.setAttribute('aria-pressed',String(!!target))
    toggle.textContent=target ? options.day || 'Day' : options.night || 'Night'
    stage.dataset.dark=String(p>.52)
    place()
  }
  const resize = new win.ResizeObserver(() => draw(progress))
  resize.observe(stage)
  draw(progress)
  return () => {
    listeners.abort()
    resize.disconnect()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
