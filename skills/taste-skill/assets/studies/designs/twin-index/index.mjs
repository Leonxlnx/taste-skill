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
  const stage = make('section', 'twin-index', root)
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
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 610))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const pairs = options.projects || []
  const page = make('div','page',stage)
  const bar = make('div','bar',page)
  make('span','category',bar,options.category)
  const grid = make('button','grid',bar,options.grid||'Pairs')
  const index = make('button','index',bar,options.index||'Index')
  const scroll = make('div','scroll',page)
  scroll.tabIndex = 0
  const heading = make('h2','heading',scroll,options.title)
  const collection = make('div','collection',scroll)
  const probe = make('div','probe',page)
  const left = image(probe,null)
  const right = image(probe,null)
  const reader = make('div','reader',stage)
  reader.inert = true
  const back = make('button','back',reader,'← '+(options.close||'Back'))
  const title = make('h3','',reader)
  const material = make('span','material',reader)
  const note = make('p','note',reader)
  const feature = make('div','feature',reader)
  const a = image(feature,null)
  const b = image(feature,null)
  if (options.display) stage.style.setProperty('--display',options.display)
  let current = -1
  let selected = -1
  let list = false
  const buttons = pairs.map((pair,i)=>{
    const button = make('button','pair',collection)
    const images = make('span','images',button)
    image(images,pair.left)
    image(images,pair.right)
    const caption = make('span','caption',button,pair.title)
    make('span','material',caption,pair.material)
    listen(button,'pointerenter',e=>{ if (e.pointerType!=='touch') peek(i) })
    listen(button,'focus',()=>peek(i))
    listen(button,'click',()=>open(i))
    return button
  })
  function place() {
    if (!list || current<0) return
    const box = buttons[current].getBoundingClientRect()
    const frame = page.getBoundingClientRect()
    probe.style.top = (box.y + box.height/2 - frame.y) + 'px'
  }
  function peek(i) {
    if (!list || current===i) return
    current = i
    buttons.forEach((button,j)=>button.classList.toggle('picked',i===j))
    probe.classList.toggle('live',current>=0)
    if (i<0) return
    picture(left,pairs[i].left)
    picture(right,pairs[i].right)
    place()
    if (!motion.matches) {
      for (const [j,picture] of [left,right].entries()) {
        picture.getAnimations().forEach(a=>a.cancel())
        picture.animate([{clipPath:'inset(0 0 90% 0)'},{clipPath:'inset(0)'}],{
          duration:duration*.68,delay:j*56,fill:'backwards',easing:'cubic-bezier(.15,.83,.3,1)'
        })
      }
    }
  }
  function toggle(on) {
    peek(-1)
    list = on
    page.classList.toggle('list',list)
    grid.setAttribute('aria-pressed',String(!list))
    index.setAttribute('aria-pressed',String(list))
    scroll.scrollTop = 0
    if (!motion.matches) {
      buttons.forEach((el,i)=>{
        el.getAnimations().forEach(a=>a.cancel())
        el.animate([{opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'none'}],
          {duration:duration*.78,delay:Math.min(i,8)*36,fill:'backwards',easing:'ease-out'})
      })
    }
  }
  function open(i) {
    selected = i
    const pair = pairs[i]
    if (!pair) return
    title.textContent = pair.title
    material.textContent = pair.material
    note.textContent = pair.note
    picture(a,pair.left)
    picture(b,pair.right)
    a.alt = b.alt = pair.title
    reader.inert = false
    reader.scrollTop = 0
    page.inert = true
    stage.classList.add('reading')
    back.focus({preventScroll:true})
    if (!motion.matches) {
      feature.getAnimations().forEach(a=>a.cancel())
      feature.animate([{clipPath:'inset(0 0 94% 0)'},{clipPath:'inset(0)'}],
        {duration,delay:duration*.28,easing:'ease-out',fill:'backwards'})
    }
    options.onSelect?.(pair,i)
  }
  function dismiss() {
    stage.classList.remove('reading')
    reader.inert = true
    page.inert = false
    buttons[selected]?.focus({preventScroll:true})
  }
  function fit() {
    heading.style.fontSize = Math.max(12,page.clientWidth*.22)+'px'
    const size = heading.getBoundingClientRect().width
    if (size>0) heading.style.fontSize = (page.clientWidth*.91/size*parseFloat(heading.style.fontSize))+'px'
    place()
  }
  const observer = new win.ResizeObserver(fit)
  observer.observe(stage)
  listen(doc.fonts,'loadingdone',fit)
  listen(collection,'pointerleave',()=>peek(-1))
  listen(scroll,'scroll',place,{passive:true})
  listen(grid,'click',()=>toggle(false))
  listen(index,'click',()=>toggle(true))
  listen(back,'click',dismiss)
  listen(stage,'keydown',e=>{ if (e.key==='Escape' && !reader.inert) dismiss() })
  fit()
  toggle(false)
  return ()=>{ observer.disconnect(); controller.abort(); stage.remove() }
}
