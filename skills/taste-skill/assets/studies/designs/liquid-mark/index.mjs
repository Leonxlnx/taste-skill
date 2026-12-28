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
  const stage = make('div', 'liquid-mark', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 1.55))) * 100 + '%'
  const scene = make('div', 'scene', track)
  const photos=Array.isArray(options.photos)?options.photos:[]
  stage.style.setProperty('--ink', options.ink || '#f6f7ed')
  stage.style.setProperty('--paper', options.paper || '#171715')
  const cover=make('div','fill cover',scene)
  const upper=photos[0] || {}, lower=photos.at(-1) || upper
  const still=picture(cover,upper.image,upper.alt)
  const second=photos.length>2 ? picture(cover,photos[1].image,photos[1].alt) : null
  const bead=make('canvas','bead',scene)
  bead.setAttribute('aria-hidden','true')
  const ctx=bead.getContext('2d')
  const headline=make('h2','word',scene,options.heading)
  const note=make('div','note',scene,options.intro)
  const next=make('div','fill next',scene)
  const photo=picture(next,lower.image,lower.alt)
  make('h2','word',next,options.next)
  make('div','note',next,options.ending)
  let x=.5
  listen(reader,'pointermove',event=>{
    if(event.pointerType!=='mouse'||reduce.matches)return
    const box=reader.getBoundingClientRect()
    x=clamp((event.clientX-box.left)/Math.max(1,box.width))
    queue()
  })
  listen(reader,'pointerleave',()=>{x=.5;queue()})
  function puddle(edge) {
    const w=scene.clientWidth,h=scene.clientHeight,r=Math.min(w*.074,h*.057)
    if(!r)return
    const d=(edge*h-h*.515)/r
    bead.hidden=d<-1.65
    if(bead.hidden)return
    const scale=Math.min(2,win.devicePixelRatio || 1)
    const size=Math.max(1,Math.round(r*6*scale))
    if(bead.width!==size||bead.height!==size){bead.width=size;bead.height=size}
    bead.style.width=bead.style.height=r*6+'px'
    bead.style.left=100*x+'%'
    const radius=.98*(1-ease((1.75-d)/2.9))
    const join=ease((2.29-d)/1.44)
    const height=join*(1.15-.53*join)*(1-ease((.22-d)/1.72))
    ctx.setTransform(size/6,0,0,size/6,size/2,size/2)
    ctx.clearRect(-3,-3,6,6)
    ctx.fillStyle=options.ink || '#f6f7ed'
    ctx.beginPath()
    ctx.rect(-3,-3,6,Math.max(0,3+d))
    ctx.save()
    ctx.clip()
    ctx.beginPath()
    ctx.arc(0,0,radius,0,2*Math.PI)
    ctx.fill()
    if(join>0) {
      // Curve the landing edge up to a narrow neck, then let it flatten.
      const reach=2.94*join
      const peak=d-height
      ctx.beginPath()
      ctx.moveTo(-reach,d)
      ctx.bezierCurveTo(-reach*.27,d-height*.045,-.38,peak,0,peak)
      ctx.bezierCurveTo(.38,peak,reach*.27,d-height*.045,reach,d)
      ctx.closePath();ctx.fill()
      if(d>0 && radius>.055) {
        const neck=Math.min(radius*.92,.29*join)
        ctx.beginPath()
        ctx.moveTo(-neck*1.14,0)
        ctx.bezierCurveTo(-neck,.47*d,-neck*.23,.79*d,-neck*2.7,d)
        ctx.lineTo(neck*2.7,d)
        ctx.bezierCurveTo(neck*.23,.79*d,neck,.47*d,neck*1.14,0)
        ctx.fill()
      }
    }
    ctx.restore()
  }
  function draw(scroll){
    const p=reduce.matches?(scroll<.48?0:1):scroll
    const drop=ease((p-.042)/.735)
    const f=ease((p-.244)/.756)
    cover.style.transform='translateY('+(-100*drop)+'%)'
    still.style.transform='translateY('+(drop*32)+'%) scale('+(1.04+drop*.11)+')'
    if(second) {
      second.style.transform='translateY('+(drop*23)+'%) scale('+(1.09-.09*drop)+')'
      second.style.opacity=String(ease((p-.085)/.21))
    }
    note.style.opacity=String(1-ease(p/.32))
    headline.style.transform='translateY('+(-109*drop)+'cqh)'
    headline.style.opacity=String(1-ease((drop-.63)/.32))
    next.style.transform='translateY('+((1-f)*112)+'%)'
    photo.style.transform='scale('+(1+.125*(1-f))+')'
    puddle(1-drop)
  }
  let frame = 0
  function redraw() {
    frame = 0
    const p = clamp(reader.scrollTop / Math.max(1,reader.scrollHeight - reader.clientHeight))
    draw(p)
  }
  function queue() {
    if (!frame) frame = win.requestAnimationFrame(redraw)
  }
  listen(reader, 'scroll', queue)
  listen(reduce, 'change', queue)
  const resize = new win.ResizeObserver(queue)
  resize.observe(stage)
  draw(0)
  return () => {
    resize.disconnect()
    listeners.abort()
    if (frame) win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
