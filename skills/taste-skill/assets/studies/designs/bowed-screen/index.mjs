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
  const stage = make('div', 'bowed-screen', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 1150) || 0)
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
  const shots=Array.isArray(options.frames) ? options.frames : []
  stage.style.setProperty('--ink', options.ink || '#282315')
  stage.style.setProperty('--paper', options.paper || '#f1efdf')
  stage.style.setProperty('--tint', options.tint || '#d07843')
  const scroller=make('div','fill scroller',stage)
  const display=make('div','display',scroller)
  const view=make('button','view',display)
  const canvas=make('canvas','fill output',display)
  canvas.setAttribute('aria-hidden','true')
  const ctx=canvas.getContext('2d')
  const buffer=doc.createElement('canvas')
  const pass=buffer.getContext('2d')
  const row=make('div','numbers',display)
  const gallery=make('div','gallery',scroller)
  const header=make('div','header',stage)
  make('h2','heading',header,options.heading)
  const label=make('div','title',header)
  const change=make('button','change',header)
  const cards=[],numbers=[]
  let current=0
  const images=shots.map((shot,i)=>{
    const image=picture(view,shot.image,shot.title)
    const number=make('button','number',row,String(i+1).padStart(2,'0'))
    number.setAttribute('aria-label',shot.title)
    const card=make('button','shot',gallery)
    picture(card,shot.image,shot.title)
    listen(number,'click',()=>select(i))
    listen(card,'click',()=>{
      select(i)
      scroller.scrollTo({top:0,behavior:reduce.matches?'auto':'smooth'})
      view.focus({preventScroll:true})
    })
    listen(image,'load',()=>draw(progress))
    cards.push(card);numbers.push(number)
    return image
  })
  function select(index){
    if(!shots.length)return
    current=(index+shots.length)%shots.length
    label.textContent=shots[current].title
    images.forEach((element,i)=>{
      element.hidden=i!==current
      for(const button of [cards[i],numbers[i]]) button.setAttribute('aria-pressed',String(i===current))
    })
    draw(progress)
  }
  function toggle() {
    scroller.scrollTop=0
    if(row.contains(doc.activeElement) || gallery.contains(doc.activeElement))view.focus({preventScroll:true})
    go(1-target)
  }
  listen(view,'click',toggle)
  listen(change,'click',toggle)
  listen(stage,'keydown',e=>{
    if(e.key==='Escape' && target)toggle()
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      select(current+(e.key==='ArrowRight'?1:-1))
    }
  })
  select(0)
  function draw(p) {
    const w=display.clientWidth,h=display.clientHeight
    const image=images[current]
    change.hidden=!image
    view.hidden=!image
    if(!w||!h||!image)return
    const mobile=w/h<.91
    const t=ease(p)
    const width=w*((mobile?.84:.54)+(mobile?.16:.46)*t)
    const rest=Math.min(h*.63,(mobile?.84:.54)*w*(mobile?1.12:.5625))
    const height=rest+(h-rest)*t
    const cx=w/2,cy=h*(.47+.03*t)
    const left=cx-width*.5,top=cy-height*.5
    Object.assign(view.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
    const action=target ? options.collapse || 'Back' : options.expand || 'Expand'
    view.setAttribute('aria-label',action+' · '+shots[current].title)
    view.setAttribute('aria-expanded',String(!!target))
    change.textContent=action+(target ? ' ↙' : ' ↗')
    row.style.top=(top+height+6)+'px'
    row.style.width=width+'px'
    row.style.opacity=String(1-ease(p/.25))
    row.hidden=p>.25
    row.inert=!!target
    gallery.hidden=p!==1
    scroller.style.overflowY=p===1?'auto':'hidden'
    stage.dataset.open=String(p>.68)
    canvas.hidden=!p || p===1 || !image.naturalWidth
    view.classList.toggle('warping',!canvas.hidden)
    image.style.visibility=canvas.hidden?'visible':'hidden'
    if(canvas.hidden)return
    const sample=Math.min(1.35,1550/Math.max(w,h))
    const W=Math.round(w*sample), H=Math.round(h*sample)
    if(W<1||H<1)return
    if(canvas.width!==W||canvas.height!==H) {
      canvas.width=buffer.width=W
      canvas.height=buffer.height=H
    }
    const a=width*sample,b=height*sample,x=left*sample,y=top*sample
    const scale=Math.max(a/image.naturalWidth,b/image.naturalHeight)
    const sourceWidth=a/scale,sourceHeight=b/scale
    const sx=(image.naturalWidth-sourceWidth)/2,sy=(image.naturalHeight-sourceHeight)/2
    const bow=Math.sin(Math.PI*p)*(target ? .058 : -.054)
    // Horizontal scan lines stretch at the center. A vertical pass then
    // bends the top and bottom, including the already-warped side edges.
    pass.clearRect(0,0,W,H)
    ctx.clearRect(0,0,W,H)
    for(let v=0;v<b;v+=2) {
      const strip=Math.min(2,b-v)
      const curve=bow*(.44-(2*v/b-1)**2)
      const shift=curve*a*.64
      pass.drawImage(image,sx,sy+v/scale,sourceWidth,strip/scale,x-shift,y+v,a+2*shift,strip+.42)
    }
    for(let u=0;u<W;u+=2){
      const curve=bow*(.44-((u-W*.5)*2/a)**2)
      const shift=b*.46*curve
      ctx.drawImage(buffer,u,y,2,b,u,y-shift,2,b+2*shift)
    }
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
