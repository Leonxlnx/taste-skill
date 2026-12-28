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
  const shell = el('div', 'kit-unfolding', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#ffefd8')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#562639')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#fdb775')
  shell.style.setProperty('--travel', (Number.isFinite(options.travel) ? clamp(options.travel, 2, 8) * 100 : 330) + '%')
  const viewport = el('div', 'viewport', shell)
  viewport.tabIndex = 0
  viewport.setAttribute('role', 'region')
  viewport.setAttribute('aria-label', options.title || 'Product story')
  const track = el('div', 'track', viewport)
  const pin = el('div', 'pin', track)
  const photo = image('photo', pin, options.image, options.alt)
  const opening = el('div', 'opening', pin)
  el('p', 'opening-copy', opening, options.intro)
  const headline = el('h2', '', opening, options.title)
  const passage = el('p', 'passage', pin)
  const words = String(options.story || '').split(/\s+/).map(word => el('span', '', passage, word + ' '))
  const notes = el('div', 'notes', pin)
  const article = el('section', '', notes)
  el('h3', '', article, options.details)
  el('p', '', article, options.summary)
  const list = el('dl', '', article)
  for (const item of (options.items || [])) {
    const row = el('div', '', list)
    el('dt', '', row, item.name)
    el('dd', '', row, item.detail)
  }
  const ramp = (n, start, end) => clamp((n - start) / (end - start), 0, 1)
  const ease = t => t * t * (3 - 2 * t)
  const render = () => {
    const W = shell.clientWidth, H = shell.clientHeight
    const vertical = W / Math.max(1, H) < .88
    let t = viewport.scrollTop / Math.max(1, track.offsetHeight - H)
    if (reduce.matches) t = t < .3 ? 0 : t < .72 ? .61 : 1
    const enter = ease(ramp(t, .02, .38))
    const finish = ease(ramp(t, .64, .98))
    opening.style.opacity = String(1 - ramp(t, .03, .22))
    headline.style.transform = 'translateY(' + 112 * enter + '%)'
    passage.style.opacity = String(ramp(t, .22, .31) * (1 - ramp(t, .61, .75)))
    const progress = ramp(t, .29, .6) * words.length
    words.forEach((word, i) => { word.style.opacity = String(.23 + .77 * clamp(progress - i, 0, 1)) })
    const left = vertical ? 0 : .46 * enter * (1 - finish)
    const top = vertical ? .04 + .06 * (1 - enter) : 0
    const width = vertical ? 1 : 1 - .46 * enter
    const height = vertical ? .73 - .22 * enter - .13 * finish : 1
    photo.style.width = width * W + 'px'
    photo.style.height = height * H + 'px'
    photo.style.transform = 'translate(' + left * W + 'px,' + top * H + 'px)'
    notes.style.transform = vertical ? 'translateY(' + (1 - finish) * 102 + '%)' : 'translateX(' + (1 - finish) * 102 + '%)'
  }
  const fit = () => {
    headline.style.fontSize = '100px'
    headline.style.fontSize = Math.min(196, shell.clientWidth * 92 / Math.max(1, headline.offsetWidth)) + 'px'
    render()
  }
  listen(viewport, 'scroll', render)
  listen(reduce, 'change', render)
  const observer = new win.ResizeObserver(fit)
  observer.observe(shell)
  if (doc.fonts) listen(doc.fonts, 'loadingdone', fit)
  fit()
  return () => {
    events.abort()
    observer.disconnect()
    shell.remove()
  }
}
