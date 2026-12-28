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
  const stage = make('section', 'chapter-spines', root)
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 830))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const chapters = options.chapters || []
  const folio = make('nav','folio',stage)
  folio.setAttribute('aria-label',options.title || 'Chapters')
  const sample = make('img','sample',folio)
  sample.alt = ''
  const toggle = make('button','toggle',stage)
  const leaves = []
  let active = 0
  let open = false
  let drag = null
  let suppress = false
  let wheelReady = -Infinity
  const n = Math.max(1,chapters.length)
  stage.style.setProperty('--count',String(n))

  function preview(i,event) {
    if (!open) {
      const visible = i!==active && i>=0 && event?.pointerType==='mouse'
      folio.classList.toggle('sampling',!!visible)
      if (visible) {
        picture(sample,chapters[i].src)
        point(event)
      }
      return
    }
    const color = chapters[i]?.color
    if (typeof color==='string' && win.CSS.supports('color',color)) folio.style.setProperty('--tint',color)
    else folio.style.removeProperty('--tint')
    leaves.forEach((leaf,j)=>leaf.classList.toggle('hover',i===j))
    if (event) point(event)
  }
  function point(event) {
    if (event.pointerType!=='mouse') return
    const box = stage.getBoundingClientRect()
    if (!open) {
      const side = box.width*.076
      const x = Math.max(side,Math.min(box.width-side,event.clientX-box.left))
      const y = Math.max(side,Math.min(box.height-side,event.clientY-box.top))
      sample.style.left = x+'px'
      sample.style.top = y+'px'
      return
    }
    if (motion.matches) return
    folio.style.setProperty('--x',(event.clientX-box.left)+'px')
    folio.style.setProperty('--y',(event.clientY-box.top)+'px')
    folio.classList.add('pointing')
  }
  function setOpen(value,focus = false) {
    stage.classList.remove('reading')
    folio.classList.remove('sampling')
    if (!value) {
      preview(-1)
      folio.classList.remove('pointing')
    }
    open = value
    stage.classList.toggle('open',open)
    toggle.textContent = open ? options.close || 'Close' : options.menu || 'Index'
    toggle.setAttribute('aria-expanded',String(open))
    if (focus) (open ? leaves[active] : toggle)?.focus({preventScroll:true})
  }
  function select(index,announce = true) {
    if (!chapters[index]) return
    stage.classList.remove('reading')
    folio.classList.remove('sampling')
    active = index
    stage.style.setProperty('--active',String(active))
    leaves.forEach((leaf,i)=>leaf.setAttribute('aria-current',String(i===index)))
    if (open) setOpen(false,true)
    if (announce) options.onSelect?.(chapters[index],index)
  }
  chapters.forEach((item,i) => {
    const leaf = make('button','leaf',folio)
    leaves.push(leaf)
    leaf.setAttribute('aria-label',item.label + ', ' + item.subject)
    const miniature = make('span','mini',leaf)
    make('span','number',miniature,String(i+1).padStart(2,'0'))
    make('span','small',miniature,item.label)
    const word = make('span','word',miniature,item.label)
    word.style.setProperty('--chars',String(Math.max(4,item.label.length)))
    const pictureWindow = make('span','preview',miniature)
    const previewImage = make('img','',pictureWindow)
    picture(previewImage,item.src)
    previewImage.alt = ''
    const plate = make('span','plate',leaf)
    const image = make('img','',plate)
    image.alt = ''
    picture(image,item.src)
    make('span','series',plate,options.title)
    make('span','artist',plate,options.byline)
    const main = make('span','main',plate,item.label)
    const sub = make('span','sub',plate,item.subject)
    main.style.setProperty('--chars',String(Math.max(4,item.label.length)))
    sub.style.setProperty('--chars',String(Math.max(4,item.subject.length)))
    if (item.note) {
      const spread = make('span','spread',plate)
      make('span','book-title',spread,item.label)
      make('span','note',spread,item.note)
      const print = make('img','',spread)
      picture(print,item.src)
      print.alt = ''
      leaf.setAttribute('aria-description',item.note)
    }
    listen(leaf,'pointerenter',event => {
      if (event.pointerType!=='touch') preview(i,event)
    })
    listen(leaf,'focus',() => {
      if (leaf.matches(':focus-visible')) preview(i)
    })
    listen(leaf,'click',event => {
      if (suppress && event.detail) return
      if (!open && i===active) setOpen(true,!event.detail)
      else select(i)
    })
  })
  folio.append(sample)
  select(0,false)
  setOpen(!!options.open,false)
  listen(toggle,'click',event=>setOpen(!open,!event.detail))
  listen(folio,'pointermove',point)
  listen(folio,'pointerleave',() => {
    folio.classList.remove('pointing')
    preview(-1)
  })
  listen(folio,'pointerdown',event => {
    if (!event.isPrimary || event.button!==0) return
    drag = {x:event.clientX,id:event.pointerId}
    suppress = false
  })
  listen(folio,'pointerup',event => {
    if (drag?.id!==event.pointerId) return
    const dx = drag.x-event.clientX
    drag = null
    if (!open && Math.abs(dx)>44) {
      suppress = true
      turn(Math.sign(dx))
    }
  })
  listen(folio,'pointercancel',() => { drag=null })
  function canRead(direction) {
    return chapters[active]?.note && (direction>0)!==stage.classList.contains('reading')
  }
  function turn(direction) {
    if (canRead(direction)) stage.classList.toggle('reading',direction>0)
    else select(active+direction)
  }
  listen(folio,'wheel',event => {
    if (event.ctrlKey || open) return
    const d = Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY
    const index = active+Math.sign(d)
    if ((!chapters[index] && !canRead(Math.sign(d))) || Math.abs(d)<4) return
    event.preventDefault()
    if (event.timeStamp>wheelReady) {
      wheelReady = event.timeStamp+duration*.85
      turn(Math.sign(d))
    }
  },{passive:false})
  listen(stage,'keydown',event => {
    if (event.key==='Escape' && open) return setOpen(false,true)
    if (event.key==='Escape') return stage.classList.remove('reading')
    if (!open && (event.key==='ArrowDown' || event.key==='ArrowUp')) {
      event.preventDefault()
      turn(event.key==='ArrowDown' ? 1 : -1)
      return
    }
    const i = leaves.indexOf(event.target)
    const from = open && i>=0 ? i : active
    const next = {ArrowLeft:from-1,ArrowRight:from+1,Home:0,End:n-1}[event.key]
    if (typeof next!=='number') return
    event.preventDefault()
    const to = Math.max(0,Math.min(n-1,next))
    if (!open) select(to)
    leaves[to]?.focus({preventScroll:true})
  })
  return () => { controller.abort(); stage.remove() }
}
