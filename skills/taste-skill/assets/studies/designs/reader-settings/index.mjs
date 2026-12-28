export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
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
  const panel = make('div', root, 'reader-settings')
  panel.style.setProperty('--rs-paper', options.paper || '#faf4e5')
  panel.style.setProperty('--rs-ink', options.ink || '#2b241f')
  panel.style.setProperty('--rs-accent', options.accent || '#924323')
  panel.style.setProperty('--rs-night', options.night || '#242627')
  panel.style.setProperty('--rs-pale', options.pale || '#fff4d6')
  const view = make('article', panel, 'rs-view')
  view.tabIndex = 0
  const control = make('button', view, 'rs-toggle')
  const layout = make('div', view, 'rs-layout')
  const text = make('section', layout, 'rs-copy')
  make('h1', text, 'rs-title', options.title || '')
  const plate = make('figure', text, 'rs-plate')
  const img = make('img', plate, 'rs-image')
  photo(img, options.image)
  if (img.parentNode) make('figcaption', plate, 'rs-caption', options.caption || '')
  else plate.remove()
  make('p', text, 'rs-intro', options.intro || '')
  for (const section of options.chapters || []) {
    make('h2', text, 'rs-heading', section.heading)
    make('p', text, 'rs-body', section.text)
  }
  const settings = make('form', layout, 'rs-settings')
  settings.setAttribute('aria-label', 'Reading preferences')
  settings.addEventListener('submit', event => event.preventDefault())
  make('h2', settings, 'rs-label', 'Appearance')
  const wide = () => panel.clientWidth > 680
  let expanded = false
  function layoutMenu() {
    const open = expanded || wide()
    settings.hidden = !open
    control.textContent = open ? 'Close settings' : 'Reading settings'
    control.setAttribute('aria-expanded', String(open))
    panel.classList.toggle('rs-open', expanded && !wide())
  }
  function radio(name, choices, initial, apply) {
    const group = make('fieldset', settings, 'rs-group')
    make('legend', group, 'rs-name', name)
    choices.forEach((value, i) => {
      const row = make('label', group, 'rs-choice')
      const input = make('input', row, 'rs-input')
      input.type = 'radio'
      input.name = name
      input.checked = i === initial
      input.addEventListener('change', () => { if (input.checked) apply(i) })
      make('span', row, 'rs-value', value)
    })
    apply(initial)
  }
  radio('Text size', ['Small', 'Standard', 'Large'], Math.round(clamp((options.initialSize ?? 1) / 2) * 2), i => {
    panel.style.setProperty('--rs-scale', [.87, 1, 1.27][i])
  })
  radio('Column', ['Book', 'Wide'], Number(!!options.wide), i => panel.classList.toggle('rs-wide', i === 1))
  radio('Paper', ['Day', 'Night'], Number(!!options.dark), i => panel.classList.toggle('rs-dark', i === 1))
  control.addEventListener('click', () => {
    expanded = !expanded
    layoutMenu()
  })
  view.addEventListener('keydown', e => {
    if (e.key === 'Escape' && expanded) {
      expanded = false
      layoutMenu()
      control.focus({ preventScroll: true })
    }
  })
  const observer = new win.ResizeObserver(layoutMenu)
  observer.observe(panel)
  layoutMenu()
  return () => {
    observer.disconnect()
    panel.remove()
  }
}
