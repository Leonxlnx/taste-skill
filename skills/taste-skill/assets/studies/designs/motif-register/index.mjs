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
  const stage = make('section', 'motif-register', root)
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 510))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const entries = options.motifs || []
  const index = make('div','index',stage)
  const note = make('p','note',index)
  const list = make('nav','list',index)
  list.setAttribute('aria-label',options.title || 'Motifs')
  const pile = make('button','pile',index)
  const reader = make('button','reader',stage)
  const art = make('img','',reader)
  const name = make('span','name',reader)
  const caption = make('span','caption',reader)
  reader.setAttribute('aria-label',options.back || 'Back')
  reader.inert = true
  const rows = []
  const prints = []
  let current = -1
  let stack = []
  let touch = false

  function preview(i,animate = true) {
    if (i===current || !entries[i]) return
    const item = entries[i]
    current = i
    note.textContent = item.note
    pile.setAttribute('aria-label',item.label)
    stack = [i,...stack.filter(k=>k!==i)].slice(0,4)
    const height = stage.clientHeight
    const rowBox = rows[i].getBoundingClientRect()
    const rel = (rowBox.y+rowBox.height*.5-stage.getBoundingClientRect().top)/Math.max(1,height)
    const y = Math.max(.18,Math.min(.82,rel))
    prints[i].style.setProperty('--top',(y*100)+'%')
    prints.forEach((print,k) => {
      rows[k].setAttribute('aria-current',String(i===k))
      const depth = stack.indexOf(k)
      print.style.zIndex = String(Math.max(0,4-depth))
      if (depth < 0) print.style.zIndex='0'
      print.style.setProperty('--depth',String(depth<0?4:depth))
      print.style.opacity = depth<0 ? '0' : String(1-depth*.09)
    })
    if (!motion.matches && animate) {
      const print = prints[i]
      for (const element of [note,print]) element.getAnimations().forEach(a=>a.cancel())
      note.animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:duration*.5})
      print.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],
        {duration:duration*.73,easing:'cubic-bezier(.15,.83,.31,1)'})
    }
  }
  function inspect(i) {
    if (!entries[i]) return
    preview(i)
    const entry = entries[i]
    picture(art,entry.src)
    art.alt = entry.label
    name.textContent = entry.label
    caption.textContent = entry.note
    index.inert = true
    reader.inert = false
    stage.classList.add('reading')
    reader.focus({preventScroll:true})
    options.onSelect?.(entry,i)
  }
  function back() {
    stage.classList.remove('reading')
    index.inert = false
    reader.inert = true
    rows[current]?.focus({preventScroll:true})
  }
  entries.forEach((item,i) => {
    const row = make('button','row',list)
    row.setAttribute('aria-label',item.label)
    const track = make('span','ticker',row)
    track.setAttribute('aria-hidden','true')
    for (let k=0;k<8;k++) make('span','',track,item.label)
    const print = make('img','print',pile)
    picture(print,item.src)
    print.alt = ''
    rows.push(row)
    prints.push(print)
    listen(row,'pointerenter',event => {
      if (event.pointerType!=='touch') preview(i)
    })
    listen(row,'pointerdown',event => {touch = event.pointerType==='touch'})
    listen(row,'focus',() => {
      if (row.matches(':focus-visible')) preview(i)
    })
    listen(row,'click',event => {
      if (event.detail && touch && current!==i) preview(i)
      else inspect(i)
    })
  })
  if (!entries.length) pile.hidden = true
  if (entries.length>3) {
    preview(Math.floor(entries.length*.74),false)
    preview(Math.floor(entries.length*.3),false)
  }
  preview(Math.floor(entries.length*.5),false)

  listen(pile,'click',()=>inspect(current))
  listen(reader,'click',back)
  listen(stage,'keydown',event => {
    if (event.key==='Escape' && !reader.inert) return back()
    const next = {ArrowUp:current-1,ArrowDown:current+1,Home:0,End:rows.length-1}[event.key]
    if (typeof next!=='number' || !rows.length) return
    event.preventDefault()
    const i = (next+rows.length)%rows.length
    if (reader.inert) {
      rows[i].focus()
      preview(i)
    } else inspect(i)
  })
  return () => { controller.abort(); stage.remove() }
}
