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
  const stage = make('section', 'drawer-shelf', root)
  listen(motion, 'change', () => {
    if (motion.matches)
      stage.getAnimations({subtree:true}).forEach(animation => animation.cancel())
  })
  const duration = Math.max(100, Math.min(3000, Number(options.duration) || 670))
  stage.style.setProperty('--time', duration + 'ms')
  for (const key of ['ground', 'ink', 'accent']) {
    const color = options[key]
    if (typeof color === 'string' && win.CSS.supports('color', color))
      stage.style.setProperty('--' + key, color)
  }

  const prints = options.prints || []
  const title = options.title || ''
  const reader = make('article', 'reader', stage)
  const artwork = make('img', 'art', reader)
  const story = make('div', 'story', reader)
  make('div', 'heading', story, title)
  const headline = make('h2', '', story)
  const artist = make('div', 'byline', story)
  const prose = make('p', '', story)
  const toggle = make('button', 'toggle', reader, '•••')
  toggle.setAttribute('aria-label', title)
  const drawer = make('div', 'drawer', stage)
  const bar = make('div', 'bar', drawer)
  make('div', '', bar, title)
  make('div', '', bar, options.subtitle)
  const close = make('button', 'dismiss', drawer, '×')
  close.setAttribute('aria-label', options.close || 'Close')
  const track = make('div', 'track', drawer)
  const cursor = make('span', 'cursor', drawer, options.drag || 'Drag')
  cursor.setAttribute('aria-hidden', 'true')
  const cards = []
  let active = 0
  let drag = null
  let suppressed = false
  let frame = 0
  function select(index, activate) {
    const item = prints[index]
    if (!item) return
    active = index
    picture(artwork, item.src)
    artwork.alt = item.title
    headline.textContent = item.title
    artist.textContent = item.artist
    prose.textContent = item.text
    if (activate) {
      openIndex(false,true)
      options.onSelect?.(item,index)
    }
  }
  function openIndex(open, focus) {
    win.cancelAnimationFrame(frame)
    reader.inert = open
    drawer.inert = !open
    toggle.setAttribute('aria-expanded', String(open))
    stage.classList.toggle('open', open)
    if (focus) {
      if (open) (cards[active] || close).focus({preventScroll:true})
      else toggle.focus({preventScroll:true})
    }
  }

  prints.forEach((item,index) => {
    const card = make('button', 'card', track)
    cards.push(card)
    const cover = make('span','cover',card)
    const image = make('img','',cover)
    image.alt = ''
    picture(image, item.src)
    const copy = make('span', 'copy', card)
    const line = make('span','line',copy)
    make('span','name',line,item.title)
    make('span','place',line,item.place)
    make('span','note',copy,item.text)
    make('span','action',copy,options.action)
    make('span','ordinal',card,String(index+1).padStart(2,'0'))
    listen(card, 'click', event => {
      if (suppressed && event.detail) return
      select(index,true)
    })
    listen(card,'focus', () => {
      if (!card.matches(':focus-visible')) return
      const vertical = track.scrollHeight > track.clientHeight + 1
      track.scrollTo({
        left: vertical ? 0 : card.offsetLeft - track.clientWidth * .055,
        top: vertical ? card.offsetTop : 0,
        behavior: motion.matches ? 'instant' : 'smooth'
      })
    })
  })
  select(0,false)
  openIndex(!!options.open,false)
  listen(toggle,'click',() => openIndex(true,true))
  listen(close,'click',() => openIndex(false,true))
  listen(stage,'keydown',event => {
    if (drawer.inert) return
    if (event.key === 'Escape') return openIndex(false,true)
    const i = cards.indexOf(event.target)
    if (i < 0) return
    const target = { ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+1,ArrowUp:i-1,Home:0,End:cards.length-1 }[event.key]
    if (target == null) return
    event.preventDefault()
    cards[Math.max(0, Math.min(cards.length-1,target))]?.focus({preventScroll:true})
  })

  listen(track,'wheel',event => {
    if (track.scrollWidth <= track.clientWidth) return
    if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
    const amount = event.deltaY * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? track.clientWidth : 1)
    const x = track.scrollLeft
    win.cancelAnimationFrame(frame)
    track.scrollLeft += amount
    if (track.scrollLeft !== x) event.preventDefault()
  },{passive:false})
  listen(track,'pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    win.cancelAnimationFrame(frame)
    suppressed = false
    if (track.scrollWidth <= track.clientWidth) return
    drag = { id:event.pointerId, start:event.clientX, x:event.clientX, t:event.timeStamp, v:0 }
  })
  listen(track,'pointermove', event => {
    if (event.pointerType === 'mouse') {
      const box = stage.getBoundingClientRect()
      cursor.style.left = (event.clientX-box.left) + 'px'
      cursor.style.top = (event.clientY-box.top) + 'px'
    }
    if (!drag || drag.id !== event.pointerId) return
    if (!suppressed && Math.abs(event.clientX - drag.start) <= 5) return
    if (!suppressed) {
      track.setPointerCapture(event.pointerId)
      stage.classList.add('dragging')
      suppressed = true
    }
    const distance = drag.x - event.clientX
    track.scrollLeft += distance
    const instant = distance / Math.max(12,event.timeStamp - drag.t)
    drag.v = .5 * drag.v + .5 * Math.max(-3,Math.min(3,instant))
    drag.x = event.clientX
    drag.t = event.timeStamp
  })
  function endDrag(event) {
    if (event.pointerId !== drag?.id) return
    const previous = drag
    drag = null
    stage.classList.remove('dragging')
    if (!suppressed || motion.matches || event.type === 'pointercancel') return
    let speed = previous.v * Math.exp((previous.t-event.timeStamp)/95)
    let time = win.performance.now()
    const coast = now => {
      const dt = Math.min(42, Math.max(1,now-time))
      time = now
      const x = track.scrollLeft
      track.scrollLeft += speed * dt
      speed *= Math.exp(-dt/185)
      if (Math.abs(speed) > .02 && track.scrollLeft !== x) frame = win.requestAnimationFrame(coast)
    }
    frame = win.requestAnimationFrame(coast)
  }
  listen(track,'pointerup',endDrag)
  listen(track,'pointercancel',endDrag)
  listen(track,'lostpointercapture',endDrag)
  listen(track,'pointerleave',event => {
    if (!suppressed) endDrag(event)
  })
  return () => {
    controller.abort()
    win.cancelAnimationFrame(frame)
    stage.remove()
  }
}
