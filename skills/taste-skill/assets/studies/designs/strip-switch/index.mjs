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
  const stage = make('div', 'strip-switch', root)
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
  const items = Array.isArray(options.frames) ? options.frames : []
  stage.style.setProperty('--ink', options.ink || '#a7fff5')
  stage.style.setProperty('--paper', options.paper || '#071127')
  stage.style.setProperty('--tag', options.tag || '#f5f2d8')
  const reel = make('div','fill reel',stage)
  const index = make('div','fill index',stage)
  const ticket = make('div','ticket',stage)
  make('h2','heading',ticket,options.heading)
  if (options.subtitle) make('div','subtitle',ticket,options.subtitle)
  const toggle = make('button','switch',ticket)
  const caption = make('p','caption',stage)
  caption.setAttribute('aria-live','polite')
  const previous = make('button','previous',stage,'←')
  const next = make('button','next',stage,'→')
  previous.setAttribute('aria-label',options.previous || 'Previous')
  next.setAttribute('aria-label',options.next || 'Next')
  let selected=0, slide=0, begin=0, from=0, delta=0, pointer
  const n=items.length
  const number = i=>String(i+1).padStart(2,'0')
  const rows = []
  const frames = items.map((item,i)=>{
    const image=make('button','frame',reel)
    picture(image,item.image,item.title)
    const row=make('button','entry',index)
    make('span','name',row,item.title)
    make('span','tone',row,item.tone)
    make('span','no',row,number(i))
    rows.push(row)
    listen(row,'click',()=>select(i))
    listen(image,'click',e=>{
      if(pointer?.swiped && e.detail){ pointer=null;return }
      if(!target){changeView(1);return}
      if(i!==selected) select(i)
      changeView(0)
    })
    return image
  })
  function update() {
    toggle.textContent=target ? ('↗ '+(options.full || 'Single image')) : ('⊞ '+(options.strip || 'Contact sheet'))
    toggle.setAttribute('aria-pressed',String(!!target))
    caption.textContent=items[selected]?.title || ''
    rows.forEach((row,i)=>{
      row.setAttribute('aria-pressed',String(i===selected))
      frames[i].setAttribute('aria-label',(target ? options.full || 'View' : options.strip || 'Contact sheet')+' · '+items[i].title)
    })
  }
  function changeView(nextView) {
    if(!n)return
    if(reel.contains(doc.activeElement) || index.contains(doc.activeElement)) toggle.focus({preventScroll:true})
    go(nextView)
    update()
  }
  function nearest(x) {
    return n ? (x+n*Math.round(-x/n)) : 0
  }
  function offset(now) {
    return delta*(1-ease((now-begin)/390))
  }
  function move(now) {
    slide=0
    from=offset(now)
    draw(progress)
    if(from)slide=win.requestAnimationFrame(move)
  }
  function select(index) {
    if(!n)return
    const to=((index%n)+n)%n
    if(slide)win.cancelAnimationFrame(slide)
    const step=nearest(to-selected)
    delta=reduce.matches ? 0 : nearest(from+step)
    begin=win.performance.now()
    selected=to
    update()
    move(begin)
  }
  listen(previous,'click',()=>select(selected-1))
  listen(next,'click',()=>select(selected+1))
  listen(toggle,'click',()=>changeView(1-target))
  listen(stage,'keydown',e=>{
    if(e.key==='Escape')changeView(0)
    if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault()
      if(reel.contains(doc.activeElement)) toggle.focus({preventScroll:true})
      select(selected+(e.key==='ArrowRight'?1:-1))
    }
  })
  listen(reel,'pointerdown',e=>{ pointer={x:e.clientX,y:e.clientY,swiped:false} })
  listen(reel,'pointerup',e=>{
    if(!pointer)return
    const dx=e.clientX-pointer.x
    if(Math.abs(dx)>Math.max(28,Math.abs(e.clientY-pointer.y))) {
      pointer.swiped=true
      select(selected+(dx<0?1:-1))
    }
  })
  listen(reel,'pointercancel',()=>{pointer=null})
  previous.hidden=next.hidden=n<2
  toggle.hidden=!n
  update()
  function draw(p) {
    const mobile=stage.clientWidth < 640
    const t=ease(p)
    const w=100-(mobile ? 37 : 66.92)*t
    const h=100-((mobile ? 77 : 68)*ease(p/.93))
    const gap=t*(mobile?1.4:.38)
    index.inert=!!target
    index.hidden=p>=.48
    index.style.opacity=String(1-ease(p/.48))
    index.style.transform='translateY('+(-9*ease(p/.48))+'%)'
    caption.style.opacity=String(ease((p-.45)/.55))
    frames.forEach((frame,i)=>{
      const x=nearest(i-selected+from)
      frame.hidden=Math.abs(x)>2.35
      frame.tabIndex=(target && Math.abs(x)<1.1) ? 0 : -1
      frame.style.width=w+'%'
      frame.style.height=h+'%'
      frame.style.left=(50-w/2+x*(w+gap))+'%'
      frame.style.top=(50-h/2+(mobile ? 2 : 0)*t)+'%'
      frame.firstElementChild.style.transform='scale('+(1+.12*Math.sin(Math.PI*t)+.06*Math.abs(from))+')'
    })
  }
  const resize = new win.ResizeObserver(() => draw(progress))
  resize.observe(stage)
  draw(progress)
  return () => {
    listeners.abort()
    resize.disconnect()
    if (frame) win.cancelAnimationFrame(frame)
    if (slide) win.cancelAnimationFrame(slide)
    stage.remove()
  }
}
