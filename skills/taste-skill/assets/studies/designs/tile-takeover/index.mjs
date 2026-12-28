export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const button = (cls, parent, label, caption) => {
    const node = el('button', cls, parent, caption)
    node.type = 'button'
    if (label) node.setAttribute('aria-label', label)
    return node
  }
  const image = (cls, parent, source, alt = '') => {
    const node = el('img', cls, parent)
    node.alt = alt
    node.draggable = false
    if (typeof source !== 'string' || !source.trim()) return node
    try {
      const url = new URL(source, doc.baseURI)
      if ((['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) ||
        /^data:image\/(?:png|webp|avif|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(source)) node.src = url.href
    } catch {}
    return node
  }
  const shell = el('div', 'tile-takeover', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#f4f5f1')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#251824')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 1030
  shell.style.setProperty('--duration', duration + 'ms')
  const records = (options.collection || []).filter(record => record?.src)
  if (!records.length) return () => shell.remove()
  const viewport = el('div','viewport',shell)
  const grid = el('div','grid',viewport)
  const zoom = el('div','zoom',shell)
  zoom.setAttribute('role','dialog')
  zoom.setAttribute('aria-modal','true')
  zoom.hidden = true
  const exit = button('exit',zoom,'Return to collection','×')
  const name = el('h2','',zoom)
  const large = el('div','large',zoom)
  const note = el('p','',zoom)
  const wipe = el('div','wipe',shell)
  wipe.setAttribute('aria-hidden','true')
  const colors = (node,item) => {
    node.style.setProperty('--tone',win.CSS.supports('color',item.tone || '') ? item.tone : 'var(--paper)')
    node.style.setProperty('--type',win.CSS.supports('color',item.type || '') ? item.type : 'var(--ink)')
  }
  const tiles = records.map((record,i) => {
    const tile = button('tile',grid,record.name)
    colors(tile,record)
    const type = el('span','type',tile)
    type.setAttribute('aria-hidden','true')
    for(let j=0; j<8; j++) el('span','',type,record.name + ' ' + record.name + ' ')
    const holder = el('span','disc',tile)
    image('',holder,record.src,record.name)
    el('span','open',tile,'↗')
    listen(tile,'click',() => open(i))
    return tile
  })
  let current = 0, running = [], generation = 0
  function transition(reverse, midway) {
    generation++
    const token = generation
    for(const animation of running) animation.cancel()
    running = []
    wipe.replaceChildren()
    const item = records[current]
    if (reduce.matches || !duration) return midway()
    const width = shell.clientWidth, height = shell.clientHeight
    const columns = width > height ? 7 : 4
    const rows = clamp(Math.ceil(height / (width / columns)), 1, 10)
    const size = Math.hypot(width / columns, height / rows) * 1.04
    const center = tiles[current].getBoundingClientRect()
    const origin = shell.getBoundingClientRect()
    const x = center.left - origin.left + center.width / 2
    const y = center.top - origin.top + center.height / 2
    let changed = false
    const change = () => {
      if (!changed && generation === token) {
        changed = true
        midway()
      }
    }
    const midpoint = wipe.animate([{opacity:1},{opacity:1}],{duration:duration * .5})
    midpoint.onfinish = change
    running.push(midpoint)
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < columns; i++) {
        const disk = image('disk',wipe,item.src)
        const left = width * (i + .5) / columns
        const top = height * (j + .5) / rows
        const distance = Math.min(1,Math.hypot(x - left,y - top) / Math.hypot(width,height))
        disk.style.cssText = 'left:' + (left-size/2) + 'px;top:' + (top-size/2) + 'px;width:' + size + 'px;height:' + size + 'px'
        const animation = disk.animate([
          { transform:'scale(0) rotate(-35deg)' },
          { transform:'scale(1)', offset:.33 },
          { transform:'scale(1)', offset:.67 },
          { transform:'scale(0) rotate(35deg)' }
        ],{duration:duration*.78,delay:duration*.22*(reverse ? 1-distance : distance),easing:'ease-in-out',fill:'both'})
        running.push(animation)
      }
    }
    Promise.all(running.map(a=>a.finished)).then(() => {
      if(token !== generation) return
      change()
      wipe.replaceChildren()
      running = []
    }).catch(() => {})
  }
  function open(i) {
    current = i
    const item = records[i]
    transition(false,() => {
      viewport.inert = true
      zoom.hidden = false
      zoom.setAttribute('aria-label',item.name)
      colors(zoom,item)
      name.textContent = item.name
      note.textContent = item.note
      large.replaceChildren()
      image('',large,item.src,item.name)
      exit.focus({preventScroll:true})
    })
  }
  function close() {
    transition(true,() => {
      viewport.inert = false
      zoom.hidden = true
      tiles[current]?.focus({preventScroll:true})
    })
  }
  listen(exit,'click',close)
  listen(zoom,'keydown',e => {
    if (e.key === 'Escape') close()
    if (e.key === 'Tab') e.preventDefault()
  })
  events.signal.addEventListener('abort',() => {
    generation++
    for (const animation of running) animation.cancel()
  })

  return () => {
    events.abort()
    shell.remove()
  }
}
