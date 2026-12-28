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
  const stage = make('div', 'gallery-unfold', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 1590) || 0)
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
  const photos=Array.isArray(options.photos) ? options.photos : []
  stage.style.setProperty('--ink', options.ink || '#182f2c')
  stage.style.setProperty('--paper', options.paper || '#d7e8df')
  const cover=make('div','fill cover',stage)
  const left=make('span','left',cover,options.title?.[0])
  const right=make('span','right',cover,options.title?.[1])
  const summary=make('p','summary',cover,options.summary)
  const listing=make('div','fill listing',stage)
  const caption=make('p','caption',stage)
  const controls=make('div','controls',stage)
  const open=make('button','open',controls)
  const close=make('button','close',controls)
  let current=Math.min(photos.length-1,Math.max(0,Math.floor(Number(options.featured)||0)))
  let focusOnReturn=false
  const frames=photos.map((item,i)=>{
    const button=make('button','frame',listing)
    picture(button,item.image,item.title)
    listen(button,'click',()=>{
      if(!target) enter()
      else if(target===2) back()
      else if(progress>=1){
        current=i
        close.focus({preventScroll:true})
        go(2)
      }
    })
    return button
  })
  function enter() {
    if(!photos.length)return
    go(1)
    close.focus({preventScroll:true})
  }
  function back(){
    if(progress>1 || target===2){focusOnReturn=true;go(1)}
    else {go(0);open.focus({preventScroll:true})}
  }
  function step(dir){
    if(!photos.length)return
    current=(current+dir+frames.length)%frames.length
    draw(progress)
    if(progress===1)frames[current].focus({preventScroll:true})
  }
  listen(open,'click',enter)
  listen(close,'click',back)
  listen(stage,'keydown',e=>{
    if(e.key==='Escape')back()
    if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&progress>=1) {
      e.preventDefault();step(e.key==='ArrowLeft'?-1:1)
    }
  })
  function draw(p) {
    const w=stage.clientWidth,h=stage.clientHeight
    const mobile=w/h<.91, count=frames.length
    const rows=Math.max(1,Math.ceil(count/(mobile?3:4)))
    const cols=Math.max(1,Math.ceil(count/rows))
    const first=ease(p/.35),spread=ease((p-.34)/.66),expand=ease(p-1)
    const start=mobile ? .216 : .175
    const half=mobile ? .73 : .43
    const lead=start+(half-start)*first
    left.style.transform='translateX('+(-42*first)+'%)'
    right.style.transform='translateX('+(42*first)+'%)'
    left.style.right=right.style.left=(51+start*54)+'%'
    cover.style.opacity=String(1-ease(p/.25))
    summary.hidden=p>.25
    open.textContent=(options.open || 'Gallery')+' ↗'
    open.hidden=!!target||!photos.length
    close.hidden=!target
    close.textContent='← '+(target===2?options.open || 'Gallery':options.back || 'Back')
    controls.hidden=!photos.length
    caption.hidden=p<=1
    caption.textContent=photos[current]?.title || ''
    caption.style.opacity=String(expand)
    const cellW=w*.96/cols,cellH=h*.82/rows
    const preview=Math.min(cellW*(mobile?.85:.66),cellH*1.1)
    const aspect=mobile ? .92 : .725
    for(const [i,frame] of frames.entries()) {
      const col=i%cols,row=Math.floor(i/cols)
      const active=i===current
      const x=cellW*(col-(cols-1)/2)
      const y=cellH*(row-(rows-1)/2)+h*.026
      const flight=active ? spread : ease((p-.33-Math.abs(x/w)*.23-Math.abs(y/h)*.22)/.48)
      const retract=active?expand:0
      const t=flight*(1-retract)
      const fullWidth=Math.min((mobile?.91:.64)*w,h*.87)
      const intro=active?lead*w:preview*.76
      const width=(intro+(preview-intro)*flight)*(1-retract)+fullWidth*retract
      const height=(intro*aspect+(preview*aspect-intro*aspect)*flight)*(1-retract)+Math.min(.65*h,fullWidth*aspect)*retract
      const opacity=active ? 1 : ease(flight/.3)*(1-ease(expand/.26))
      frame.hidden=opacity===0
      frame.tabIndex=(p===1 || active && p===2) ? 0 : -1
      frame.style.zIndex=String(active?2:1)
      frame.style.opacity=String(opacity)
      frame.style.width=width+'px'
      frame.style.height=height+'px'
      frame.style.left=(w*.5+x*t+(active?0:x*expand*.52))+'px'
      frame.style.top=(h*.5+y*t+(active?0:y*expand*.52))+'px'
      frame.style.pointerEvents=p===1 || active?'auto':'none'
    }
    if(focusOnReturn && p===1){frames[current]?.focus({preventScroll:true});focusOnReturn=false}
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
