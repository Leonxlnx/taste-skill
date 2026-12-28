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
  const stage = make('section', 'edge-cases', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 680))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const works = options.cases || []
  const page = make('div','page',stage)
  page.tabIndex = 0
  make('h2','intro',page,options.intro)
  const strip = make('div','strip',page)
  const story = make('div','story',stage)
  story.tabIndex = 0
  story.inert = true
  const scene = make('div','scene',story)
  const hero = image(scene,null)
  const read = make('button','read',scene)
  const prose = make('p','copy',story)
  const lower = image(story,null)
  const next = make('button','next',story)
  next.hidden = works.length<2
  const bar = make('div','bar',stage)
  make('span','name',bar,options.title)
  const back = make('button','back',bar,'← '+(options.back||'Back'))
  back.hidden = true
  let current = 0
  let raf = 0
  function stop() {
    win.cancelAnimationFrame(raf)
    raf = 0
  }
  function skip() {
    stop()
    const base = story.scrollTop
    const target = scene.offsetHeight
    const start = win.performance.now()
    function step(now) {
      const t = motion.matches ? 1 : Math.max(0,Math.min(1,(now-start)/duration))
      story.scrollTop = base + (target-base) * (t<.5 ? 4*t*t*t : 1-4*(1-t)**3)
      if (t<1) raf = win.requestAnimationFrame(step)
      else story.focus({preventScroll:true})
    }
    step(start)
  }
  function select(index) {
    const item = works[index]
    if (!item) return
    stop()
    const box = buttons[index].getBoundingClientRect()
    const frame = page.getBoundingClientRect()
    const entering = story.inert
    current = index
    picture(hero,item.cover)
    picture(lower,item.still||item.cover)
    hero.alt = lower.alt = read.textContent = item.title
    prose.textContent = item.text
    next.textContent = (options.next||'Next')+' / '+works[(index+1)%works.length].title+' →'
    story.inert = false
    page.inert = true
    stage.classList.add('reading')
    story.scrollTop = 0
    back.hidden = false
    read.focus({preventScroll:true})
    if (!motion.matches) {
      hero.getAnimations().forEach(a=>a.cancel())
      read.getAnimations().forEach(a=>a.cancel())
      const timing = {duration,easing:'cubic-bezier(.5,.02,.15,1)'}
      const dx = box.x+box.width/2-frame.x-frame.width/2
      const dy = box.y+box.height/2-frame.y-frame.height/2
      const translation = 'translate('+dx+'px,'+dy+'px)'
      const start = entering ? translation+' scale('+(box.width/frame.width)+','+(box.height/frame.height)+')' : 'translateY(80%)'
      hero.animate([{transform:start},{transform:'none'}],timing)
      read.animate([{transform:entering?translation:'translateY(10cqh)',opacity:entering?1:0},{transform:'none',opacity:1}],timing)
    }
    options.onSelect?.(item,index)
  }
  function exit() {
    stop()
    page.inert = false
    story.inert = true
    back.hidden = true
    stage.classList.remove('reading')
    const tile = buttons[current]
    tile?.focus({preventScroll:true})
    if (!tile) return
    const b = tile.getBoundingClientRect(), root = page.getBoundingClientRect()
    if (b.bottom<root.top || b.top>root.bottom) page.scrollTop += b.y-root.y-(root.height-b.height)/2
  }
  const buttons = works.map((item,i)=>{
    const button = make('button','case',strip)
    image(button,item.cover)
    make('span','title',button,item.title)
    listen(button,'click',()=>select(i))
    return button
  })
  listen(back,'click',exit)
  listen(next,'click',()=>select((current+1)%works.length))
  listen(read,'click',skip)
  listen(story,'wheel',stop,{passive:true})
  listen(story,'pointerdown',stop)
  listen(stage,'keydown',e=>{
    if (e.key==='Escape' && !story.inert) exit()
  })
  return ()=>{ stop(); controller.abort(); stage.remove() }
}
