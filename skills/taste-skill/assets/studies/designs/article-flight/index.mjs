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
  const stage = make('div', 'article-flight', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 850) || 0)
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
  const entries = Array.isArray(options.entries) ? options.entries : []
  stage.style.setProperty('--ink', options.ink || '#28251d')
  stage.style.setProperty('--paper', options.paper || '#f8f2df')
  stage.style.setProperty('--accent', options.accent || '#8b382b')
  const listing = make('div','fill listing',stage)
  const mast = make('div','mast',listing)
  make('h2','title',mast,options.heading)
  if(options.description)make('div','brief',mast,options.description)
  const layout = make('div','layout',listing)
  const filters = make('div','filters',layout)
  make('span','label',filters,options.topicLabel)
  const grid = make('div','grid',layout)
  const article = make('article','fill article',stage)
  const back = make('button','back',article,'← '+(options.back || options.heading || 'Back'))
  const opening = make('div','opening',article)
  const heading = make('h2','heading',opening)
  const print = make('div','print',opening)
  const body = make('div','body',article)
  const label = make('div','label',body)
  const paragraphs = make('div','prose',body)
  const flight = make('div','flight',stage)
  flight.setAttribute('aria-hidden','true')
  let selected, origin, focusDue=false
  const topics = [null,...new Set(entries.map(entry=>entry.topic))]
  const cards = entries.map(entry => {
    const button = make('button','card',grid)
    const cover = make('span','cover',button)
    picture(cover,entry.image)
    const title = make('span','copy',button)
    make('span','topic',title,entry.topic)
    make('span','headline',title,entry.title)
    make('span','lead',title,entry.lead)
    listen(button,'click',() => {
      selected=button
      origin=cover
      print.replaceChildren()
      flight.replaceChildren()
      picture(print,entry.image,entry.plate)
      picture(flight,entry.image)
      heading.textContent=entry.title
      label.textContent=entry.plate
      paragraphs.replaceChildren()
      make('p','',paragraphs,entry.lead)
      make('p','',paragraphs,entry.text)
      article.scrollTop=0
      focusDue=true
      go(1)
      back.focus({preventScroll:true})
    })
    return button
  })
  const tabs = topics.map((topic,i) => {
    const button=make('button','tab',filters,topic || options.all || 'All')
    listen(button,'click',()=>filter(i))
    return button
  })
  function filter(index) {
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===index)))
    let featured=true
    cards.forEach((card,i)=>{
      card.hidden=!!index && entries[i].topic!==topics[index]
      card.classList.toggle('feature',featured && !card.hidden)
      if(!card.hidden)featured=false
    })
  }
  function returnToList() {
    article.scrollTop=0
    focusDue=true
    go(0)
  }
  listen(back,'click',returnToList)
  listen(stage,'keydown',e=>{ if(e.key==='Escape' && target) returnToList() })
  filter(0)

  function draw(p) {
    const rest=p===0 && target===0
    const arrived=p===1
    listing.inert=!rest
    article.inert=rest
    article.style.pointerEvents=arrived ? '' : 'none'
    listing.style.visibility=arrived ? 'hidden' : ''
    article.style.visibility=rest ? 'hidden' : ''
    if (!selected) { flight.hidden=true;return }
    const show = ease((p-.23)/.77)
    listing.style.opacity=String(1-ease(p/.52))
    article.style.opacity=String(show)
    origin.style.visibility=rest ? '' : 'hidden'
    print.style.visibility=arrived ? '' : 'hidden'
    flight.hidden=rest || arrived
    if(!flight.hidden) {
      const area=stage.getBoundingClientRect()
      const a=origin.getBoundingClientRect(), b=print.getBoundingClientRect()
      const t=ease(p)
      const dx=a.left-area.left+(b.left-a.left)*t
      const dy=a.top-area.top+(b.top-a.top)*t
      flight.style.transform='translate3d('+dx+'px,'+dy+'px,0)'
      flight.style.width=a.width+(b.width-a.width)*t+'px'
      flight.style.height=a.height+(b.height-a.height)*t+'px'
      heading.style.transform='translateY('+((1-show)*.65)+'em)'
    } else {
      heading.style.transform='none'
      if(focusDue)(arrived?back:selected).focus({preventScroll:true})
      focusDue=false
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
