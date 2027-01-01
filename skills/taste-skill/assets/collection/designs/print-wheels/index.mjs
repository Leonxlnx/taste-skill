export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const events = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal: events.signal })
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
  const num = (n, fallback, low, high) => Number.isFinite(n) ? clamp(n, low, high) : fallback
  const mod = (n, total) => (n % total + total) % total
  const node = (parent, tag, className) => {
    const child = doc.createElement(tag)
    child.className = className
    parent.append(child)
    return child
  }
  function urlFor(value) {
    if (typeof value !== 'string' || !value.trim()) return null
    if (/^data:image\/(?:png|webp|jpeg|avif);base64,[A-Za-z0-9+/]+=*$/.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) return url.href
    } catch {}
    return null
  }
  const pictures = (Array.isArray(options.images) ? options.images : []).flatMap(item => {
    const src = urlFor(item?.src)
    if (!src) return []
    const focus = num(item.x, 50, 0, 100) + '% ' + num(item.y, 50, 0, 100) + '%'
    return [{ ...item, src, focus }]
  })
  const count = pictures.length
  // The study from the dish archive uses the actual print as the detail.
  // The seven original DOM nodes travel to and from the middle. No copy of
  // the current image appears elsewhere on the wheel.
  const display = Boolean(options.roundFocus) && count >= 3

  const shell = node(root, 'div', 'print-wheels')
  shell.setAttribute('role', 'region')
  shell.setAttribute('aria-label', options.label || 'Photo wheels')
  shell.tabIndex = count ? 0 : -1
  if (display) shell.classList.add('is-study')
  shell.style.backgroundColor = typeof options.paper === 'string' && win.CSS.supports('color', options.paper) ? options.paper : '#f4f3ef'
  const dial = node(shell, 'div', 'dial')
  dial.setAttribute('aria-hidden', 'true')
  const status = node(shell, 'span', 'description')
  status.setAttribute('aria-live', 'polite')
  status.setAttribute('aria-atomic', 'true')
  const tau = 2 * Math.PI
  const settle = num(options.settle, 510, 0, 1800)
  const diameter = num(options.diameter, 90, 50, 98) / 100
  const hole = display ? num(options.hole,.50,.38,.52) : num(options.hole, 0.19, 0.075, 0.52)
  const gap = num(options.gap, 0.036, 0, 0.25)
  const aspect = num(options.aspect, 0.708, 0.4, 1.6)
  const innerScale = num(options.innerScale, 0.97, 0.55, 1.45)
  const outerHeight = (1 - hole - gap) / (display ? 1 : (1 + innerScale))
  const innerHeight = outerHeight * innerScale
  const division = hole + innerHeight + gap * 0.5
  let position = 0, radius = 0
  function wheel(name, direction, size, angle, start, distance, height) {
    const track = node(dial, 'div', 'track ' + name)
    const pitch = tau / size
    const width = display ? Math.min(height,1.87*distance*Math.sin(pitch*.5)) : Math.min(height * aspect, 2 * distance * Math.tan(pitch / 2) * 0.89)
    const origin = angle * tau / 360
    const sequence = []
    for (let i = 0; i < size && count; i++) {
      // Prevent an identical pair where the repeating edit closes.
      const last = i === size - 1 && count > 2 && i % count === 0
      const index = mod(start + i + (last ? 1 : 0), count)
      sequence.push(index)
      const print = node(track, 'div', 'print')
      print.dataset.slot = i
      print.dataset.track = name
      print.style.transform = 'rotate(' + i * pitch + 'rad) translateY(var(--radius))'
      const img = node(print, 'img', 'frame')
      img.src = pictures[index].src
      img.style.objectPosition = pictures[index].focus
      img.alt = ''
      img.draggable = false
      if (display) {
        const {pixelWidth: w, centerX: x, centerY: y, radius: r} = pictures[index]
        if ([w,x,y,r].every(Number.isFinite) && w > 0 && r > 0 && w/r < 24) {
          Object.assign(img.style, {position:'absolute',height:'auto',maxWidth:'none',
             width:50*w/r+'%',left:50*(1-x/r)+'%',top:50*(1-y/r)+'%'})
        }
      }
    }
    return { track, direction, size, pitch, origin, distance, width, height:display ? width : height, sequence }
  }
  const outer = wheel('outer', 1, display ? count : Math.max(count, Math.round(num(options.outerCount, 16, 5, 40))),
    num(options.outerAngle, 7, -180, 180), Math.round(num(options.outerStart, 0, 0, count)), 1 - outerHeight / 2, outerHeight)
  const inner = display ? null : wheel('inner', -1, Math.round(num(options.innerCount, 7, 3, 26)),
    num(options.innerAngle, 16, -180, 180), Math.round(num(options.innerStart, 0, 0, count)), hole + innerHeight / 2, innerHeight)
  const rings = display ? [outer] : [outer, inner]
  const prints = display ? Array.from(outer.track.children) : []
  const orbit = outer.distance
  const spread = count <= 7 ? .655 : .5
  const magnify = display ? 2 * hole / outer.width : 1
  const edge = node(dial, 'div', 'edge')
  function layout() {
    const size = Math.min(shell.clientWidth, shell.clientHeight)
    if (!size || !count) return
    // Include the corner of the outermost print in the fitted diameter.
    radius = size * diameter / (2 * Math.hypot(1, outer.width / 2))
    dial.style.width = dial.style.height = 2 * radius + 'px'
    for (const ring of rings) {
      ring.track.style.setProperty('--pw', radius * ring.width + 'px')
      ring.track.style.setProperty('--ph', radius * ring.height + 'px')
      ring.track.style.setProperty('--radius', -radius * ring.distance + 'px')
    }
    edge.style.setProperty('--blur', num(options.edgeBlur, 2.5, 0, 7) * Math.min(1.7, radius / 300) + 'px')
    paint()
  }
  function paint() {
    for (const ring of rings) {
      const angle = ring.origin - position * ring.direction * ring.pitch
      ring.track.style.transform = 'rotate(' + angle + 'rad)'
      if (display) {
        for (let i=0; i<prints.length; i++) {
          const delta = mod(i - position + count/2,count) - count/2
          const t = Math.abs(delta)/spread
          const lift = t<1 ? .5 + .5*Math.cos(t*Math.PI) : 0
          const angle = i*ring.pitch
          const turn = -(delta*ring.pitch+ring.origin)
          const y = -radius * orbit * (1-lift)
          prints[i].style.transform = 'rotate('+angle+'rad) translateY('+y+'px) rotate('+turn+'rad) scale('+(1+(magnify-1)*lift)+')'
        }
      }
    }
  }
  function announce() {
    if (!count) return
    status.textContent = rings.map(ring => {
      const slot = mod(Math.round(position * ring.direction), ring.size)
      const item = pictures[ring.sequence[slot]]
      return (slot + 1) + ' / ' + ring.size + ' ' + (item.alt || '')
    }).join('. ')
    if (display) {
      const index=outer.sequence[mod(Math.round(position),outer.size)]
      root.dispatchEvent(new win.CustomEvent('wheel:select',{detail:{index,alt:pictures[index].alt||''}}))
    }
  }
  let frame = 0, goal = position
  function stop() {
    win.cancelAnimationFrame(frame)
    frame = 0
  }
  function go(next) {
    stop()
    goal = next
    const from = position, travel = goal - from
    const finish = () => {
      frame = 0
      position = goal
      paint()
      announce()
    }
    if (motion.matches || !settle || Math.abs(travel) < 0.001) return finish()
    const start = win.performance.now()
    const duration = settle * clamp(Math.sqrt(Math.abs(travel)), 0.58, 2.2)
    function tick(now) {
      const t = clamp((now - start) / duration, 0, 1)
      if (t >= 1) return finish()
      position = from + travel * (1 - (1 - t) ** 3)
      paint()
      frame = win.requestAnimationFrame(tick)
    }
    frame = win.requestAnimationFrame(tick)
  }
  listen(motion, 'change', () => { if (frame) go(goal) })
  listen(shell, 'keydown', event => {
    if (pointer || !count || event.ctrlKey || event.metaKey || event.altKey) return
    const anchor = frame ? goal : Math.round(position)
    let target
    if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = outer.size - 1
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = anchor + 1
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = anchor - 1
    else return
    event.preventDefault()
    go(target)
  })

  listen(root, 'wheel:go', event => {
    const index = event.detail?.index
    if (!display || !Number.isInteger(index) || index<0 || index>=count) return
    const slot = outer.sequence.indexOf(index)
    go(slot + Math.round((position-slot)/count)*count)
  })
  let pointer = null
  function local(event, rect) {
    const x = (event.clientX - rect.left) / rect.width * 2 - 1
    const y = (event.clientY - rect.top) / rect.height * 2 - 1
    return { x, y, angle: Math.atan2(y, x), r: Math.hypot(x, y) }
  }
  listen(shell, 'pointerdown', event => {
    if (pointer || !event.isPrimary || event.button !== 0 || !radius) return
    stop()
    const rect = dial.getBoundingClientRect()
    const p = local(event, rect)
    const tile = event.target.closest('[data-slot]')
    const linear = p.r < hole * 0.94 || p.r > 1.08
    if (display && event.pointerType==='touch' && !linear && !tile) return
    const ring = display ? outer : tile ? (tile.dataset.track === 'outer' ? outer : inner)
      : (p.r >= division || linear ? outer : inner)
    pointer = {
      id:event.pointerId, rect, linear, ring, start:p, last:p, time:event.timeStamp,
      hit:tile?.dataset.slot, moved:false, velocity:0
    }
    shell.classList.add('is-held')
    shell.setPointerCapture(pointer.id)
  })
  listen(shell, 'pointermove', event => {
    const drag = pointer
    if (drag?.id !== event.pointerId) return
    const p = local(event, drag.rect)
    if (!drag.moved && Math.hypot(p.x - drag.start.x, p.y - drag.start.y) * radius < 4) return
    drag.moved = true
    let increment
    if (drag.linear) {
      increment = -(p.x - drag.last.x) / (outer.pitch * outer.distance)
    } else {
      const difference = p.angle - drag.last.angle
      // Unwrap across the branch cut. Ignore angles very close to the hub.
      const radians = Math.atan2(Math.sin(difference), Math.cos(difference))
      increment = Math.min(p.r, drag.last.r) < 0.09 ? 0 : -radians / (drag.ring.pitch * drag.ring.direction)
    }
    const dt = Math.max(8, event.timeStamp - drag.time)
    drag.velocity = 0.5 * drag.velocity + 0.5 * increment / dt
    drag.time = event.timeStamp
    drag.last = p
    position += increment
    paint()
  })
  function release(event) {
    const drag = pointer
    if (drag?.id !== event.pointerId) return
    pointer = null
    shell.classList.remove('is-held')
    if (!drag.moved && drag.hit !== undefined && event.type === 'pointerup') {
      const slot = Number(drag.hit) * drag.ring.direction
      return go(slot + Math.round((position - slot) / drag.ring.size) * drag.ring.size)
    }
    const coast = event.type === 'pointerup' && event.timeStamp - drag.time < 100 && !motion.matches
    go(Math.round(position + (coast ? clamp(115 * drag.velocity, -2.35, 2.35) : 0)))
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(shell, type, release)
  const observer = new win.ResizeObserver(layout)
  observer.observe(shell)
  layout()
  announce()
  return () => {
    events.abort()
    observer.disconnect()
    stop()
    shell.remove()
  }
}
