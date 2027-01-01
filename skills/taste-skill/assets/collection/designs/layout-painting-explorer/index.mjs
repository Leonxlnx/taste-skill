import { mount as mountTree } from '../topic-tree/index.mjs'

export function mount(root, options) {
  const d = root.ownerDocument, w = d.defaultView
  const add = (parent, tag, cls, text) => {
    const node = d.createElement(tag)
    if (cls) node.className = 'lr-' + cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const action = (parent, cls, label, fn) => {
    const node = add(parent, 'button', cls)
    node.type = 'button'
    if (label) node.setAttribute('aria-label', label)
    node.onclick = fn
    return node
  }
  const glyphs = {
    find: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
    shuffle: 'M3 6h2.5c5.8 0 6 12 12 12H21m-3.5-3.5L21 18l-3.5 3.5M3 18h2.5c2.1 0 3.4-1.6 4.7-3.6m3.7-4.9C15.2 7.3 16.1 6 18 6h3m-3.5-3.5L21 6l-3.5 3.5',
    next: 'M4 12h16m-7-7 7 7-7 7',
    back: 'M20 12H4m7-7-7 7 7 7',
    open: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    close: 'M5 5l14 14m0-14L5 19'
  }
  function icon(parent, name) {
    const ns = 'http://www.w3.org/2000/svg'
    const svg = d.createElementNS(ns, 'svg'), path = d.createElementNS(ns, 'path')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('aria-hidden', 'true')
    path.setAttribute('d', glyphs[name])
    svg.append(path)
    parent.append(svg)
  }
  function picture(parent, item, detail = false) {
    if (!item?.image) return
    const img = add(parent, 'img')
    img.alt = detail ? '' : item.alt
    img.draggable = false
    img.onerror = () => { img.hidden = true }
    try {
      const url = new URL(item.image, d.baseURI)
      if (!/^(https?|blob):$/.test(url.protocol) &&
          !(url.protocol === 'file:' && d.location.protocol === 'file:') &&
          !/^data:image\/(avif|gif|webp|png|jpe?g);base64,/i.test(url.href)) {
        img.remove()
        return
      }
      img.src = url.href
    } catch { img.remove(); return }
    if (detail) {
      const [x = 50, y = 50, zoom = 1] = item.crop || []
      const point = [x, y].map(n => Math.min(100, Math.max(0, n)) + '%').join(' ')
      img.style.transformOrigin = img.style.objectPosition = point
      img.style.transform = 'scale(' + Math.max(1, Math.min(4, zoom)) + ')'
    }
    return img
  }

  const topics = options.topics.slice(0, 8)
  const groups = topics.map(t => ({ name: t.name, leaves: t.studies.slice(0, 5).map(s => s.name) }))
  const studies = topics.flatMap(t => t.studies.slice(0, 5))
  const byID = new Map(studies.map(item => [item.id, item]))
  const picks = [...new Set(options.featured.map(id => byID.get(id)).filter(Boolean))].slice(0, 3)
  const featured = picks.length ? picks : studies.slice(0, 3)
  const frame = add(root, 'section', 'room')
  frame.setAttribute('aria-label', options.heading)
  for (const key of ['header', 'rule']) frame.style.setProperty('--lr-' + key, options[key])
  for (const key of ['paper', 'ink', 'muted', 'accent']) frame.style.setProperty('--lr-' + key, options.diagram[key])
  frame.style.fontFamily = options.font + ', sans-serif'
  frame.style.setProperty('--lr-heading', options.headingFont + ', serif')
  frame.style.setProperty('--lr-scale', options.diagram.scale)
  frame.style.setProperty('--lr-size', Math.max(.65, Math.min(1.35, options.thumbnailSize)))
  const head = add(frame, 'header', 'bar')
  add(head, 'h2', 'brand', options.heading)
  const controls = add(head, 'div', 'actions')
  const search = action(controls, 'find', options.searchLabel, () => toggleSearch(flyout.hidden))
  search.hidden = !studies.length
  icon(search, 'find')
  add(search, 'span', '', options.searchLabel)
  search.setAttribute('aria-expanded', 'false')
  const shuffle = action(controls, 'shuffle', options.shuffleLabel, () => {
    const pool = studies.filter(item => item !== selected)
    jump(pool[Math.floor(Math.random() * pool.length)])
  })
  shuffle.hidden = studies.length < 2
  icon(shuffle, 'shuffle')
  add(shuffle, 'span', '', options.shuffleLabel)
  const flyout = add(head, 'div', 'flyout')
  flyout.hidden = true
  const field = add(flyout, 'div', 'field')
  icon(field, 'find')
  const query = add(field, 'input')
  query.type = 'search'
  query.autocomplete = 'off'
  query.placeholder = options.searchHint
  query.setAttribute('aria-label', options.searchHint)
  icon(action(field, 'close', options.closeLabel, () => toggleSearch(false, true)), 'close')
  const results = add(flyout, 'div', 'results')
  const body = add(frame, 'div', 'spread')
  const panel = add(body, 'div', 'panel')
  const stage = add(body, 'div', 'stage')
  const map = add(stage, 'div', 'map')
  if (options.thumbnailSize > 0) map.classList.add('lr-illustrated')
  const viewer = add(stage, 'div', 'viewer')
  viewer.hidden = true
  const announce = add(frame, 'span', 'announce')
  announce.setAttribute('role', 'status')

  let selected = null, branch = null, plate, disposed = false
  let viewerScroll = null
  const buttons = new Map(), covers = new Map()
  // The same study controls both the branch thumbnail and the reading list.
  function showCover(topic, item) {
    const round = covers.get(topic)
    if (!round || round.dataset.work === item?.id) return
    round.dataset.work = item?.id || ''
    if (!item) { round.replaceChildren(); return }
    const incoming = picture(round, item, true)
    if (!incoming) return
    const reveal = () => {
      if (disposed || round.lastElementChild !== incoming) return
      while (incoming.previousElementSibling) incoming.previousElementSibling.remove()
    }
    if (incoming.complete) reveal()
    else incoming.onload = reveal
  }
  function restoreCover(topic) {
    showCover(topic, (topic === branch && selected) || byID.get(topic.cover) || topic.studies[0])
  }
  function preview(link, item) {
    // Let the tree paint its own highlights, including connecting strokes.
    const send = type => {
      if (w.PointerEvent) buttons.get(item)?.dispatchEvent(new w.PointerEvent(type, { pointerType: 'mouse' }))
    }
    link.onpointerenter = e => { if (e.pointerType !== 'touch') send('pointerenter') }
    link.onpointerleave = () => send('pointerleave')
    link.onfocus = () => { if (link.matches(':focus-visible')) send('pointerenter') }
    link.onblur = () => send('pointerleave')
  }
  function jump(item) {
    toggleSearch(false)
    if (item && item === selected) { closePicture(false); return }
    if (item) buttons.get(item)?.click()
    else origin.click()
  }
  function closePicture(restore) {
    viewer.hidden = true
    map.inert = false
    viewer.replaceChildren()
    if (plate) {
      plate.setAttribute('aria-expanded', 'false')
      plate.setAttribute('aria-label', options.expandLabel)
    }
    if (restore && viewerScroll !== null) frame.scrollTop = viewerScroll
    viewerScroll = null
    if (restore) plate?.focus({ preventScroll: true })
  }
  function openPicture(item) {
    if (!viewer.hidden) { closePicture(true); return }
    viewer.hidden = false
    map.inert = true
    picture(viewer, item)
    const close = action(viewer, 'close', options.closeLabel, () => closePicture(true))
    icon(close, 'close')
    plate.setAttribute('aria-expanded', 'true')
    plate.setAttribute('aria-label', options.closeLabel)
    // On short screens the reading panel can sit a full viewport below the picture.
    const top = frame.getBoundingClientRect().top
    if (close.getBoundingClientRect().top < top) {
      viewerScroll = frame.scrollTop
      frame.scrollTop += stage.getBoundingClientRect().top - top
    }
    close.focus({ preventScroll: true })
  }
  function renderPanel() {
    panel.replaceChildren()
    plate = null
    if (branch) {
      const path = add(panel, 'div', 'path')
      const back = action(path, 'back', null, () => jump(null))
      icon(back, 'back')
      add(back, 'span', '', options.resetLabel)
      if (selected) {
        const parent = action(path, 'parent', null, () => jump(branch))
        add(parent, 'span', '', branch.name)
        add(path, 'span', 'leafname', selected.name)
      } else add(path, 'span', 'leafname', branch.name)
    }
    if (!selected) {
      const links = add(panel, 'div', 'links')
      for (const item of branch ? branch.studies.slice(0, 5) : featured) {
        const link = action(links, 'lesson', null, () => jump(item))
        preview(link, item)
        const title = add(link, 'span', 'prompt', item.prompt)
        icon(title, 'next')
        add(link, 'span', 'teaser', item.teaser)
      }
    } else {
      const item = selected
      const info = add(panel, 'article', 'study')
      if (item.image) {
        plate = action(info, 'plate', options.expandLabel, () => openPicture(item))
        plate.setAttribute('aria-expanded', 'false')
        const image = picture(plate, item)
        if (image && item.crop) {
          const [x, y, zoom] = item.crop
          image.style.transformOrigin = x + '% ' + y + '%'
          image.style.setProperty('--lr-detail', Math.max(1.3, Math.min(4, zoom)))
        }
        const enlarge = add(plate, 'span', 'enlarge')
        icon(enlarge, 'open')
      }
      const meta = add(info, 'div', 'info')
      add(meta, 'h3', 'work', item.work)
      add(meta, 'p', 'caption', [item.artist, item.date].filter(Boolean).join(', '))
      add(info, 'p', 'note', item.note)
      const related = byID.get(item.related)
      if (related && related !== item) {
        const link = action(info, 'related', null, () => jump(related))
        preview(link, related)
        add(link, 'span', '', related.prompt)
        icon(link, 'next')
      }
    }
    panel.scrollTop = 0
  }
  function onSelect(topicName, leafName) {
    const active = frame.getRootNode().activeElement
    const refocus = panel.contains(active) || viewer.contains(active)
    closePicture(false)
    branch = topics.find(t => t.name === topicName) || null
    selected = branch?.studies.find(s => s.name === leafName) || null
    for (const topic of covers.keys()) restoreCover(topic)
    renderPanel()
    if (refocus) panel.querySelector('button')?.focus({ preventScroll: true })
    announce.textContent = selected ? [selected.work, selected.artist, selected.note].join('. ') : branch?.name || options.resetLabel
    options.onSelect?.(branch, selected)
  }
  const stop = mountTree(map, { ...options.diagram, groups, onSelect })
  const origin = map.querySelector('.topic.title')
  const nodes = [...map.querySelectorAll('button.topic')]
  let idx = 0
  for (const topic of topics) {
    const label = nodes[idx++]
    buttons.set(topic, label)
    for (const study of topic.studies.slice(0, 5)) {
      const leaf = nodes[idx++]
      buttons.set(study, leaf)
      leaf.onpointerenter = e => { if (e.pointerType !== 'touch') showCover(topic, study) }
      leaf.onfocus = () => { if (leaf.matches(':focus-visible')) showCover(topic, study) }
      leaf.onpointerleave = leaf.onblur = () => restoreCover(topic)
    }
    if (options.thumbnailSize > 0) {
      const round = add(label, 'span', 'round')
      covers.set(topic, round)
      restoreCover(topic)
    }
  }
  renderPanel()

  function normalize(value) {
    return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  }
  const index = topics.flatMap(t => t.studies.slice(0, 5).map(item => ({
    item, words: normalize([t.name, item.name, item.work, item.artist, item.date, item.prompt].join(' '))
  })))
  function filter() {
    const parts = normalize(query.value.trim()).split(/\s+/)
    results.replaceChildren()
    for (const { item, words } of index) {
      if (!parts.every(word => words.includes(word))) continue
      const entry = action(results, 'result', null, () => {
        toggleSearch(false, true)
        jump(item)
      })
      const thumb = add(entry, 'span', 'thumb')
      picture(thumb, item, true)
      const copy = add(entry, 'span', 'resultcopy')
      add(copy, 'strong', '', item.work)
      add(copy, 'span', '', item.artist)
    }
    if (!results.childElementCount) add(results, 'p', 'nothing', options.noResults).setAttribute('role', 'status')
    results.scrollTop = 0
  }
  function toggleSearch(open, restore = false) {
    flyout.hidden = !open
    search.setAttribute('aria-expanded', String(open))
    if (open) {
      query.value = ''
      filter()
      query.focus({ preventScroll: true })
    } else if (restore) search.focus({ preventScroll: true })
  }
  query.oninput = filter
  flyout.onkeydown = e => {
    const matches = [...results.querySelectorAll('button')]
    if (e.key === 'Enter' && e.target === query) {
      e.preventDefault()
      matches[0]?.click()
    }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return
    e.preventDefault()
    const targets = [query, ...matches]
    const direction = e.key === 'ArrowDown' ? 1 : -1
    targets[(targets.indexOf(e.target) + direction + targets.length) % targets.length].focus()
  }
  function outside(e) {
    if (!flyout.hidden && !e.composedPath().includes(flyout) && !e.composedPath().includes(search)) toggleSearch(false)
  }
  d.addEventListener('pointerdown', outside, true)
  d.addEventListener('focusin', outside, true)
  frame.onkeydown = e => {
    if (e.key === 'Escape') {
      if (!flyout.hidden) toggleSearch(false, true)
      else if (!viewer.hidden) closePicture(true)
      else if (branch && !map.contains(e.target)) jump(null)
      else return
      e.preventDefault()
      e.stopPropagation()
    }
  }
  map.onkeydown = e => {
    if (!nodes.includes(e.target)) return
    const vectors = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    if (!Object.hasOwn(vectors, e.key)) return
    e.preventDefault()
    const [vx, vy] = vectors[e.key]
    const center = el => {
      const r = el.getBoundingClientRect()
      return [r.left + r.width / 2, r.top + r.height / 2]
    }
    const [x, y] = center(e.target)
    let target, score = Infinity
    for (const node of nodes) {
      const [nx, ny] = center(node)
      const along = (nx - x) * vx + (ny - y) * vy
      const across = Math.abs((ny - y) * vx - (nx - x) * vy)
      const cost = along + 2 * across
      if (along > 1 && cost < score) { score = cost; target = node }
    }
    target?.focus({ preventScroll: true })
  }
  return () => {
    if (disposed) return
    disposed = true
    d.removeEventListener('pointerdown', outside, true)
    d.removeEventListener('focusin', outside, true)
    stop()
    frame.remove()
  }
}
