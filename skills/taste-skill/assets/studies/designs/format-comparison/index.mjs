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
  const shell = el('div', 'format-comparison', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#f7f3e8')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#28251f')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#694a35')
  shell.style.setProperty('--rule', win.CSS.supports('color', options.rule || '') ? options.rule : '#b3ad9c')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 480
  shell.style.setProperty('--duration', duration + 'ms')
  const works = Array.isArray(options.objects) ? options.objects.filter(x => x?.image) : []
  if (!works.length) return () => shell.remove()
  const viewport = el('div', 'viewport', shell)
  viewport.tabIndex = 0
  viewport.setAttribute('role', 'region')
  viewport.setAttribute('aria-label', options.title || 'Compare objects')
  el('h2', '', viewport, options.title)
  const selectors = el('div', 'selectors columns', viewport)
  const photos = el('div', 'photos columns', viewport)
  const rows = el('div', 'rows', viewport)
  let count = 0, units = 'cm', opened = -1
  const indices = works.map((_, i) => i)
  const columns = [], values = []
  const close = () => {
    if (opened < 0) return
    const c = columns[opened]
    c.list.hidden = true
    c.select.setAttribute('aria-expanded', 'false')
    opened = -1
  }
  const go = i => {
    const closing = opened === i
    close()
    if (closing) return
    opened = i
    const c = columns[i]
    c.list.hidden = false
    c.select.setAttribute('aria-expanded', 'true')
    c.choices.forEach((b, j) => {
      b.disabled = indices.slice(0, count).includes(j) && indices[i] !== j
      b.setAttribute('aria-pressed', String(indices[i] === j))
    })
  }
  const metric = centimeters => {
    if (!Number.isFinite(centimeters)) return ''
    return units === 'cm' ? centimeters.toFixed(1) + ' cm' : (centimeters / 2.54).toFixed(2) + ' in'
  }
  const fill = () => {
    for (const [i, column] of columns.entries()) {
      const current = works[indices[i]]
      column.select.textContent = current.name
      column.select.setAttribute('aria-label', 'Column ' + (i + 1) + ', ' + current.name)
      if (column.index !== indices[i]) {
        column.photo.replaceChildren()
        column.image = image('', column.photo, current.image, current.alt)
        column.name.textContent = current.date
        column.index = indices[i]
        column.lenses.forEach((b, j) => b.setAttribute('aria-pressed', String(j === 0)))
      }
      column.holder.hidden = column.card.hidden = i >= count
    }
    for (const row of values) row.cells.forEach((node, i) => {
      node.hidden = i >= count
      const value = works[indices[i]][row.key]
      node.textContent = row.key === 'height' ? metric(value) : value
    })
  }
  for (let i = 0; i < Math.min(4, works.length); i++) {
    const holder = el('div', 'holder', selectors)
    const select = button('select', holder)
    select.setAttribute('aria-expanded', 'false')
    const list = el('div', 'options', holder)
    list.hidden = true
    const card = el('div', 'card', photos)
    const photo = el('div', 'photograph', card)
    const name = el('div', 'date', card)
    const views = el('div', 'views', card)
    const lenses = ['Full', 'Rim', 'Base'].map((view, j) => {
      const b = button('', views, '', view)
      listen(b, 'click', () => {
        const c = columns[i]
        c.image.style.transformOrigin = '50% ' + [50, 12, 88][j] + '%'
        c.image.style.transform = 'scale(' + (j ? 1.92 : 1) + ')'
        c.lenses.forEach((node, k) => node.setAttribute('aria-pressed', String(k === j)))
      })
      return b
    })
    const choices = works.map((w, j) => {
      const b = button('choice', list, '', w.name)
      listen(b, 'click', () => {
        const at = indices.indexOf(j)
        indices[at] = indices[i]
        indices[i] = j
        close()
        fill()
        select.focus({ preventScroll: true })
      })
      return b
    })
    columns.push({ holder, select, list, choices, card, photo, name, lenses })
    listen(select, 'click', () => go(i))
    listen(holder, 'keydown', e => {
      if (e.key === 'Escape') { close(); select.focus({ preventScroll: true }); return }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return
      e.preventDefault()
      if (opened !== i) go(i)
      const choices = columns[i].choices.filter(b => !b.disabled)
      const current = choices.indexOf(e.target)
      const pos = e.key === 'Home' ? 0 : e.key === 'End' ? choices.length - 1 :
        (Math.max(0, current) + (e.key === 'ArrowDown' ? Number(current !== -1) : -1) + choices.length) % choices.length
      choices[pos].focus()
    })
    listen(holder, 'focusout', e => {
      if (opened === i && !holder.contains(e.relatedTarget)) close()
    })
  }
  const groups = [['Height', 'height'], ['Form', 'shape'], ['Glaze', 'glaze'], ['Maker', 'maker'], ['Material', 'medium']]
  for (const [label, key] of groups) {
    const section = el('section', 'section', rows)
    const toggle = button('toggle', section, '', label)
    toggle.setAttribute('aria-expanded', 'true')
    const body = el('div', 'line columns', section)
    if (key === 'height') {
      const switcher = el('div', 'switch', body)
      const keys = ['cm','in'].map(unit => {
        const b = button('', switcher, '', unit)
        b.setAttribute('aria-pressed', String(units === unit))
        listen(b, 'click', () => {
          units = unit
          keys.forEach(n => n.setAttribute('aria-pressed', String(n === b)))
          fill()
        })
        return b
      })
    }
    const cells = columns.map(() => el('span', '', body))
    values.push({ key, cells })
    listen(toggle, 'click', () => {
      body.hidden = !body.hidden
      toggle.setAttribute('aria-expanded', String(!body.hidden))
      if (!body.hidden && !reduce.matches) body.animate([{ opacity: 0 }, { opacity: 1 }], { duration })
    })
  }
  listen(shell, 'pointerdown', e => { if (!e.target.closest('.holder')) close() })
  const resize = () => {
    const next = Math.min(columns.length, shell.clientWidth < 730 ? 2 : shell.clientWidth < 940 ? 3 : 4)
    if (next === count) return
    close()
    count = next
    shell.style.setProperty('--count', count)
    fill()
  }
  const observer = new win.ResizeObserver(resize)
  observer.observe(shell)
  resize()
  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
