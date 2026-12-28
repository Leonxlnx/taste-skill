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
  const panel = make('div', root, 'focus-sweep')
  panel.style.setProperty('--fs-ink', options.ink || '#fff2d6')
  panel.style.setProperty('--fs-shade', options.shade || '#17111b')
  const stage = make('button', panel, 'fs-stage')
  const picture = make('img', stage, 'fs-photo')
  photo(picture, options.image)
  const copy = make('span', stage, 'fs-copy')
  const heading = make('span', copy, 'fs-title')
  const caption = make('span', copy, 'fs-caption')
  const letters = Array.from(options.title || 'Under Glass').map(char => make('span', heading, 'fs-char', char))
  const subtitle = Array.from(options.caption || '')
  stage.setAttribute('aria-label', [options.title, options.caption, 'Replay focus reveal'].join('. '))
  const marks = Array.from('/*=+_[]<>&?.-*#')
  const blur = Math.max(0, Math.min(42, options.blur ?? 16))
  function draw(t) {
    const sweep = t * (letters.length + 3.8) + .28
    letters.forEach((letter, i) => {
      const amount = clamp((sweep - i * .92) / 3.8)
      letter.style.opacity = String(Math.sqrt(amount))
      letter.style.filter = amount === 1 ? 'none' : 'blur(' + (blur * (1 - amount) ** 1.7) + 'px)'
    })
    const step = Math.floor(t * 40)
    const decoded = clamp((t - .07) * 1.86)
    caption.textContent = subtitle.map((char, i) => {
      if (char === ' ' || i < decoded * subtitle.length) return char
      return marks[(step * (3 + i % 4) + i * 7) % marks.length]
    }).join('')
    caption.style.opacity = String(clamp(t * 6))
    picture.style.transform = 'scale(' + (1.055 - t * .055) + ')'
  }
  const duration = Math.max(250, options.duration || 3000)
  let frame = 0, start = 0, alive = true
  function tick(time) {
    if (!alive) return
    const part = clamp((time - start) / duration)
    draw(part)
    if (part < 1) frame = win.requestAnimationFrame(tick)
  }
  function replay() {
    win.cancelAnimationFrame(frame)
    if (!alive) return
    if (reduced.matches || options.motion === false) {
      draw(1)
      return
    }
    start = win.performance.now()
    tick(start)
  }
  stage.addEventListener('click', replay)
  reduced.addEventListener('change', replay)
  replay()
  return () => {
    alive = false
    reduced.removeEventListener('change', replay)
    win.cancelAnimationFrame(frame)
    panel.remove()
  }
}
