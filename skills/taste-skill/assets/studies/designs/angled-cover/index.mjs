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
  const stage = make('div', 'angled-cover', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  let progress = 0, target = 0, frame = 0, last = 0
  const duration = Math.max(0, Number(options.duration ?? 980) || 0)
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
  const stories = Array.isArray(options.stories) ? options.stories : []
  stage.style.setProperty('--ink', options.ink || '#251b2e')
  stage.style.setProperty('--paper', options.paper || '#f3ede1')
  const listing = make('div','fill listing',stage)
  make('h2','index-title',listing,options.heading)
  const reader = make('div','fill reader',stage)
  const hero = make('div','hero',reader)
  const badge = make('div','badge',reader)
  const caption = make('p','copy',reader)
  const plate = make('div','plate',reader)
  const onward = make('button','onward',reader)
  const back = make('button','back',stage,'← '+(options.back || 'Back'))
  const flight = make('div','flight',stage)
  const cards = stories.map((story,i) => {
    const card = make('button','ticket',listing)
    const image = make('span','fill crop',card)
    picture(image,story.cover)
    const circle = make('span','circle',card)
    picture(circle,story.plate)
    make('span','label',card,story.title)
    card.style.setProperty('--tone',story.colour || '#f3a681')
    make('span','arrow',card,'→').setAttribute('aria-hidden','true')
    listen(card,'click',() => open(i,false))
    return card
  })
  let current = 0, centre = 0, fromNext = false
  let home = null, previewBox = null, focusDue = false

  function arrange() {
    cards.forEach((card,i) => {
      const offset = (i-centre+stories.length)%stories.length
      const position = offset > stories.length/2 ? offset-stories.length : offset
      card.hidden = Math.abs(position)>1
      card.dataset.slot = String(position)
    })
  }
  function populate(index) {
    const story = stories[index]
    hero.replaceChildren()
    picture(hero,story.cover,story.title)
    badge.textContent = story.title
    badge.style.setProperty('--tone',story.colour || '#f3a681')
    caption.textContent = story.caption
    plate.replaceChildren()
    picture(plate,story.plate,story.title)
    onward.hidden = stories.length<2
    const next = stories[(index+1)%stories.length]
    onward.replaceChildren()
    make('span','next-name',onward,(options.next || 'Next')+' · '+next.title+' →')
    picture(onward,next.cover)
    reader.scrollTop = 0
  }
  function capture(element) {
    const viewport = stage.getBoundingClientRect()
    const box = element.getBoundingClientRect()
    const w = Math.max(1,viewport.width), h = Math.max(1,viewport.height)
    return {x:(box.left+box.width/2-viewport.left)/w,y:(box.top+box.height/2-viewport.top)/h,
            width:element.offsetWidth/w,height:element.offsetHeight/h}
  }
  function open(index,next) {
    if (frame) { go(1-target); return }
    current = index
    fromNext = next
    if (next) previewBox = capture(onward.lastElementChild)
    else home = capture(cards[index])
    flight.replaceChildren()
    picture(flight,stories[index].cover)
    focusDue = true
    progress = 0
    go(1)
    back.focus({preventScroll:true})
  }
  function close() {
    if (!stories.length || (!progress && !target)) return
    fromNext = false
    reader.scrollTop = 0
    listing.hidden = false
    listing.style.transform = 'none'
    centre = current
    arrange()
    home = capture(cards[current])
    focusDue = true
    go(0)
  }
  listen(back,'click',close)
  listen(onward,'click',() => open((current+1)%stories.length,true))
  listen(stage,'keydown',e => { if(e.key==='Escape') close() })
  arrange()

  function draw(p) {
    const complete = p===1
    const rest = p===0 && target===0
    if (complete && focusDue) {
      populate(current)
      centre=current
      arrange()
      fromNext=false
    }
    const source = fromNext ? previewBox : home
    reader.hidden = !complete && !fromNext
    reader.inert = !complete
    back.hidden = rest
    listing.hidden = complete || fromNext
    listing.inert = !rest
    flight.hidden = rest || complete
    if (rest || complete) {
      listing.style.opacity='1'
      listing.style.transform='none'
      cards.forEach(card => { card.style.visibility='' })
      if(focusDue) (complete ? back : cards[current])?.focus({preventScroll:true})
      focusDue=false
      return
    }
    if (!source) return
    const align = fromNext ? ease(p) : ease(p/.49)
    const spread = fromNext ? ease(p) : ease((p-.31)/.69)
    const mix=(a,b,t)=>a+(b-a)*t
    const x = mix(source.x,.5,align)
    const y = mix(mix(source.y,.5,align),.295,spread)
    const width = mix(source.width,1,spread)
    const height = mix(source.height,.59,spread)
    flight.style.left = (x-width/2)*100+'%'
    flight.style.top = (y-height/2)*100+'%'
    flight.style.width = width*100+'%'
    flight.style.height = height*100+'%'
    flight.style.transform = 'rotate('+((fromNext ? 0 : -10)*(1-align))+'deg)'
    flight.style.borderRadius = (1-spread)*1.5+'cqw'
    listing.style.opacity = String(1-ease(p/.7))
    listing.style.transform='scale('+(1-.16*align)+')'
    cards[current].style.visibility='hidden'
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
