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
  const stage = make('div', 'story-chain', root)
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x))
  const reader = make('div', 'fill reader', stage)
  reader.tabIndex = 0
  reader.setAttribute('role','region')
  reader.setAttribute('aria-label', options.label || options.heading || 'Story')
  const track = make('div', 'track', reader)
  track.style.height = (1 + Math.max(.5, Math.min(12, Number(options.distance) || 3.35))) * 100 + '%'
  const scene = make('div', 'scene', track)
  const entries = Array.isArray(options.entries) ? options.entries : []
  stage.style.setProperty('--ink', options.ink || '#182c40')
  stage.style.setProperty('--paper', options.paper || '#f4cc64')
  if (options.backdrop) picture(make('div','fill backdrop',scene),options.backdrop)
  const chain = make('div','fill chain',scene)
  const last = Math.max(0, entries.length-1)
  const cards = entries.map((entry,i) => {
    const box = make('div','card',chain)
    const photo = make('div','thumb',box)
    picture(photo,entry.image,entry.title)
    const title = make('div','name',box,entry.title)
    const text = make('div','caption',box,entry.caption)
    const diamond = i < last ? make('button','diamond',chain) : null
    if (diamond) {
      make('span','arrow',diamond,'→').setAttribute('aria-hidden','true')
      diamond.setAttribute('aria-label',(options.next || 'Next') + ' · ' + entries[i+1].title)
      listen(diamond,'click',() => {
        const stop = i+1 === last ? 1 : .66*(i+1)/last
        reader.focus({preventScroll:true})
        reader.scrollTo({top:(reader.scrollHeight-reader.clientHeight)*stop,behavior:reduce.matches ? 'instant' : 'smooth'})
      })
    }
    return {box,photo,title,text,diamond}
  })
  const controls = make('div','fill controls',scene)
  const previous = make('button','prev',controls,'←')
  const next = make('button','next',controls,'→')
  previous.setAttribute('aria-label',options.previous || 'Previous')
  next.setAttribute('aria-label',options.next || 'Next')
  let selected = last
  function select(index,animate) {
    if (!entries.length) return
    selected = (index+entries.length) % entries.length
    const entry = entries[selected], current = cards[last]
    current.title.textContent = entry.title
    current.text.textContent = entry.caption
    current.photo.replaceChildren()
    const img = picture(current.photo,entry.image,entry.title)
    if (animate && !reduce.matches) {
      img.animate([{transform:'rotate(-7deg) scale(.83)'},{transform:'rotate(0) scale(1)'}],
        {duration:420,easing:'cubic-bezier(.15,.72,.16,1)'})
    }
  }
  listen(previous,'click',() => select(selected-1,true))
  listen(next,'click',() => select(selected+1,true))
  listen(reader,'keydown',e => {
    if (controls.hidden) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      select(selected + (e.key === 'ArrowLeft' ? -1 : 1),true)
    }
  })
  function draw(scroll) {
    if (!entries.length) { controls.hidden=true; return }
    const w=scene.clientWidth, h=scene.clientHeight
    const narrow = w < h
    const card = Math.min(w * (narrow ? .67 : .255), h*.65)
    const pitch = card * 2.1
    const travel = clamp(scroll/.66)
    const station = reduce.matches ? Math.round(travel*last) : travel*last
    const expand = reduce.matches ? Number(scroll>.74) : ease((scroll-.65)/.25)
    const read = reduce.matches ? expand : ease((scroll-.83)/.145)
    const range = (start,end) => start + (end-start)*expand
    if (expand < .88 && selected !== last) select(last,false)
    if (read < .94 && controls.contains(doc.activeElement)) reader.focus({preventScroll:true})
    controls.hidden = read < .94 || entries.length < 2
    cards.forEach(({box,photo,title,text,diamond},i) => {
      const active = i === last
      const center = w/2 + (i-station)*pitch - (1-travel)*card*(narrow ? .1 : .65)
      const half = active ? range(card,w)/2 : card/2
      const boxHeight = active ? range(card,h) : card
      const left = center-half
      box.style.left = left+'px'
      box.style.width = 2*half+'px'
      box.style.height = boxHeight+'px'
      box.style.top = (h-boxHeight)/2+'px'
      box.style.opacity = String(active ? 1 : 1-expand)
      if (diamond) {
        const d = card*.69
        const x = center+pitch/2
        diamond.style.left = (x-d/2)+'px'
        diamond.style.top = (h-d)/2+'px'
        diamond.style.width = d+'px'
        diamond.style.height = d+'px'
        diamond.style.opacity = String(1-expand)
        diamond.disabled = x < -d/2 || x > w+d/2 || expand>.01
      }
      const inReader = active && expand>0
      const thumbWidth = inReader ? range(card*.31,Math.min(w*(narrow ? .54 : .2),h*.37)) : card*.31
      photo.style.width = thumbWidth+'px'
      photo.style.height = (inReader ? range(card*.35,thumbWidth*1.1) : card*.35)+'px'
      photo.style.left = (inReader ? range(card*.09,(w-thumbWidth)/2) : card*.09)+'px'
      photo.style.top = (inReader ? range(card*.09,h*.135) : card*.09)+'px'
      const fontSize = Math.max(15,card*.102)
      title.style.fontSize = (inReader ? range(fontSize,Math.max(18,Math.min(w*.05,h*.078))) : fontSize)+'px'
      title.style.top = (inReader ? range(card*.54,h*.59) : card*.54)+'px'
      text.style.opacity = String(active ? 1-ease(expand*3)+read : 1)
      text.style.fontSize = (inReader ? range(card*.047,Math.max(16,Math.min(w*.046,h*.032))) : Math.max(12,card*.047))+'px'
      text.style.top = (inReader ? range(card*.69,h*.705) : card*.69)+'px'
      box.classList.toggle('open',inReader && expand>.54)
    })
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
