export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const limit = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
  const num = (x, fallback, lo, hi) => limit(Number.isFinite(x) ? x : fallback, lo, hi)
  const hex = (x, fallback) => typeof x === 'string' && /^#[\da-f]{6}$/i.test(x) ? x : fallback
  const add = (parent, tag, cls, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (target, type, fn) => target.addEventListener(type, fn, {signal: events.signal})
  function url(src) {
    if (typeof src !== 'string' || !src.trim()) return ''
    if (/^data:image\/(?:png|avif|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/i.test(src)) return src
    try {
      const parsed = new URL(src, doc.baseURI)
      if (['https:', 'http:', 'blob:'].includes(parsed.protocol) ||
          (parsed.protocol === 'file:' && doc.location.protocol === 'file:')) return parsed.href
    } catch {}
    return ''
  }
  const host = add(root, 'div', 'lit-matrix')
  const interactive = options.interactive !== false
  const items = (Array.isArray(options.items) ? options.items : []).filter(Boolean).slice(0, 144)
  const center = options.center || {}
  const columns = Math.round(num(options.columns, 10, 2, 18))
  const rows = Math.round(num(options.rows, 4, 2, 12))
  const stagger = num(options.stagger, .19, -.46, .46)
  const fill = num(options.fill, .705, .52, .9)
  const scale = num(options.centerSize, 1.55, 1.1, 1.95)
  const fade = num(options.falloff, .85, 0, 1)
  const light = num(options.light, 1, 0, 2)
  const duration = num(options.duration, 460, 0, 1800)
  host.setAttribute('role', interactive ? 'group' : 'img')
  host.setAttribute('aria-label', options.alt || 'Illuminated icon matrix')
  host.style.backgroundColor = hex(options.background, '#080809')
  host.style.setProperty('--lm-base', hex(options.material, '#202126'))
  host.style.setProperty('--lm-radius', num(options.radius, .255, 0, .5) * 100 + '%')
  host.style.setProperty('--lm-speed', duration * .44 + 'ms')
  host.style.setProperty('--lm-lamp', light)
  const sources = new Map()
  function paint(node, item, main) {
    if (!sources.has(item.src)) sources.set(item.src, url(item.src))
    const path = sources.get(item.src)
    node.replaceChildren()
    const mark = add(node, 'span', 'lm-glyph')
    mark.style.width = mark.style.height = (main ? 68 : 46) * num(item.scale, 1, .48, 1.32) + '%'
    if (item.preserveColor && path) {
      const image = add(mark, 'img', 'lm-original')
      image.alt = ''
      image.draggable = false
      image.src = path
    } else if (path) {
      const ink = add(mark, 'span', 'lm-ink')
      ink.style.maskImage = 'url(' + JSON.stringify(path) + ')'
    }
    node.style.setProperty('--lm-a', hex(item.from, '#85fdd9'))
    node.style.setProperty('--lm-b', hex(item.to, '#69a5e6'))
    if (main) node.style.setProperty('--lm-face', hex(item.face, hex(item.to, '#ef4a16')))
    if (interactive) node.setAttribute('aria-label', main ?
      (item.label || 'Center') + ' · ' + (options.resetLabel || 'Reset to') + ' ' + (center.label || 'default') : item.label || 'Tool')
  }
  function key(cls) {
    const node = add(host, interactive ? 'button' : 'div', 'lm-key ' + cls)
    if (interactive) {
      node.type = 'button'
      node.tabIndex = -1
    }
    return node
  }
  const main = key('lm-main')
  paint(main, center, true)
  const entries = []
  const repeat = options.repeat !== false
  const count = !repeat ? items.length : items.length ? columns * rows : 0
  for (let i = 0; i < count; i++) {
    const item = items[i % items.length]
    const node = key('lm-small')
    paint(node, item, false)
    entries.push({node, item, i})
  }
  const home = {node: main, item: center, i: -1, x: 0, y: 0}
  const keys = [home, ...entries]
  const pulses = new Map()
  let ordered = [home]
  let selected = home, tab = home, pitch = 1, lamp = null
  if (interactive) main.tabIndex = 0
  function aim(entry) {
    lamp = entry
    for (const {node, x, y} of entries) {
      const focus = entry && entry !== home ? Math.hypot(entry.x - x, entry.y - y) / pitch : Infinity
      node.style.setProperty('--lm-boost', Math.max(0, 1 - focus * .55))
    }
  }
  function jump(entry) {
    tab.node.tabIndex = -1
    entry.node.tabIndex = 0
    tab = entry
  }
  function choose(entry) {
    selected = selected === entry ? home : entry
    paint(main, selected.item, true)
    for (const tile of entries) tile.node.setAttribute('aria-pressed', String(tile === selected))
    for (const anim of pulses.values()) anim.cancel()
    pulses.clear()
    if (!motion.matches && duration && main.animate) {
      for (const tile of keys) {
        const d = Math.hypot(entry.x - tile.x, entry.y - tile.y) / pitch
        const power = tile === entry || tile === home ? 1.52 : 1 + .68 / (1 + d * .26)
        const effect = tile.node.animate([
          {filter: 'brightness(1)'}, {filter: 'brightness('+power+')', offset: .21},
          {filter: 'brightness(1)'}
        ], {duration, delay: d * duration * .117, easing: 'ease-out'})
        pulses.set(tile, effect)
        effect.onfinish = () => { if (pulses.get(tile) === effect) pulses.delete(tile) }
      }
    }
    if (typeof options.onSelect === 'function') options.onSelect(selected.item, selected.i)
  }
  if (interactive) {
    for (const entry of keys) {
      const {node} = entry
      if (entry !== home) node.setAttribute('aria-pressed','false')
      listen(node, 'pointerenter', event => { if (event.pointerType !== 'touch') aim(entry) })
      listen(node, 'pointerleave', () => { if (lamp === entry) aim(null) })
      listen(node, 'focus', () => { jump(entry); if (node.matches(':focus-visible')) aim(entry) })
      listen(node, 'blur', () => { if (lamp === entry) aim(null) })
      listen(node, 'click', () => choose(entry))
      listen(node, 'keydown', event => {
        if (event.key === 'Escape' || event.key === 'Home') {
          if (event.key === 'Escape') choose(home)
          event.preventDefault()
          main.focus({preventScroll: true})
          return
        }
        if (event.altKey || event.metaKey || event.ctrlKey) return
        if (event.key === 'End' || event.key === 'PageDown' || event.key === 'PageUp') {
          event.preventDefault()
          const target = event.key === 'End' ? ordered.length - 1 :
            limit(ordered.indexOf(entry) + (event.key === 'PageDown' ? 1 : -1), 0, ordered.length - 1)
          ordered[target].node.focus({preventScroll: true})
          return
        }
        const vector = {ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0]}[event.key]
        if (!vector) return
        event.preventDefault()
        let best = Infinity, next
        const [u,v] = vector
        for (const candidate of keys) {
          const dx = candidate.x - entry.x, dy = candidate.y - entry.y
          const forward = dx * u + dy * v
          const score = forward + Math.abs(dx * v - dy * u) * 1.55
          if (candidate.show !== false && forward > pitch * .3 && score < best) {
            best = score
            next = candidate
          }
        }
        next?.node.focus({preventScroll: true})
      })
    }
    listen(motion,'change', () => { if (motion.matches) for (const anim of pulses.values()) anim.cancel() })
  }

  function place(node, x, y, d) {
    Object.assign(node.style, {width: d+'px', height: d+'px', left: x+'px', top: y+'px'})
  }
  function layout() {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    // Repack the same symbols in portrait, keeping the center between rows.
    const short = Math.min(rows, columns), long = Math.max(rows, columns)
    const horizontal = w >= h * 1.08
    const tall = !horizontal && columns > rows
    let across = tall ? rows : columns, down = tall ? columns : rows
    if (Math.max(w,h) / Math.min(w,h) < long / short * .84) {
      across = Math.min(Math.floor(rows * columns / 4) * 2, Math.round(limit(Math.sqrt(rows * columns * w / h) / 2, 1, 9)) * 2)
      down = Math.max(2, Math.floor(rows * columns / across / 2) * 2)
    }
    // A real list of integrations must not duplicate entries, obscure controls
    // under the centre or lose a chosen item when the aspect ratio changes.
    let cells = null
    if (!repeat) {
      function plan(nx,ny) {
        const slots = []
        const clear = fill * (1 + scale) * .5 + .025
        for (let j=0;j<ny;j++) for(let i=0;i<nx;i++) {
          const u = i - (nx-1)*.5 + (j%2-.5)*stagger
          const v = j - (ny-1)*.5
          if (Math.max(Math.abs(u),Math.abs(v)) < clear) continue
          // Prefer the quiet middle of the grid when there are spare cells.
          slots.push({u,v,rank:(u/nx)**2+(v/ny)**2})
        }
        return slots
      }
      const ratio=limit(w/h,.35,5)
      const minimum=Math.max(2,entries.length)
      across=Math.round(limit(Math.sqrt((minimum+4)*ratio)/2,1,10))*2
      down=Math.max(2,Math.ceil((minimum+4)/across/2)*2)
      cells=plan(across,down)
      while(cells.length<entries.length){
        if(across/down<ratio)across+=2
        else down+=2
        cells=plan(across,down)
      }
      cells=cells.sort((a,b)=>a.rank-b.rank).slice(0,entries.length).sort((a,b)=>a.v-b.v||a.u-b.u)
    }
    pitch = Math.min(w / (across + Math.max(.09,Math.abs(stagger)+fill-1+.04)), h / (down + .08))
    const d = pitch * fill
    home.x = w / 2
    home.y = h / 2
    place(main, home.x, home.y, d * scale)
    for (const entry of entries) {
      const {node, i} = entry, row = Math.floor(i / across)
      const col = i % across
      const x = (cells ? cells[i].u : col - (across - 1) / 2 + (row % 2 - .5) * stagger) * pitch
      const y = (cells ? cells[i].v : row - (down - 1) / 2) * pitch
      entry.x = home.x + x
      entry.y = home.y + y
      entry.show = !repeat || row < down && Math.max(Math.abs(x),Math.abs(y)) > d * scale * .29
      node.hidden = !entry.show
      if (!entry.show) continue
      place(node, entry.x, entry.y, d)
      const u = Math.abs(x) / (pitch * across * .5), v = Math.abs(y) / (pitch * down * .5)
      const edge = limit((u ** 4) * 1.25 + v ** 3 * (y > 0 ? 1.13 : .21), 0, 1)
      const shade = limit((1.68 - Math.hypot(x, y) / pitch) * .66, 0, .78)
      node.style.setProperty('--lm-alpha', (1 - fade * edge) * (1 - shade))
    }
    if (interactive) ordered = [home, ...entries.filter(e => e.show).sort((a,b) => a.y-b.y || a.x-b.x)]
    if (tab.show === false) jump(home)
    if (lamp) aim(lamp)
  }
  const observer = new win.ResizeObserver(layout)
  observer.observe(host)
  layout()
  return () => {
    observer.disconnect()
    events.abort()
    for (const anim of pulses.values()) anim.cancel()
    pulses.clear()
    host.remove()
  }
}
