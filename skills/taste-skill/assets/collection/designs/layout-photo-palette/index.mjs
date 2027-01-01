import { mount as satin } from '../satin-current/index.mjs'

const paths = {
  menu: 'M3 8h18M3 16h18',
  upload: 'M12 16V3m-5 5 5-5 5 5M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  shuffle: 'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.4-1.6 4.7-3.5M14.4 9.5C16 7 16 6 19 6h2m-3-3 3 3-3 3',
  bookmark: 'M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4Z',
  close: 'M5 5l14 14m0-14L5 19',
  back: 'M20 12H4m7-7-7 7 7 7',
  next: 'M4 12h16m-7-7 7 7-7 7',
  pause: 'M8 5v14m8-14v14',
  play: 'M7 4v16l13-8Z',
  copy: 'M9 8h10a1 1 0 0 1 1 1v11H9a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM4 15V4h11',
  check: 'm4 12 5 5L20 6'
}

const clamp = (n, low, high) => Math.max(low, Math.min(high, n))
const lightness = rgb => rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722
const hex = rgb => '#' + rgb.map(c => Math.round(c).toString(16).padStart(2, '0')).join('')

// Split the largest weighted channel variance first. The photo is already reduced
// to a thumbnail, so this stays small even with a high resolution source.
function extract(data) {
  const pixels = []
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] >= 128) pixels.push([data[i], data[i + 1], data[i + 2]])
  }
  if (!pixels.length) return null
  const group = samples => {
    const n = samples.length
    const sums = [0, 0, 0], squares = [0, 0, 0]
    for (const pixel of samples) {
      for (let c = 0; c < 3; c++) {
        sums[c] += pixel[c]
        squares[c] += pixel[c] * pixel[c]
      }
    }
    const mean = sums.map(v => v / n)
    const variance = squares.map((v, i) => v - sums[i] * mean[i])
    const score = Math.max(...variance)
    return { samples, mean, score, channel: variance.indexOf(score) }
  }
  const groups = [group(pixels)]
  while (groups.length < 5) {
    groups.sort((a, b) => b.score - a.score)
    const { samples, score, channel } = groups[0]
    if (score < samples.length) break
    const sorted = samples.sort((a, b) => a[channel] - b[channel])
    let split = 0, best = Infinity
    for (let i = 1; i < sorted.length; i++) {
      const delta = Math.abs(i / sorted.length - .5)
      if (sorted[i - 1][channel] !== sorted[i][channel] && delta < best) {
        split = i
        best = delta
      }
    }
    if (!split) break
    groups.splice(0, 1, group(sorted.slice(0, split)), group(sorted.slice(split)))
  }
  const swatches = groups.map(g => g.mean)
  const tinted = swatches.length < 5
  while (swatches.length < 5) {
    swatches.sort((a, b) => lightness(a) - lightness(b))
    const boundaries = [Array(3).fill(0), ...swatches, Array(3).fill(255)]
    let index = 1, distance = -1
    for (let i = 1; i < boundaries.length; i++) {
      const diff = lightness(boundaries[i]) - lightness(boundaries[i - 1])
      if (diff > distance) { index = i; distance = diff }
    }
    swatches.push(boundaries[index].map((v, j) => (v + boundaries[index - 1][j]) / 2))
  }
  return { colors: swatches.sort((a, b) => lightness(a) - lightness(b)).map(hex), tinted }
}

export function mount(root, options) {
  const d = root.ownerDocument, w = d.defaultView
  const labels = options.labels, photos = options.photos
  const add = (parent, tag, klass, text) => {
    const el = d.createElement(tag)
    if (klass) el.className = 'xt-l10-' + klass
    if (text != null) el.textContent = text
    parent.append(el)
    return el
  }
  const attr = (node, label) => node.setAttribute('aria-label', label)
  function glyph(parent, kind) {
    const ns = 'http://www.w3.org/2000/svg'
    const svg = d.createElementNS(ns, 'svg')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('class', 'xt-l10-icon')
    const p = d.createElementNS(ns, 'path')
    p.setAttribute('d', paths[kind])
    svg.append(p)
    parent.append(svg)
    return svg
  }
  function button(parent, klass, label, icon, handle, iconOnly = false) {
    const b = add(parent, 'button', klass)
    b.type = 'button'
    if (icon) glyph(b, icon)
    if (iconOnly) {
      attr(b, label)
      b.title = label
    } else if (label) add(b, 'span', '', label)
    b.onclick = handle
    return b
  }
  const layer = add(root, 'section')
  layer.className = 'xt-l10'
  attr(layer, options.brand)
  layer.style.fontFamily = options.font + ', sans-serif'
  const variable = (key, value) => layer.style.setProperty('--xt10-' + key, value)
  for (const key of ['ink', 'rule', 'muted', 'action', 'actionText', 'focus']) variable(key, options[key])
  variable('paper', options.ribbon.background)
  variable('weight', clamp(options.headingWeight, 300, 900))
  variable('scale', clamp(options.headingScale, .7, 1.3))

  const reduced = w.matchMedia('(prefers-reduced-motion: reduce)')
  const lifetime = new w.AbortController()
  let active = true, paused = false, art, previous, delayed, fadeTimer, preview
  const saved = new Set()
  const page = add(layer, 'div', 'page')
  const surface = add(page, 'div', 'surface')
  const hero = add(surface, 'div', 'hero')
  const field = add(hero, 'div', 'field')
  field.setAttribute('aria-hidden', 'true')
  const header = add(hero, 'header', 'nav')
  const brand = add(header, 'strong', 'brand')
  const flower = add(brand, 'span', 'mark')
  flower.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < 5; i++) add(flower, 'i').style.rotate = i * 36 + 'deg'
  add(brand, 'span', '', options.brand)
  const nav = add(header, 'nav', 'links')
  attr(nav, labels.primaryNav)
  const libraryButton = button(nav, 'link', options.library, null, () => browse(false))
  libraryButton.hidden = !photos.length
  button(nav, 'about', options.about, null, showAbout)
  const savedButton = button(header, 'saved', options.saved, 'bookmark', () => browse(true))
  const count = add(savedButton, 'span', 'count')
  function refreshCount() {
    count.textContent = saved.size ? String(saved.size) : ''
    attr(savedButton, options.saved + (saved.size ? ' (' + saved.size + ')' : ''))
  }
  refreshCount()
  const menuButton = button(header, 'menu', labels.menu, 'menu', showMenu, true)
  menuButton.setAttribute('aria-haspopup', 'dialog')

  const copy = add(hero, 'div', 'copy')
  add(copy, 'h2', '', options.heading)
  add(copy, 'p', '', options.intro)
  const actions = add(copy, 'div', 'actions')
  const file = add(copy, 'input')
  file.type = 'file'
  file.accept = 'image/jpeg,image/png,image/webp,image/avif'
  file.hidden = true
  const upload = button(actions, 'primary', options.upload, 'upload', () => file.click())
  const random = button(actions, 'secondary', options.shuffle, 'shuffle', surprise)
  random.hidden = !photos.length
  const status = add(copy, 'div', 'status')
  status.setAttribute('role', 'status')
  const motion = button(hero, 'motion', labels.pause, null, () => {
    paused = !paused
    updateMotion()
  }, true)
  const featured = add(surface, 'div', 'featured')
  featured.setAttribute('role', 'group')
  attr(featured, labels.featured)
  const shelf = add(featured, 'div', 'shelf')
  const samples = photos.slice(0, Math.max(0, Math.floor(options.featuredCount)))
  featured.hidden = !samples.length
  variable('samples', Math.max(1, Math.min(5, samples.length)))

  function paint() {
    w.clearTimeout(fadeTimer)
    previous?.dispose()
    previous = art
    const next = add(field, 'div', 'band')
    const c = preview?.colors
    const dye = c?.length === 5 ? [c[4], c[2], c[1], c[3], c[0]] : options.ribbon.colors
    const release = satin(next, {
      ...options.ribbon, colors: dye,
      speed: paused || reduced.matches ? 0 : options.ribbon.speed,
      interactive: false
    })
    art = { dispose() { release(); next.remove() } }
    if (previous && !reduced.matches) {
      next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' })
      fadeTimer = w.setTimeout(() => { previous?.dispose(); previous = null }, 320)
    } else {
      previous?.dispose()
      previous = null
    }
  }
  function updateMotion() {
    motion.hidden = reduced.matches || options.ribbon.speed === 0
    motion.replaceChildren()
    glyph(motion, paused ? 'play' : 'pause')
    motion.title = paused ? labels.play : labels.pause
    attr(motion, motion.title)
    paint()
  }
  function tint(photo, delay = 70) {
    w.clearTimeout(delayed)
    if (photo === preview) return
    delayed = w.setTimeout(() => { preview = photo; paint() }, delay)
  }
  reduced.addEventListener('change', updateMotion, { signal: lifetime.signal })
  updateMotion()

  function photoButton(parent, photo, onClick) {
    const b = button(parent, 'photo', null, null, onClick)
    attr(b, labels.openPalette + ' ' + photo.name)
    const img = add(b, 'img')
    img.alt = ''
    img.draggable = false
    img.src = photo.image
    const meta = add(b, 'span', 'meta')
    add(meta, 'span', 'name', photo.name)
    const chips = add(meta, 'span', 'chips')
    for (const color of photo.colors) add(chips, 'span').style.backgroundColor = color
    return b
  }
  const picks = samples.map((photo, i) => {
    const b = photoButton(shelf, photo, () => detail(photo, photos))
    b.onpointerenter = e => { if (e.pointerType === 'mouse') tint(photo) }
    b.onpointerleave = () => { if (!page.inert) tint(null, 100) }
    b.onfocus = () => { if (b.matches(':focus-visible')) tint(photo) }
    b.onblur = () => { if (!page.inert) tint(null) }
    b.onkeydown = e => {
      const target = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: picks.length - 1 }[e.key]
      if (!Number.isInteger(target)) return
      e.preventDefault()
      picks[(target + picks.length) % picks.length].focus()
    }
    return b
  })

  // Keep the focus boundary local to the embedded example.
  const shade = add(layer, 'div', 'shade')
  shade.hidden = true
  const panel = add(shade, 'div', 'panel')
  panel.setAttribute('role', 'dialog')
  panel.setAttribute('aria-modal', 'true')
  let origin, headerBar, inner, move, lastPhoto, copyTimer
  const focused = () => layer.getRootNode().activeElement || d.activeElement
  function close() {
    shade.hidden = true
    page.inert = false
    panel.replaceChildren()
    w.clearTimeout(copyTimer)
    tint(null, 0)
    origin?.focus({ preventScroll: true })
    origin = headerBar = inner = move = null
  }
  function show(title, mode, onBack) {
    if (shade.hidden) {
      origin = page.contains(focused()) ? focused() : upload
      page.inert = true
      shade.hidden = false
    }
    move = null
    w.clearTimeout(copyTimer)
    if (mode !== 'detail') tint(null, 0)
    panel.dataset.view = mode
    panel.replaceChildren()
    attr(panel, title)
    headerBar = add(panel, 'div', 'panelHeader')
    if (onBack) button(headerBar, 'plain', labels.back, 'back', onBack, true)
    add(headerBar, 'h3', '', title)
    const closeButton = button(headerBar, 'plain', labels.close, 'close', close, true)
    inner = add(panel, 'div', 'inside')
    closeButton.focus({ preventScroll: true })
    panel.scrollTop = 0
  }
  shade.onclick = e => { if (e.target === shade) close() }
  panel.onkeydown = e => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      close()
      return
    }
    if (e.key === 'Tab') {
      const edges = Array.from(panel.querySelectorAll('button:not([disabled]),textarea')).filter(el => el.getClientRects().length)
      const first = edges[0], last = edges[edges.length - 1]
      if ((!e.shiftKey && focused() === last) || (e.shiftKey && focused() === first)) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus()
      }
    }
    if (move && !e.ctrlKey && !e.altKey && !e.metaKey && e.target.tagName !== 'TEXTAREA' &&
        (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault()
      move(e.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  function showMenu() {
    show(options.brand, 'menu')
    if (photos.length) button(inner, 'option', options.library, null, () => browse(false))
    button(inner, 'option', options.saved + (saved.size ? ' (' + saved.size + ')' : ''), null, () => browse(true))
    button(inner, 'option', options.about, null, showAbout)
  }

  function showAbout() {
    show(options.about, 'about')
    const list = add(inner, 'ol')
    for (const step of options.instructions) add(list, 'li', '', step)
    button(inner, 'primary', options.upload, 'upload', () => { close(); file.click() })
  }

  function browse(onlySaved, focusItem) {
    const list = onlySaved ? Array.from(saved) : photos
    show(onlySaved ? options.saved : options.library, 'library')
    if (!list.length) {
      const empty = add(inner, 'div', 'empty')
      glyph(empty, 'bookmark')
      add(empty, 'h4', '', labels.noSaved)
      add(empty, 'p', '', labels.noSavedHint)
      if (photos.length) button(empty, 'primary', labels.browse, null, () => browse(false))
      else button(empty, 'primary', options.upload, 'upload', () => { close(); file.click() })
      return
    }
    const grid = add(inner, 'div', 'gallery')
    for (const photo of list) {
      const b = photoButton(grid, photo, () => detail(photo, list, onlySaved))
      if (photo === focusItem) b.focus()
    }
  }

  function surprise() {
    const pool = photos.filter(p => p !== lastPhoto)
    detail(pool[Math.floor(Math.random() * pool.length)] || photos[0], photos)
  }

  function detail(photo, group, scope) {
    const restore = scope === undefined ? null : () => browse(scope, photo)
    show(photo.name, 'detail', restore)
    const title = headerBar.querySelector('h3')
    const image = add(inner, 'img', 'heroPhoto')
    const colors = add(inner, 'div', 'colors')
    const bar = add(inner, 'div', 'paletteActions')
    const index = add(bar, 'div', 'index')
    const arrows = add(index, 'div')
    button(arrows, 'plain', labels.previous, 'back', () => move(-1), true)
    button(arrows, 'plain', labels.next, 'next', () => move(1), true)
    index.hidden = group.length < 2
    const copyButton = button(bar, 'secondary', labels.copyCss, 'copy', () => {
      const vars = photo.colors.map((c, i) => '  --color-' + (i + 1) + ': ' + c + ';')
      writeColor([':root {', ...vars, '}'].join('\n'), copyButton)
    })
    const save = button(bar, 'primary', labels.save, 'bookmark', () => {
      if (saved.has(photo)) saved.delete(photo)
      else saved.add(photo)
      refreshCount()
      refreshSave()
      options.onSaved?.(Array.from(saved))
    })
    const note = add(inner, 'p', 'note')
    const alert = add(inner, 'div', 'feedback')
    alert.setAttribute('role', 'status')
    let copyId = 0
    function resetCopy() {
      ++copyId
      w.clearTimeout(copyTimer)
      alert.replaceChildren()
      for (const b of panel.querySelectorAll('[data-copied]')) delete b.dataset.copied
      copyButton.querySelector('span').textContent = labels.copyCss
    }
    async function writeColor(text, control) {
      resetCopy()
      const current = copyId
      try {
        await w.navigator.clipboard.writeText(text)
      } catch {
        if (!active || current !== copyId || !alert.isConnected) return
        add(alert, 'p', '', labels.manualCopy)
        const manual = add(alert, 'textarea')
        manual.readOnly = true
        attr(manual, labels.manualCopy)
        manual.rows = text.includes('\n') ? 7 : 1
        manual.value = text
        manual.focus()
        manual.select()
        return
      }
      if (!active || current !== copyId || !alert.isConnected) return
      control.dataset.copied = ''
      if (control === copyButton) copyButton.querySelector('span').textContent = labels.copied
      alert.textContent = labels.copied
      copyTimer = w.setTimeout(resetCopy, 1500)
    }
    function refreshSave() {
      const marked = saved.has(photo)
      save.setAttribute('aria-pressed', String(marked))
      save.title = marked ? labels.remove : labels.save
      attr(save, save.title)
      save.querySelector('span').textContent = marked ? labels.saved : labels.save
    }
    function fill() {
      lastPhoto = photos.includes(photo) ? photo : null
      tint(photo, 40)
      title.title = title.textContent = photo.name
      attr(panel, photo.name)
      image.src = photo.image
      image.alt = photo.alt
      resetCopy()
      const swatchIndex = [...colors.children].indexOf(focused())
      colors.replaceChildren()
      colors.style.setProperty('--xt10-count', Math.max(1, photo.colors.length))
      for (const value of photo.colors) {
        const b = button(colors, 'color', null, null, () => writeColor(value, b))
        attr(b, labels.copyColor + ' ' + value)
        const chip = add(b, 'span', 'swatch')
        chip.style.backgroundColor = value
        glyph(chip, 'check')
        add(b, 'span', '', value.toUpperCase())
      }
      if (swatchIndex >= 0) {
        const next = colors.children[Math.min(swatchIndex, colors.childElementCount - 1)] || copyButton
        next.focus({ preventScroll: true })
      }
      note.textContent = photo.tinted ? labels.tints : ''
      refreshSave()
      options.onPalette?.(photo)
    }
    if (group.length > 1) move = delta => {
      photo = group[(group.indexOf(photo) + delta + group.length) % group.length]
      fill()
    }
    fill()
  }

  const drop = add(layer, 'div', 'drop')
  drop.hidden = true
  glyph(drop, 'upload')
  add(drop, 'span', '', labels.drop)
  let depth = 0, pending
  const filesOnly = e => e.dataTransfer?.types.includes('Files')
  layer.ondragenter = e => {
    if (!filesOnly(e)) return
    depth++
    if (!pending && !page.inert) drop.hidden = false
  }
  layer.ondragleave = () => { if (depth && --depth === 0) drop.hidden = true }
  layer.ondragover = e => {
    if (!filesOnly(e)) return
    e.preventDefault()
    e.dataTransfer.dropEffect = pending || page.inert ? 'none' : 'copy'
  }
  layer.ondrop = e => {
    if (!filesOnly(e)) return
    e.preventDefault()
    e.stopPropagation()
    drop.hidden = true
    depth = 0
    sample(e.dataTransfer.files[0])
  }
  file.onchange = () => {
    sample(file.files?.[0])
    file.value = ''
  }
  async function sample(pick) {
    if (!pick || pending || page.inert) return
    status.textContent = ''
    if (pick.size > options.maxFileMB * 1024 * 1024) {
      status.textContent = labels.sizeError.replace('{size}', String(options.maxFileMB))
      return
    }
    if (!/^image\/(?:jpeg|png|webp|avif)$/i.test(pick.type)) {
      status.textContent = labels.formatError
      return
    }
    upload.disabled = true
    status.textContent = labels.working
    try {
      pending = w.URL.createObjectURL(pick)
      const img = new w.Image()
      img.src = pending
      await img.decode()
      if (!active) return
      if (!shade.hidden) { status.textContent = ''; return }
      const canvas = d.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true })
      const fit = limit => {
        const factor = Math.min(1, limit / Math.max(img.naturalWidth, img.naturalHeight))
        canvas.width = Math.max(1, Math.round(img.naturalWidth * factor))
        canvas.height = Math.max(1, Math.round(img.naturalHeight * factor))
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      }
      fit(90)
      const result = extract(ctx.getImageData(0, 0, canvas.width, canvas.height).data)
      if (!result) throw new Error()
      fit(1280)
      const name = pick.name.replace(/\.[^.]*$/, '') || labels.localPhoto
      const item = { name, image: canvas.toDataURL('image/webp', .94), alt: name, ...result }
      canvas.width = canvas.height = 1
      status.textContent = ''
      detail(item, [item])
      origin = upload
    } catch {
      if (active) status.textContent = labels.formatError
    } finally {
      if (pending) w.URL.revokeObjectURL(pending)
      pending = null
      upload.disabled = false
    }
  }

  return () => {
    if (!active) return
    active = false
    lifetime.abort()
    if (pending) w.URL.revokeObjectURL(pending)
    pending = null
    w.clearTimeout(delayed)
    w.clearTimeout(fadeTimer)
    w.clearTimeout(copyTimer)
    previous?.dispose()
    art?.dispose()
    saved.clear()
    layer.remove()
  }
}

