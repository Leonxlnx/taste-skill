export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = n => Math.min(1, Math.max(0, n))
  function make(tag, host, name, value) {
    const node = doc.createElement(tag)
    node.className = name
    if (tag === 'button') node.type = 'button'
    if (value != null) node.textContent = value
    host.append(node)
    return node
  }
  function photo(node, src, alt = '') {
    node.alt = alt
    if (typeof src === 'string' && /^(?:\/(?![\/\\])|(?:\.\/)?media\/[\w./-]+|blob:|data:image\/(?:png|webp|jpeg|gif|avif)[;,]|https?:\/\/)/i.test(src)) node.src = src
    else node.remove()
  }
  const panel = make('div', root, 'article-minimap')
  panel.style.setProperty('--am-paper', options.paper || '#e8edf2')
  panel.style.setProperty('--am-ink', options.ink || '#182d42')
  panel.style.setProperty('--am-accent', options.accent || '#23588f')
  const view = make('article', panel, 'am-view')
  view.tabIndex = 0
  const index = make('nav', panel, 'am-index')
  index.setAttribute('aria-label', 'Article chapters')
  const toggle = make('button', index, 'am-toggle', 'Contents')
  const list = make('div', index, 'am-list')
  const body = make('div', view, 'am-story')
  const opening = make('header', body, 'am-heading')
  make('h1', opening, 'am-title', options.title || '')
  make('p', opening, 'am-intro', options.intro || '')
  const chapters = options.chapters || []
  const parts = [opening]
  for (const chapter of chapters) {
    const section = make('section', body, 'am-chapter')
    parts.push(section)
    make(chapter.level === 2 ? 'h3' : 'h2', section, 'am-subtitle', chapter.heading)
    make('p', section, 'am-copy', chapter.text)
    if (chapter.image) {
      const figure = make('figure', section, 'am-plate')
      photo(make('img', figure, 'am-image'), chapter.image, chapter.caption)
      if (chapter.caption) make('figcaption', figure, 'am-caption', chapter.caption)
    }
  }
  let locked = false, focus = false, hover = false, frame = 0, active = -1
  const entries = [options.title || '', ...chapters.map(c => c.heading)].map((title, i) => {
    const link = make('button', list, 'am-target')
    const depth = chapters[i - 1]?.level === 2
    link.classList.toggle('am-child', depth)
    link.style.setProperty('--am-length', Math.min(42, 8 + title.length) + 'px')
    make('span', link, 'am-text', title)
    link.addEventListener('click', () => jump(i))
    return link
  })
  function update() {
    const at = view.scrollTop + view.clientHeight * .24
    let current = 0
    parts.forEach((section, i) => { if (section.offsetTop <= at) current = i })
    if (view.scrollTop > 0 && view.scrollTop + view.clientHeight >= view.scrollHeight - 2) current = entries.length - 1
    if (current === active) return
    active = current
    entries.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }
  function reveal() {
    const phone = panel.clientWidth <= 780
    const open = locked || !phone && (hover || focus)
    toggle.setAttribute('aria-expanded', String(open))
    list.hidden = phone && !open
    index.classList.toggle('am-open', open)
  }
  function stop() { win.cancelAnimationFrame(frame) }
  function jump(i) {
    stop()
    locked = hover = focus = false
    reveal()
    view.focus({ preventScroll: true })
    const from = view.scrollTop
    const target = Math.max(0, Math.min(view.scrollHeight - view.clientHeight, parts[i].offsetTop - view.clientHeight * .14))
    if (reduced.matches || options.duration === 0) { view.scrollTop = target; return }
    const start = win.performance.now()
    const duration = Math.max(100, options.duration || 540)
    function tick(now) {
      const t = clamp((now - start) / duration)
      view.scrollTop = from + (target - from) * (1 - (1 - t) ** 3)
      if (t < 1) frame = win.requestAnimationFrame(tick)
    }
    frame = win.requestAnimationFrame(tick)
  }
  index.addEventListener('pointerenter', e => { hover = e.pointerType === 'mouse'; reveal() })
  index.addEventListener('pointerleave', () => { hover = false; reveal() })
  index.addEventListener('focusin', e => { focus = e.target !== toggle; reveal() })
  index.addEventListener('focusout', e => {
    if (!index.contains(e.relatedTarget)) { focus = locked = false; reveal() }
  })
  toggle.addEventListener('click', () => {
    locked = !locked
    if (!locked) hover = focus = false
    reveal()
  })
  index.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      locked = hover = focus = false
      toggle.focus({ preventScroll: true })
      reveal()
    }
  })
  view.addEventListener('scroll', update, { passive: true })
  view.addEventListener('wheel', stop, { passive: true })
  view.addEventListener('pointerdown', stop)
  view.addEventListener('keydown', stop)
  const resize = new win.ResizeObserver(() => { reveal(); update() })
  resize.observe(body)
  resize.observe(panel)
  reduced.addEventListener('change', stop)
  reveal()
  update()
  return () => {
    stop()
    reduced.removeEventListener('change', stop)
    resize.disconnect()
    panel.remove()
  }
}
