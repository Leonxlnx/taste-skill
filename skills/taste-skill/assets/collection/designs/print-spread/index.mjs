export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const limit = (n, low, high) => Math.min(high, Math.max(low, n))
  const number = (n, fallback, low, high) => limit(Number.isFinite(n) ? n : fallback, low, high)
  const create = (tag, cls, parent, text) => {
    const el = doc.createElement(tag)
    el.className = cls
    if (text != null) el.textContent = text
    parent.append(el)
    return el
  }
  function source(value) {
    if (typeof value !== 'string' || !value.trim()) return ''
    if (/^data:image\/(?:jpeg|png|webp|avif);base64,/i.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol === 'file:' && doc.location.protocol === 'file:')) return url.href
    } catch {}
    return ''
  }
  const cleanups = []
  const listen = (target, type, fn, config) => {
    target.addEventListener(type, fn, config)
    cleanups.push(() => target.removeEventListener(type, fn, config))
  }
  let alive = true
  const host = create('div', 'print-spread', root)
  function dispose() {
    if (!alive) return
    alive = false
    for (const fn of cleanups.splice(0)) fn()
    host.remove()
  }
  const interactive = options.interactive !== false
  host.dataset.interactive = String(interactive)
  host.setAttribute('role', 'group')
  host.setAttribute('aria-label', options.label || 'Print collection')
  host.style.backgroundColor = options.background || '#ebe5d7'
  host.style.color = options.ink || '#253527'
  host.style.fontFamily = options.font || 'cursive'
  host.style.setProperty('--paper', options.paper || '#fffaf0')
  host.style.setProperty('--shadow', number(options.shadowOpacity, .19, 0, .6))
  const seconds = number(options.seconds, .56, .12, 2)
  host.style.setProperty('--travel', seconds + 's')
  const prints = []
  const list = Array.isArray(options.prints) ? options.prints : []
  for (const spec of list) {
    const src = source(spec?.image)
    if (!src) continue
    const button = create(interactive ? 'button' : 'span', 'ps-print', host)
    if (interactive) button.type = 'button'
    else button.setAttribute('role', 'img')
    button.setAttribute('aria-label', spec.alt || spec.caption || 'Print ' + (prints.length + 1))
    if (interactive) button.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown ArrowLeft ArrowRight Escape Home')
    const kind = ['photo','stamp'].includes(spec.kind) ? spec.kind : 'poster'
    const paper = create('span', 'ps-paper ps-' + kind, button)
    const photo = create('img', 'ps-image', paper)
    photo.alt = ''
    photo.draggable = false
    photo.src = src
    if (kind === 'photo' && spec.caption) create('span', 'ps-note', paper, spec.caption)
    const item = {button, spec, dx:0, dy:0, layer:prints.length + 1}
    prints.push(item)
    if (!interactive) continue
    listen(button, 'click', e => {
      if (e.detail && suppressed === item) { suppressed = null; return }
      raise(item)
      inspect(selected === item ? null : item)
    })
    listen(button, 'focus', () => {
      if (!button.matches(':focus-visible')) return
      raise(item)
      if (selected !== item) inspect(null)
    })
    listen(button, 'keydown', e => moveWithKeys(e, item))
  }
  if (!prints.length) return dispose
  let width = 0, height = 0, highest = prints.length
  let drag = null, selected = null, suppressed = null, gathered = false
  let intro = !!options.animateIn
  const spread = number(options.spread, 1, .1, 1.5)
  const scale = number(options.scale, 1, .5, 1.85)
  const tilt = number(options.tilt, 1, -3, 3)
  function raise(item) {
    if (item.layer !== highest) item.layer = ++highest
    item.button.style.zIndex = item.layer
  }
  function transform(x, y, angle, zoom) {
    return 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) rotate(' + angle + 'deg) scale(' + zoom + ')'
  }
  function pose(item) {
    const {x,y,w,h,angle,dx,dy,button} = item
    const focused = selected === item
    const held = drag?.item === item && drag.moved
    const centered = focused || gathered
    const left = centered ? width/2 : limit(x + dx * width, w*.28, width - w*.28)
    const top = centered ? height/2 : limit(y + dy * height, h*.28, height - h*.28)
    const zoom = focused ? Math.min(width*.82/w, height*.84/h, 3.2) : held ? 1.035 : 1
    const rotation = focused ? 0 : gathered ? angle*.45 : held ? angle*.63 : angle
    item.left = left
    item.top = top
    button.classList.toggle('ps-held', held)
    if (interactive) button.setAttribute('aria-pressed', String(focused))
    button.style.transform = transform(left, top, rotation, zoom)
  }
  function inspect(next) {
    selected = next
    for (const item of prints) pose(item)
  }
  function cancelIntro() {
    for (const item of prints) {
      item.motion?.cancel()
      item.motion = null
    }
  }
  function layout() {
    const w = host.clientWidth, h = host.clientHeight
    if (!alive || !w || !h || (width === w && height === h)) return
    cancelIntro()
    width = w
    height = h
    // Interpolate the two art-directed arrangements through square containers.
    const blend = limit((1.43 - w/h)/.79, 0, 1)
    const frameW = Math.min(w, h*1.72)
    const frameH = Math.min(h, w*1.63)
    const mix = (a,b) => a + (b-a)*blend
    const base = Math.min(frameW*mix(1,1.98), frameH*mix(1.69,1.23))
    const occupied = []
    for (const [i,item] of prints.entries()) {
      const {button,spec:s} = item
      const ratio = number(s.ratio, .75, .3, 3)
      const angle = number(s.angle, 0, -50, 50)*tilt
      const a = angle*Math.PI/180
      const cos = Math.abs(Math.cos(a)), sin = Math.abs(Math.sin(a))
      const size = Math.min(number(s.width,.24,.05,1)*base*scale, w*.94/(cos+sin/ratio), h*.94/(sin+cos/ratio))
      const halfX = size*(cos+sin/ratio)/2
      const halfY = size*(sin+cos/ratio)/2
      let x = mix(number(s.x,.5,0,1),number(s.phoneX,s.x ?? .5,0,1))
      let y = mix(number(s.y,.5,0,1),number(s.phoneY,s.y ?? .5,0,1))
      // Repeated entries from the editor still need an exposed edge to grab.
      for (let k=0;k<32 && occupied.some(p=>Math.hypot(p.x-x,p.y-y)<.067);k++) {
        const d = .096*Math.sqrt(k+1), phase = (i+k)*2.39996
        x = limit(.5+d*Math.cos(phase),.08,.92)
        y = limit(.5+d*Math.sin(phase),.08,.92)
      }
      occupied.push({x,y})
      item.x = limit(w/2+(x-.5)*frameW*spread,halfX+2,w-halfX-2)
      item.y = limit(h/2+(y-.5)*frameH*spread,halfY+2,h-halfY-2)
      Object.assign(item,{angle,w:size,h:size/ratio})
      Object.assign(button.style,{width:size+'px',height:item.h+'px',zIndex:item.layer})
      pose(item)
      if (intro && !reduce.matches && button.animate) {
        const from = transform(w*.5 + (item.x-w*.5)*.23, h*.5 + (item.y-h*.5)*.23, angle*.45, .96)
        item.motion = button.animate([{transform:from},{transform:button.style.transform}],
          {duration:seconds*1000, delay:i*155/prints.length, easing:'cubic-bezier(.16,.76,.19,1)', fill:'backwards'})
      }
    }
    intro = false
  }
  function down(e) {
    if (!e.isPrimary || e.button !== 0 || drag) return
    cancelIntro()
    suppressed = null
    const item = prints.find(p=>p.button.contains(e.target))
    const target = item?.button || host
    target.setPointerCapture(e.pointerId)
    drag = {item, id:e.pointerId, x:e.clientX, y:e.clientY, moved:false, left:item?.left, top:item?.top}
    if (item) raise(item)
    else {
      gathered = !selected
      inspect(null)
    }
  }
  function move(e) {
    if (drag?.id !== e.pointerId || !drag.item) return
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y
    if (!drag.moved && Math.hypot(dx,dy)<4) return
    const {item} = drag
    drag.moved = true
    if (selected) inspect(null)
    item.dx = (drag.left+dx-item.x)/width
    item.dy = (drag.top+dy-item.y)/height
    pose(item)
  }
  function release(e) {
    if (drag?.id !== e.pointerId) return
    const {item,moved} = drag
    drag = null
    if (item && moved) {
      suppressed = item
      item.dx = (item.left-item.x)/width
      item.dy = (item.top-item.y)/height
      pose(item)
    } else if (gathered) {
      gathered = false
      inspect(null)
    }
  }
  function moveWithKeys(e,item) {
    const delta = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if (drag || (!delta && e.key !== 'Escape' && e.key !== 'Home')) return
    e.preventDefault()
    cancelIntro()
    if (!delta) {
      if (!selected || e.key === 'Home') {
        highest = prints.length
        prints.forEach((v,i)=>{
          v.dx = v.dy = 0
          v.button.style.zIndex = v.layer = i+1
        })
      }
      inspect(null)
      return
    }
    raise(item)
    const step = e.shiftKey ? 36 : 10
    item.dx = (item.left-item.x+step*delta[0])/width
    item.dy = (item.top-item.y+step*delta[1])/height
    inspect(null)
  }
  if (interactive) {
    listen(host, 'pointerdown', down)
    listen(host, 'pointermove', move)
    for (const type of ['pointerup','pointercancel','lostpointercapture']) listen(host,type,release)
  }
  listen(reduce, 'change', cancelIntro)
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  cleanups.push(cancelIntro, () => observer.disconnect())
  layout()
  return dispose
}
