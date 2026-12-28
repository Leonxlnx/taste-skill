export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const panel = doc.createElement('div')
  panel.className = 'instance-picker'
  root.append(panel)
  panel.style.setProperty('--ip-paper', options.paper || '#3c1b33')
  panel.style.setProperty('--ip-ink', options.ink || '#ffb38f')
  panel.style.setProperty('--ip-active', options.active || '#e1fd88')
  panel.style.setProperty('--ip-duration', Math.max(0, options.duration ?? 340) + 'ms')
  function make(tag, host, name, text) {
    const node = doc.createElement(tag)
    node.className = 'ip-' + name
    if (text != null) node.textContent = text
    host.append(node)
    return node
  }
  const stage = make('div', panel, 'stage')
  const title = make('div', stage, 'title', options.text || '')
  title.contentEditable = 'plaintext-only'
  title.setAttribute('role', 'textbox')
  title.setAttribute('aria-multiline', 'true')
  title.setAttribute('aria-label', 'Specimen text')
  title.spellcheck = false
  const choices = make('div', panel, 'choices')
  const axes = [
    { name: 'Family', values: [0], labels: ['Fraunces'], initial: 0 },
    { name: 'Optical', values: [9, 72, 144], labels: ['9 pt', '72 pt', '144 pt'], initial: options.opticalSize ?? 72 },
    { name: 'Edges', values: [0, 50, 100], labels: ['Sharp', 'Soft', 'Cloud'], initial: options.softness ?? 50 },
    { name: 'Weight', values: [100, 300, 400, 600, 700, 900], labels: ['Thin', 'Light', 'Book', 'Demi', 'Bold', 'Black'], initial: options.weight ?? 400 },
    { name: 'Style', values: [0, 1], labels: ['Roman', 'Italic'], initial: Number(Boolean(options.italic)) }
  ]
  function update() {
    const [, optical, soft, weight, italic] = axes.map(axis => axis.values[axis.current])
    title.style.fontVariationSettings = '"opsz" ' + optical + ', "SOFT" ' + soft + ', "wght" ' + weight
    title.style.fontStyle = italic ? 'italic' : 'normal'
  }
  for (const axis of axes) {
    const col = make('div', choices, 'column')
    make('div', col, 'label', axis.name)
    const track = make('div', col, 'track')
    const list = make('div', track, 'list')
    if (axis.values.length === 1) {
      make('span', list, 'static', axis.labels[0])
      axis.current = 0
      continue
    }
    list.setAttribute('role', 'group')
    list.setAttribute('aria-label', axis.name)
    const buttons = axis.labels.map((label, index) => {
      const button = make('button', list, 'choice', label)
      button.type = 'button'
      button.addEventListener('click', () => select(index))
      button.addEventListener('keydown', event => {
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
        event.preventDefault()
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
          : (index + (event.key === 'ArrowUp' ? -1 : 1) + buttons.length) % buttons.length
        select(next)
        buttons[next].focus({ preventScroll: true })
      })
      return button
    })
    function select(index, initial) {
      axis.current = index
      list.style.transform = 'translateY(calc(-' + index + ' * var(--ip-step)))'
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
      if (!initial) update()
    }
    const nearest = axis.values.reduce((best, n, i) =>
      Math.abs(n - axis.initial) < Math.abs(axis.values[best] - axis.initial) ? i : best, 0)
    select(nearest, true)
  }
  update()
  const resize = new win.ResizeObserver(() => {
    const scale = Math.min(1, stage.clientWidth * .92 / Math.max(1, title.offsetWidth),
      stage.clientHeight * .93 / Math.max(1, title.offsetHeight))
    title.style.transform = 'scale(' + scale + ')'
  })
  resize.observe(stage)
  resize.observe(title)
  return () => {
    resize.disconnect()
    panel.remove()
  }
}
