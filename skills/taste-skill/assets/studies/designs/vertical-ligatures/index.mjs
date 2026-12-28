export function mount(root, options = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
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
  const panel = make('div', root, 'vertical-ligatures')
  panel.style.setProperty('--vli-paper', options.paper || '#f5d994')
  panel.style.setProperty('--vli-ink', options.ink || '#472013')
  const text = (options.lines?.length ? options.lines : ['the','last','light','slips','between','the','pines']).slice(0, 12)
  const links = options.links || [[1,0],[3,3],[0,1],[3,0],[2,1],[0,1]]
  const stage = make('div', panel, 'vli-stage')
  const column = make('div', stage, 'vli-column')
  const poem = make('div', column, 'vli-poem')
  poem.setAttribute('role', 'img')
  poem.setAttribute('aria-label', text.join(' '))
  const rows = text.map((word, i) => {
    const row = make('span', poem, 'vli-line')
    row.setAttribute('aria-hidden', 'true')
    const letters = Array.from(String(word) || ' ', ch => make('span', row, 'vli-glyph', ch))
    const stem = i < text.length - 1 ? make('span', row, 'vli-stem') : null
    return { row, letters, stem }
  })
  const toggle = make('button', column, 'vli-toggle')
  const picture = make('img', stage, 'vli-photo')
  photo(picture, options.image, options.alt || '')
  let joined = options.joined !== false
  let live = true
  const duration = Math.max(0, Math.min(5000, options.duration ?? 670))
  panel.style.setProperty('--vli-duration', duration + 'ms')
  function align() {
    toggle.textContent = joined ? options.labels?.[1] || 'Separate the letters' : options.labels?.[0] || 'Join the letters'
    toggle.setAttribute('aria-pressed', String(joined))
    panel.classList.toggle('vli-joined', joined)
  }
  toggle.addEventListener('click', () => { joined = !joined; align() })
  function layout() {
    if (!live || !poem.clientWidth) return
    const width = poem.clientWidth, height = poem.clientHeight
    const step = height / rows.length
    const font = Math.max(1, Math.min(step * .68, width * .19))
    poem.style.fontSize = font + 'px'
    const sizes = rows.map(({ letters }) => letters.map(letter => letter.getBoundingClientRect().width / font))
    function anchor(line, index) {
      const row = sizes[line]
      const at = Math.max(0, Math.min(row.length - 1, Math.round(index || 0)))
      const glyph = rows[line].letters[at].textContent
      const center = 'bhkmpnr'.includes(glyph) ? .18 : glyph === 'd' ? .82 : glyph === 't' ? .4 : .5
      return row.slice(0, at).reduce((a, b) => a + b, 0) + row[at] * center
    }
    const starts = [0], stems = []
    for (let i = 0; i < rows.length - 1; i++) {
      const pair = links[i] || [Math.floor(sizes[i].length / 2), 0]
      stems.push(anchor(i, pair[0]))
      starts.push(starts[i] + stems[i] - anchor(i + 1, pair[1]))
    }
    const ends = starts.map((value, i) => value + sizes[i].reduce((a, b) => a + b, 0))
    const min = Math.min(...starts), range = Math.max(...ends) - min
    const size = Math.min(font, width * .95 / Math.max(1, range))
    poem.style.fontSize = size + 'px'
    rows.forEach(({ row, stem }, i) => {
      row.style.top = (i + .5) * step - size / 2 + 'px'
      row.style.setProperty('--vli-start', (starts[i] - min) + 'em')
      if (!stem) return
      stem.style.left = stems[i] + 'em'
      stem.style.height = Math.max(0, step - size * .63) + 'px'
    })
  }
  const resize = new win.ResizeObserver(layout)
  resize.observe(poem)
  doc.fonts.load('300 100px "Inter Tight"', text.join(' ')).then(layout, layout)
  align()
  layout()
  return () => { live = false; resize.disconnect(); panel.remove() }
}
