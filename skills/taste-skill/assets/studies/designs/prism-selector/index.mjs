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
  const stage = make('section', 'prism-selector', root)
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 820))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const studies = options.studies || []
  const field = make('div','field',stage)
  const texture = make('img','texture',field)
  texture.alt = ''
  const track = make('div','track',field)
  const filters = make('div','filters',stage)
  make('div','question',filters,options.question)
  const home = make('span','label',stage,options.title)
  const controls = make('div','controls',stage)
  const previous = make('button','back',controls,'←')
  previous.setAttribute('aria-label',options.previous || 'Previous')
  const count = make('span','count',controls)
  count.setAttribute('aria-live','polite')
  const next = make('button','next',controls,'→')
  next.setAttribute('aria-label',options.next || 'Next')
  const detail = make('button','detail',stage)
  const large = make('img','',detail)
  make('span','close',detail,options.close || 'Close')
  const names = new Set(studies.map(item => item.series))
  const tabs = []
  const cards = []
  let pool = []
  let cursor = 0
  let drag = null
  let suppress = false
  let wheelReady = -Infinity
  let shift = 0
  detail.inert = true
  const pad = x => String(x).padStart(2,'0')
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x))

  // A change of category shortens the track without changing the order of its studies.
  function arrange() {
    const n = pool.length
    const focused = pool[cursor]
    count.textContent = pad(n ? cursor+1 : 0)+' / '+pad(n)
    previous.disabled = next.disabled = n < 2
    if (focused && texture.src !== focused.img.src) {
      picture(texture,focused.item.src)
      if (!motion.matches) {
        texture.getAnimations().forEach(a=>a.cancel())
        texture.animate([{opacity:.12},{opacity:.85}],{duration:duration*.8})
      }
    }
    const narrow = stage.clientWidth < stage.clientHeight
    cards.forEach(card => {
      const i = pool.indexOf(card)
      let d = i-cursor
      if (d>n/2) d-=n
      else if (d<-n/2) d+=n
      const t = clamp(d+shift,-2.5,2.5)
      const depth = Math.abs(t)
      const hidden = i<0 || depth>1.8
      const {node} = card
      node.inert = hidden
      node.tabIndex = card===focused ? 0 : -1
      node.setAttribute('aria-current',String(card===focused))
      node.style.zIndex = String(20-Math.round(8*depth))
      node.style.opacity = hidden ? '0' : String(1-Math.min(.72,depth*.34))
      const x = t * (narrow ? 112 : 107)
      const y = t * (narrow ? 26 : 33)
      const z = depth*(narrow ? -21 : -17)
      const angle = -10-36*t
      node.style.transform =
        'translate3d('+x+'%,'+y+'%,'+z+'cqw) rotateY('+angle+'deg) rotateX('+(-3+t*4)+'deg) rotateZ('+(t*3+2)+'deg)'
    })
  }
  function advance(by,focus = false) {
    if (!pool.length) return
    cursor = (cursor+by+pool.length)%pool.length
    arrange()
    if (focus) pool[cursor].node.focus({preventScroll:true})
  }
  function filter(key) {
    cursor = 0
    shift = 0
    pool = cards.filter(card=>key==null || card.item.series===key)
    tabs.forEach(tab=>tab.node.setAttribute('aria-pressed',String(tab.key===key)))
    arrange()
  }
  function show(value) {
    const selected = pool[cursor]
    if (!selected) return
    detail.inert = !value
    field.inert = filters.inert = controls.inert = value
    stage.classList.toggle('show',value)
    if (value) {
      picture(large,selected.item.src)
      large.alt = selected.item.title
      detail.focus({preventScroll:true})
      options.onSelect?.(selected.item,selected.index)
    } else selected.node.focus({preventScroll:true})
  }
  studies.forEach((item,index) => {
    const node = make('button','pane',track)
    const img = make('img','',node)
    img.alt = ''
    picture(img,item.src)
    const title = make('span','pane-title',node)
    make('span','series',title,item.series)
    make('span','name',title,item.title)
    const card = {node,item,img,index}
    cards.push(card)
    listen(node,'click',event => {
      if (event.detail && suppress) return
      if (card === pool[cursor]) show(true)
      else {
        cursor = pool.indexOf(card)
        arrange()
      }
    })
  })
  for (const key of [...names,null]) {
    const node = make('button',key==null?'all':'filter',filters,key ?? options.all ?? 'All')
    tabs.push({node,key})
    listen(node,'click',() => filter(key))
  }
  filter(null)
  listen(detail,'click',() => show(false))
  listen(next,'click',() => advance(1))
  listen(previous,'click',() => advance(-1))
  listen(stage,'keydown',event => {
    if (event.key==='Escape' && !detail.inert) return show(false)
    if (!detail.inert) return
    const by = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1,Home:-cursor,End:pool.length-1-cursor}[event.key]
    if (typeof by!=='number') return
    event.preventDefault()
    advance(by,track.contains(event.target))
  })
  listen(field,'wheel',event => {
    if (event.ctrlKey || pool.length<2) return
    const delta = Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY
    if (Math.abs(delta)<4) return
    event.preventDefault()
    if (event.timeStamp<wheelReady) return
    wheelReady = event.timeStamp + duration*.8
    advance(Math.sign(delta))
  },{passive:false})
  listen(field,'pointerdown',event => {
    if (!event.isPrimary || event.button!==0) return
    suppress = false
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY}
  })
  listen(field,'pointermove',event => {
    if (!drag || drag.id!==event.pointerId) return
    const dx = event.clientX-drag.x, dy = event.clientY-drag.y
    if (!suppress && Math.hypot(dx,dy)<7) return
    if (!suppress) {
      suppress = true
      field.setPointerCapture(event.pointerId)
      stage.classList.add('dragging')
    }
    shift = clamp((dx+dy*.65)/Math.max(1,stage.clientWidth*.44),-.95,.95)
    arrange()
  })
  function settle(event) {
    if (drag?.id!==event.pointerId) return
    drag = null
    if (!suppress) return
    stage.classList.remove('dragging')
    const by = event.type==='pointercancel' || Math.abs(shift)<.14 ? 0 : -Math.sign(shift)
    shift = 0
    advance(by)
  }
  listen(field,'pointerup',settle)
  listen(field,'pointercancel',settle)
  listen(field,'lostpointercapture',settle)
  const observer = new win.ResizeObserver(arrange)
  observer.observe(stage)
  return () => {
    controller.abort()
    observer.disconnect()
    stage.remove()
  }
}
