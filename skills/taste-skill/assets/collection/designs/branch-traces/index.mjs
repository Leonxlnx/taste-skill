export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
  const num = (n, fallback, low, high) => clamp(Number.isFinite(n) ? n : fallback, low, high)
  const make = (parent, tag, cls, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const life = new win.AbortController()
  const listen = (element, type, cb) => element.addEventListener(type, cb, { signal: life.signal })
  const media = win.matchMedia('(prefers-reduced-motion: reduce)')
  const interactive = options.interactive === true
  const deadline = Math.round(num(options.deadline, 0, 0, 1000000))
  const tail = Math.round(num(options.tail, 5, 0, 10000))
  const cleanColor = (value, fallback) => typeof value === 'string' && win.CSS.supports('color', value) ? value : fallback
  const palette = {
    text: cleanColor(options.text, '#e0e6ef'), muted: cleanColor(options.muted, '#a1abbb'),
    edge: cleanColor(options.outline, '#3b4855'), track: cleanColor(options.track, '#192029'),
    cutoff: cleanColor(options.cutoff, '#ff8070')
  }
  const host = make(root, 'div', 'branch-traces')
  host.setAttribute('role', 'group')
  host.setAttribute('aria-label', options.label || 'Project progress')
  host.style.backgroundColor = options.background || '#0c1016'
  host.style.fontFamily = options.font || 'Inter Tight, sans-serif'
  const variable = (key, value) => host.style.setProperty('--bt-' + key, value)
  for (const [k,v] of Object.entries(palette)) variable(k, v)
  let peak = 1, high = 1, days = 1, last = deadline
  const lanes = (Array.isArray(options.lanes) ? options.lanes : []).map(raw => {
    const counts = (Array.isArray(raw.counts) ? raw.counts : []).map(n => Number.isFinite(n) && n > 0 ? n : 0)
    const totals = [0]
    for (const n of counts) {
      totals.push(totals[totals.length - 1] + n)
      peak = Math.max(peak, n)
    }
    const markers = [...new Set((raw.markers || []).filter(t => Number.isSafeInteger(t) && t > 0))].sort((a,b) => a-b)
    days = Math.max(days, counts.length)
    last = Math.max(last, days, markers.at(-1) || 0)
    high = Math.max(high, totals.at(-1))
    return { raw, counts, totals, markers, color: cleanColor(raw.color, palette.text) }
  })
  if (!lanes.length) return () => host.remove()
  const horizon = last + tail
  const branches = options.showBranches !== false || options.showPlot === false
  const chart = options.showPlot !== false
  const map = branches ? make(host, 'div', 'bt-map') : null
  const plot = chart ? make(host, 'div', 'bt-plot') : null
  const size = num(options.size, 1, .7, 1.65)
  const line = num(options.stroke, 1.55, .55, 4)
  const duration = num(options.duration, 460, 0, 1800)
  const intake = Array.isArray(options.intake) ? options.intake : []
  const measure = options.unit || ''
  const period = options.interval || 'Day'
  const printable = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })
  let selected = Math.round(num(options.selected, 0, 0, lanes.length - 1))
  let active = selected, needle = null, frame = 0, origin = null
  let geometry = null, axes = null, readout = null
  const sourceStages = []
  function canvas(parent) {
    if (!parent) return null
    const node = make(parent, 'canvas', '')
    node.setAttribute('aria-hidden', 'true')
    const ctx = node.getContext('2d')
    return (w,h) => {
      const ratio = Math.min(2.5, win.devicePixelRatio || 1, 8192 / Math.max(w, h))
      const width = Math.max(1, Math.round(w * ratio)), height = Math.max(1, Math.round(h * ratio))
      if (node.width !== width || node.height !== height) {
        node.width = width
        node.height = height
      }
      ctx.setTransform(width / w, 0, 0, height / h, 0, 0)
      ctx.clearRect(0,0,w,h)
      return ctx
    }
  }
  const links = canvas(map), graph = canvas(plot)
  if (map) {
    origin = make(map, 'div', 'bt-in')
    const strip = make(origin, 'div', 'bt-rail')
    for (const text of intake) {
      const mark = make(strip, 'span', 'bt-knot')
      const stage = make(origin, 'span', 'bt-stage', text)
      sourceStages.push({ mark, stage })
    }
    lanes.forEach((lane,i) => {
      const button = make(map, interactive ? 'button' : 'div', 'bt-lane')
      lane.element = button
      button.style.setProperty('--bt-tint', lane.color)
      make(button, 'span', 'bt-label', lane.raw.title)
      const rail = make(button, 'span', 'bt-rail')
      lane.knots = lane.markers.map(day => {
        const knot = make(rail, 'span', 'bt-knot')
        knot.style.left = (6 + 82 * day / horizon) + '%'
        return knot
      })
      if (!interactive) return
      button.type = 'button'
      button.setAttribute('aria-label', lane.raw.title)
      button.setAttribute('aria-pressed', String(i === selected))
      listen(button, 'pointerenter', e => { if (e.pointerType === 'mouse') activate(i) })
      listen(button, 'pointerleave', e => { if (e.pointerType === 'mouse') activate(selected) })
      listen(button, 'focus', () => { if (button.matches(':focus-visible')) activate(i) })
      listen(button, 'blur', () => activate(selected))
      listen(button, 'click', () => choose(i))
      listen(button, 'keydown', e => {
        const target = { ArrowRight: i+1, ArrowDown: i+1, ArrowLeft: i-1, ArrowUp: i-1, Home: 0, End: lanes.length-1, Escape: selected }[e.key]
        if (typeof target !== 'number' || e.metaKey || e.ctrlKey || e.altKey) return
        e.preventDefault()
        const index = (target + lanes.length) % lanes.length
        lanes[index].element.focus()
        choose(index)
      })
    })
  }
  function choose(index) {
    selected = index
    activate(index, true)
    options.onSelect?.(lanes[index].raw, index)
  }
  function activate(i, force = false) {
    if (i === active && !force) return
    active = i
    needle = null
    paintSelection()
    energize()
    drawPlot()
  }
  function paintSelection() {
    if (!map) return
    lanes.forEach((lane,i) => {
      lane.element.classList.toggle('bt-hot', i === active)
      if (interactive) lane.element.setAttribute('aria-pressed', String(i === selected))
      lane.knots.forEach((k,j) => k.classList.toggle('bt-inspected', i === active && needle === lane.markers[j]))
    })
  }
  function drawLinks(phase = 1) {
    if (!geometry) return
    const {w,h,x,y} = geometry
    const c = links(w,h)
    const connect = (lane, highlighted) => {
      const {x: end, y: row} = lane
      const lift = (end - x) * .52
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x + lift, y, end - lift, row, end + .5, row)
      c.lineWidth = highlighted ? line : line * .8
      c.strokeStyle = highlighted ? lane.color : palette.edge
      c.globalAlpha = highlighted ? .92 : .78
      c.stroke()
      if (highlighted && phase < 1) {
        const t = phase, u = 1 - t
        const px = u*u*u*x + 3*u*u*t*(x + lift) + 3*u*t*t*(end - lift) + t*t*t*end
        const py = y + (row - y) * t*t*(3 - 2*t)
        c.fillStyle = lane.color
        c.beginPath()
        c.arc(px, py, Math.sin(Math.PI * t) * line * 2.2, 0, 2 * Math.PI)
        c.fill()
      }
    }
    lanes.forEach((lane,i) => { if (i !== active) connect(lane, false) })
    connect(lanes[active], true)
    c.globalAlpha = 1
  }
  function energize() {
    win.cancelAnimationFrame(frame)
    if (!map || !duration || media.matches || doc.hidden) return drawLinks()
    const begin = win.performance.now()
    const step = now => {
      if (life.signal.aborted) return
      const ratio = media.matches || doc.hidden ? 1 : clamp((now - begin) / duration, 0, 1)
      drawLinks(ratio)
      if (ratio < 1) frame = win.requestAnimationFrame(step)
    }
    frame = win.requestAnimationFrame(step)
  }
  function dayText(day) {
    const lane = lanes[active]
    const values = [period + ' ' + day, lane.raw.title]
    if (day > lane.counts.length) return values.join(' · ')
    const count = printable.format(lane.counts[day - 1])
    const cumulative = printable.format(lane.totals[day])
    const unit = lane.totals[day] === 1 && options.unitSingular ? options.unitSingular : measure
    return values.join(' · ') + '\n' + cumulative + ' ' + unit + ' (+' + count + ')'
  }
  function inspect(day) {
    if (needle === day || !interactive) return
    needle = day
    paintSelection()
    drawPlot()
    if (day != null) {
      const lane = lanes[active]
      if (day <= lane.counts.length) options.onInspect?.(lane.raw, day, lane.counts[day - 1], lane.totals[day])
    }
  }
  const lengthOf = lane => Math.max(1, lane.counts.length)
  if (plot) {
    plot.setAttribute('role', interactive ? 'slider' : 'img')
    if (interactive) {
      plot.tabIndex = 0
      plot.setAttribute('aria-valuemin', '1')
      readout = make(plot, 'div', 'bt-readout')
      readout.style.fontFamily = options.captionFont || 'IBM Plex Mono, monospace'
      readout.setAttribute('aria-hidden','true')
      readout.hidden = true
      const seek = e => {
        if (!axes) return
        const bounds = plot.getBoundingClientRect()
        const x = (e.clientX - bounds.left) * axes.w / bounds.width
        inspect(clamp(Math.round((x - axes.left) / axes.dx), 1, lengthOf(lanes[active])))
      }
      listen(plot, 'pointermove', seek)
      listen(plot, 'pointerdown', seek)
      listen(plot, 'pointercancel', () => inspect(null))
      listen(plot, 'pointerleave', e => { if (e.pointerType === 'mouse' && !plot.matches(':focus-visible')) inspect(null) })
      listen(plot, 'focus', () => { if (plot.matches(':focus-visible') && needle == null) inspect(lengthOf(lanes[active])) })
      listen(plot, 'blur', () => inspect(null))
      listen(plot, 'keydown', e => {
        if (e.metaKey || e.ctrlKey || e.altKey) return
        if (e.key === 'Escape') return inspect(null)
        const max = lengthOf(lanes[active]), current = needle || max
        const target = { ArrowLeft: current - 1, ArrowDown: current - 1, ArrowRight: current + 1, ArrowUp: current + 1, PageUp: current + 5, PageDown: current - 5, Home: 1, End: max }[e.key]
        if (typeof target !== 'number') return
        e.preventDefault()
        inspect(clamp(target, 1, max))
      })
    }
  }

  function drawPlot() {
    if (!axes) return
    const {w,h,left,right,top,bottom,dx} = axes
    const c = graph(w,h), lane = lanes[active]
    const x = t => left + dx * t
    const y = total => bottom - total / high * (bottom - top)
    const segment = (x1,y1,x2,y2,stroke,opacity,width = 1) => {
      c.beginPath()
      c.moveTo(x1,y1)
      c.lineTo(x2,y2)
      c.strokeStyle = stroke
      c.lineWidth = width
      c.globalAlpha = opacity
      c.stroke()
    }
    const dot = (px,py,r,color) => {
      c.beginPath()
      c.arc(px,py,r,0,Math.PI*2)
      c.fillStyle = color
      c.fill()
    }
    c.lineJoin = 'round'
    c.lineCap = 'round'
    if (deadline > 0) {
      const start = x(deadline)
      c.save()
      c.beginPath()
      c.rect(start, top, right - start, bottom - top)
      c.clip()
      const spacing = clamp((bottom - top)*.06, 7, 17)
      const length = bottom - top
      for (let a = start - length; a < right; a += spacing) {
        const fade = clamp(1 - (a + length * .5 - start) / Math.max(1,right - start), .32, 1)
        segment(a,bottom,a + length,top,palette.cutoff,.24 * fade)
      }
      c.restore()
      segment(start,top,start,bottom,palette.cutoff,.76,1.15)
    }
    segment(left,bottom,right,bottom,palette.edge,.9)
    for (const day of lane.markers) {
      const marker = needle === day ? lane.color : palette.muted
      segment(x(day),top,x(day),bottom,palette.edge,.72)
      c.save()
      c.translate(x(day), bottom + clamp(h * .058, 6, 19))
      c.rotate(Math.PI / 4)
      c.fillStyle = marker
      c.globalAlpha = needle === day ? 1 : .72
      const side = clamp(h * .0185, 4, 8)
      c.fillRect(-side / 2, -side / 2, side, side)
      c.restore()
    }
    // Harmonic mean slopes keep flat intervals horizontal and stop the spline overshooting.
    function trace(series) {
      const { totals, counts } = series
      const slope = i => {
        if (i === 0) return counts[0] || 0
        if (i === counts.length) return counts[i-1]
        const a = counts[i-1], b = counts[i]
        return a && b ? 2 * a * b / (a + b) : 0
      }
      c.beginPath()
      c.moveTo(x(0), y(0))
      for (let i = 1; i < totals.length; i++) {
        c.bezierCurveTo(x(i-1) + dx/3, y(totals[i-1] + slope(i-1)/3),
          x(i) - dx/3, y(totals[i] - slope(i)/3), x(i), y(totals[i]))
      }
    }
    trace(lane)
    c.lineTo(x(lane.counts.length), bottom)
    c.lineTo(left,bottom)
    c.closePath()
    const tint = c.createLinearGradient(0, y(lane.totals.at(-1)), 0, bottom + 1)
    tint.addColorStop(0, lane.color)
    tint.addColorStop(1, 'transparent')
    c.fillStyle = tint
    c.globalAlpha = .23
    c.fill()
    c.globalAlpha = .9
    c.fillStyle = lane.color
    const bandwidth = Math.max(.5, Math.min(dx * .83, (right - left) * .046))
    for (let i = 0; i < lane.counts.length; i++) {
      const bar = lane.counts[i] / peak * (bottom - top) * .175
      c.fillRect(x(i + .5) - bandwidth / 2,bottom - bar,bandwidth,bar)
    }
    const lineOf = (series, current) => {
      trace(series)
      c.strokeStyle = series.color
      c.lineWidth = line * (current ? 1.18 : .86)
      c.globalAlpha = current ? 1 : .69
      c.stroke()
      dot(x(series.counts.length), y(series.totals.at(-1)), current ? line * 2.25 : line * 1.7, series.color)
    }
    lanes.forEach((s,i) => { if (i !== active) lineOf(s,false) })
    lineOf(lane,true)
    plot.setAttribute('aria-label', interactive ? lane.raw.title + ', ' + measure : lanes.map(s => s.raw.title + ', ' + printable.format(s.totals.at(-1)) + ' ' + measure).join('. '))
    if (!interactive) return
    const max = lengthOf(lane)
    plot.setAttribute('aria-valuemax', String(max))
    plot.setAttribute('aria-valuenow', String(needle || max))
    plot.setAttribute('aria-valuetext', dayText(needle || max))
    readout.hidden = needle == null
    if (needle != null) {
      const px = x(needle), py = y(lane.totals[needle] || 0)
      segment(px,top,px,bottom,palette.text,.62)
      c.globalAlpha = 1
      dot(px,py,5,lane.color)
      dot(px,py,2.4,palette.track)
      readout.textContent = dayText(needle)
      readout.style.maxWidth = Math.max(90, w - 10) + 'px'
      const rw = readout.offsetWidth, rh = readout.offsetHeight
      readout.style.left = clamp(px + rw + 16 < w ? px + 13 : px - rw - 13, 0, w - rw) + 'px'
      readout.style.top = clamp(py - rh - 8, 0, Math.max(0, h - rh)) + 'px'
    }
  }
  function position(node, x, y, w, h) {
    Object.assign(node.style, { left: x+'px', top: y+'px', width: w+'px', height: h+'px' })
  }
  function layout() {
    const width = host.clientWidth, height = host.clientHeight
    if (!width || !height || life.signal.aborted) return
    const both = branches && chart
    const stacked = both && (width < 620 || (width < 910 && height > width * .81))
    const part = num(options.branchWidth, .555, .38, .68)
    const mw = both && !stacked ? Math.round(width * part) : width
    const minimum = lanes.length * 33 + 12
    const mh = Math.max(minimum, stacked ? Math.round(height * part) : height)
    if (map) {
      position(map,0,0,mw,mh)
      const step = Math.min((mh - 12) / lanes.length * .91, mw * .167, 126)
      const font = clamp(Math.min(mw * .0255, step * .264), 12, 20) * size
      const bar = clamp(Math.min(mw * .058, step * .45), 15, 50)
      const x = mw * .343, y = mh / 2 + font * .44
      const gap = Math.min(9,step*.082)
      const reach = font * 1.18 + gap + bar
      variable('font', font + 'px')
      variable('high', bar + 'px')
      variable('knot', clamp(bar * .26, 5, 12) + 'px')
      geometry = {w:mw, h:mh, x, y}
      position(origin, -1, y - bar/2, x+1, bar)
      sourceStages.forEach(({stage,mark},i) => {
        const fraction = sourceStages.length === 1 ? .81 : .27 + .625 * i / (sourceStages.length - 1)
        stage.style.left = mark.style.left = fraction * 100 + '%'
        stage.style.width = x * .87 / sourceStages.length + 'px'
      })
      lanes.forEach((lane,i) => {
        const offset = num(lane.raw.offset, i / Math.max(1,lanes.length - 1), 0, 1)
        lane.x = mw * (.516 + .19 * offset)
        lane.y = y + (i - (lanes.length - 1)/2) * step
        position(lane.element, lane.x, lane.y + bar/2 - reach, mw - lane.x, reach)
      })
      drawLinks()
    }
    if (plot) {
      const pw = both && !stacked ? width - mw : width
      const ph = Math.max(85, stacked ? height - mh : height)
      const w = Math.min(pw * .9, ph * 2.66)
      const h = Math.min(ph * .93, w * .72)
      const x = (both && !stacked ? mw : 0) + (pw - w) / 2
      const y = (stacked ? mh : 0) + (ph - h) / 2
      position(plot, x, y, w, h)
      const left = Math.max(5,w * .025), right = w - left
      axes = { w,h,left,right,top:h*.076,bottom:h*.884,dx:(right - left) / Math.max(1,horizon) }
      variable('note', clamp(w*.026, 11.5, 14) + 'px')
      drawPlot()
    }
  }
  paintSelection()
  layout()
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  return () => {
    life.abort()
    observer.disconnect()
    win.cancelAnimationFrame(frame)
    host.remove()
  }
}
