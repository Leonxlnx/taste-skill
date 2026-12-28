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
  const shell = el('div', 'product-spine', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#f4ead7')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#163931')
  shell.style.setProperty('--band', win.CSS.supports('color', options.band || '') ? options.band : '#ba4731')
  shell.style.setProperty('--bandInk', win.CSS.supports('color', options.bandInk || '') ? options.bandInk : '#ffedce')
  shell.style.setProperty('--rule', win.CSS.supports('color', options.rule || '') ? options.rule : '#88967c')
  shell.style.setProperty('--ground', win.CSS.supports('color', options.ground || '') ? options.ground : '#efe3c9')
  const viewport = el('div', 'viewport', shell)
  viewport.tabIndex = 0
  viewport.setAttribute('role', 'region')
  viewport.setAttribute('aria-label', options.title || 'Print details')
  const track = el('div', 'pages', viewport)
  const pin = el('div', 'pin', track)
  image('print', pin, options.image, options.alt)
  const pages = Array.isArray(options.chapters) ? options.chapters : []
  const open = el('section', 'opening', track)
  el('h2', '', open, options.title)
  el('p', '', open, options.credit)
  const banner = el('div', 'banner', track)
  el('span', '', banner, options.left)
  el('span', '', banner, options.right)
  const entries = pages.map((chapter, i) => {
    const row = el('section', 'page' + (i % 2 ? ' left' : ''), track)
    const copy = el('div', 'copy', row)
    el('h3', '', copy, chapter.heading)
    el('p', '', copy, chapter.text)
    if (chapter.notes?.length) {
      const list = el('dl', '', copy)
      for (const note of chapter.notes) {
        const pair = el('div', '', list)
        el('dt', '', pair, note.label)
        el('dd', '', pair, note.value)
      }
    }
    const crop = el('div', 'crop', row)
    const detail = image('detail', crop, chapter.image || options.image, chapter.alt)
    detail.style.objectPosition = '50% ' + clamp(chapter.position || 0, 0, 100) + '%'
    return { row, detail }
  })
  const closing = el('div', 'banner end', track)
  el('span', '', closing, options.endLeft)
  el('span', '', closing, options.endRight)
  const render = () => {
    const h = viewport.clientHeight || 1
    const t = viewport.scrollTop
    const amount = reduce.matches ? 0 : clamp(options.drift ?? .07, 0, .13)
    for (const { row, detail } of entries) {
      const relative = clamp((row.offsetTop - t - h / 2 + row.offsetHeight / 2) / h, -1, 1)
      detail.style.transform = 'translateY(' + (-relative * amount * 100) + '%) scale(' + (1 + 2 * amount) + ')'
    }
  }
  const observer = new win.ResizeObserver(render)
  observer.observe(viewport)
  listen(viewport, 'scroll', render)
  listen(reduce, 'change', render)
  render()
  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
