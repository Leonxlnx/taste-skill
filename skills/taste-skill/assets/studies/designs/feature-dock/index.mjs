export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const controller = new win.AbortController()
  const listen = (element, type, fn, config = {}) =>
    element.addEventListener(type, fn, { ...config, signal: controller.signal })

  function make(tag, className, parent, label) {
    const node = doc.createElement(tag)
    node.className = className
    if (tag === 'button') node.type = 'button'
    if (label != null) node.textContent = label
    parent.append(node)
    return node
  }
  function picture(image, src) {
    if (typeof src !== 'string' || !src.trim()) return
    try {
      const url = new win.URL(src, doc.baseURI)
      if (url.origin === win.location.origin && /^(https?|blob|file):$/.test(url.protocol)) {
        image.src = url.href
      } else if (/^data:image\/(?:png|webp|jpeg|avif);base64,/i.test(src)) {
        image.src = src
      }
    } catch { image.removeAttribute('src') }
  }
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const stage = make('section', 'feature-dock', root)
  stage.setAttribute('aria-label',options.title || 'Portfolio')
  if (typeof options.font === 'string') stage.style.fontFamily = options.font
  function image(parent, src, alt = '') {
    const node = make('img','',parent)
    node.alt = alt
    node.draggable = false
    picture(node,src)
    return node
  }
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 660))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const series = options.projects || []
  const feature = make('div','feature',stage)
  const intro = make('div','intro',feature)
  make('span','category',intro,options.portfolio)
  make('h2','',intro,options.title)
  const enlarge = make('button','enlarge',feature)
  const cover = make('button','cover',feature)
  image(cover,options.cover)
  const work = make('div','work',stage)
  work.tabIndex = 0
  make('p','introline',work,options.intro)
  const choices = make('div','choices',work)
  const detail = make('div','detail',stage)
  const still = image(detail,null)
  const legend = make('div','legend',detail)
  const name = make('h3','',legend)
  const note = make('p','',legend)
  const back = make('button','back',detail,'×')
  back.setAttribute('aria-label',options.close||'Back')
  const dock = make('button','dock',stage)
  const buttons = []
  let active = -1
  let mode = 'cover'
  let start = 0
  let slipped = false
  let lastWheel = -Infinity

  function go(to,focus = true) {
    mode = to
    stage.dataset.view = to
    const full = to==='full'
    const home = full || to==='cover'
    feature.inert = !home
    work.inert = to!=='work'
    detail.inert = to!=='detail'
    enlarge.textContent = full ? '×' : (options.enlarge||'Full frame') + '   +'
    enlarge.setAttribute('aria-label',full ? options.close||'Back' : options.enlarge||'Full frame')
    enlarge.setAttribute('aria-expanded',String(full))
    cover.setAttribute('aria-label',enlarge.getAttribute('aria-label'))
    dock.textContent = home ? (options.browse||'Series')+'  ↓' :
      to==='work' ? (options.returnLabel||'Cover')+'  ↑' :
      series.length>1 ? (options.next||'Next')+'  →' : (options.browse||'Series')+'  ↑'
    dock.hidden = !series.length
    if (!focus) return
    const target = home ? enlarge : to==='work' ? buttons[active] || work : back
    target.focus({preventScroll:true})
  }
  function show(index) {
    const item = series[index]
    if (!item) return
    active = index
    picture(still,item.detail||item.cover)
    still.alt = name.textContent = item.title
    note.textContent = item.note
    go('detail')
    if (!motion.matches) {
      still.getAnimations().forEach(a=>a.cancel())
      still.animate([{clipPath:'inset(0 100% 0 0)',transform:'scale(1.09)'},{clipPath:'inset(0)',transform:'scale(1)'}],
        {duration,easing:'cubic-bezier(.58,.04,.16,.99)'})
    }
    options.onSelect?.(item,index)
  }
  function returnToWork() {
    go('work')
    const tile = buttons[active]
    if (!tile) return
    const frame = work.getBoundingClientRect()
    const pos = tile.getBoundingClientRect()
    if (pos.top<frame.top || pos.bottom>frame.bottom) work.scrollTop += pos.top-frame.top-24
  }
  series.forEach((item,index)=>{
    const button = make('button','project',choices)
    const frame = make('span','frame',button)
    image(frame,item.cover)
    make('span','label',button,item.title)
    const cursor = make('span','spot',frame,'+  '+item.location)
    listen(button,'pointermove',ev=>{
      if (ev.pointerType==='touch') return
      const {x,y,width,height} = frame.getBoundingClientRect()
      const pad = Math.min(width/2,cursor.offsetWidth/2+8)
      cursor.style.left = Math.max(pad,Math.min(width-pad,ev.clientX-x))+'px'
      cursor.style.top = Math.max(20,Math.min(height-20,ev.clientY-y))+'px'
    })
    listen(button,'click',()=>show(index))
    buttons.push(button)
  })
  const toggle = ()=>go(mode==='full' ? 'cover' : 'full')
  listen(cover,'click',()=>{ if (!slipped) toggle() })
  listen(enlarge,'click',toggle)
  listen(back,'click',returnToWork)
  listen(dock,'click',()=>{
    if (mode==='detail' && series.length>1) return show((active+1)%series.length)
    go(mode==='work'?'cover':'work')
  })
  listen(stage,'wheel',event=>{
    if (!series.length || win.performance.now()-lastWheel<duration*1.45) return
    if (event.deltaY>24 && !feature.inert) go('work',false)
    else if (event.deltaY < -24 && mode==='work' && work.scrollTop===0) go('cover',false)
    else return
    lastWheel = win.performance.now()
  },{passive:true})
  listen(cover,'pointerdown',e=>{ start=e.clientY; slipped=false; cover.setPointerCapture(e.pointerId) })
  listen(cover,'pointerup',e=>{
    slipped = Math.abs(e.clientY-start)>42
    if (slipped && start>e.clientY && series.length) go('work')
  })
  listen(stage,'keydown',event=>{
    if (event.key==='Escape') {
      if (mode==='detail') returnToWork()
      else go('cover')
    }
    if (event.key==='ArrowDown' && !feature.inert && series.length) go('work')
    if (mode==='detail' && ['ArrowLeft','ArrowRight'].includes(event.key)) {
      show((active+(event.key==='ArrowRight'?1:-1)+series.length)%series.length)
    }
  })
  go('cover',false)
  return ()=>{ controller.abort(); stage.remove() }
}
