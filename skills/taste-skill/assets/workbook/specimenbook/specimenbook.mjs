const mounted = new WeakMap()

export function mount(root, options = {}) {
  mounted.get(root)?.()
  const at = key => root.querySelector('[data-' + key + ']')
  const shelf = at('shelf'), reader = at('reader'), index = at('index'), tools = at('tools')
  const volumes = [...shelf.children], books = [...reader.children]
  const memory = books.map(() => 0)
  const quiet = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const listen = (el, type, fn) => el?.addEventListener(type, fn, {signal: events.signal})
  const box = el => el.getBoundingClientRect()
  const fmt = options.format || ((n, total) => (2*n+1) + '–' + (2*n+2) + ' / ' + (2*total))
  let picked = Math.min(volumes.length - 1, Math.max(0, Number.isFinite(options.initial) ? Math.trunc(options.initial) : 0))
  let open = false, job
  const spread = () => books[picked].children[memory[picked]]
  const state = () => open ? picked + '/' + memory[picked] : '-'

  function pick(i, center = false) {
    volumes[picked].removeAttribute('aria-current')
    picked = (i + volumes.length) % volumes.length
    const button = volumes[picked]
    button.setAttribute('aria-current', 'true')
    for (const name of root.querySelectorAll('[data-name]'))
      name.textContent = books[picked].getAttribute('aria-label')
    if (center) shelf.scrollLeft += box(button).left + box(button).width/2 - box(shelf).left - shelf.clientWidth/2
  }

  function rest() {
    if (job) {
      reader.removeAttribute('data-moving')
      job.parts[0].onfinish = null
      job.parts.forEach(a => a.cancel())
      job.after?.()
      job = null
    }
    reader.hidden = !open
    books.forEach((book, i) => {
      book.hidden = i !== picked || !open
      Array.from(book.children).forEach((el, j) => { el.hidden = j !== memory[i] })
    })
  }

  function play(from, tracks, duration, after) {
    if (quiet.matches || !root.animate) {
      after?.()
      rest()
      return
    }
    reader.setAttribute('data-moving','')
    const parts = tracks.map(([el, frames]) =>
      el.animate(frames, {duration, fill: 'both', easing: 'cubic-bezier(.39,.02,.28,1)'})
    )
    job = {parts, from, after}
    parts[0].onfinish = rest
  }

  function unfold(from) {
    const button = volumes[picked], cover = button.querySelector('[data-cover]')
    const [left, right] = spread().children
    const a = box(button), b = box(right)
    const x = a.left - b.left, y = a.top + a.height/2 - b.top - b.height/2
    if (!a.height || !b.height) return rest()
    const s = a.height / b.height
    const tilt = Math.acos(Math.min(1, a.width / (b.width*s))) * 180/Math.PI
    const start = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ') rotateY(' + tilt + 'deg)'
    const k = Math.min(1, reader.clientWidth / (2*b.width))
    const end = k === 1 ? .9 : .78
    const dx = box(reader).left + reader.clientWidth/2 - b.left
    const meet = 'translateX(' + dx + 'px) scale(' + k + ')'
    const fly = (t, angle = 0) => ({transform: t + ' perspective(2900px) rotateY(' + angle + 'deg)', visibility: 'visible'})
    const next = cover.nextSibling
    spread().append(cover)
    const tracks = [
      [shelf, [{opacity: 1, visibility:'visible'}, {opacity:0, visibility:'visible', offset:.38}, {opacity:0}]],
      [button, [{opacity:0},{opacity:0}]],
      [right, [fly(start), {...fly(meet),offset:.36}, {...fly(meet),offset:end}, fly('scale(1)')]],
      [cover, [fly(start), {...fly(meet),offset:.36}, {...fly(meet,-180),offset:end}, fly('scale(1)',-180)]],
      [left, [fly(start,180), {...fly(meet,180),offset:.36}, {...fly(meet,-5),offset:end}, fly('scale(1)')]]
    ]
    play(from, tracks, 820, () => button.insertBefore(cover, next))
    if (job && !open) job.parts.forEach(a => { a.currentTime = 820; a.reverse() })
  }

  function turn(from, old, forward) {
    const [front, back] = forward ? [old.lastElementChild, spread().firstElementChild]
      : [old.firstElementChild, spread().lastElementChild]
    const flip = angle => ({transform:'perspective(2800px) rotateY(' + angle + 'deg)', zIndex:3})
    const sign = forward ? -1 : 1
    play(from, [
      [front, [flip(0), flip(sign*180)]],
      [back, [flip(-sign*180), flip(0)]]
    ], 530)
  }

  function size() {
    if (open && at('fit')) {
      const ratio = parseFloat(getComputedStyle(root).getPropertyValue('--wb-page'))
      at('fit').hidden = reader.clientWidth >= box(at('stage')).height * 2 * ratio - 1
    }
  }

  function go(i, n) {
    const showing = i >= 0, change = showing !== open
    if (!change && (!showing || n < 0 || n >= books[i].childElementCount || n === memory[i])) return
    const from = state(), old = spread(), before = memory[picked]
    const goal = showing ? i + '/' + n : '-'
    const reverse = job?.from === goal
    if (!reverse) rest()
    if (showing) {
      if (change) pick(i)
      memory[i] = n
    }
    open = showing
    index.hidden = open
    tools.hidden = !open
    shelf.inert = open
    reader.inert = !open
    reader.hidden = books[picked].hidden = spread().hidden = false
    size()
    const count = books[picked].childElementCount
    at('count').textContent = fmt(memory[picked], count)
    at('prev').setAttribute('aria-disabled', String(memory[picked] === 0))
    at('next').setAttribute('aria-disabled', String(memory[picked] === count-1))
    if (reverse) {
      job.from = from
      job.parts.forEach(a => a.reverse())
    } else if (change) {
      if (open) reader.scrollLeft = 0
      unfold(from)
    } else {
      reader.scrollLeft = n > before ? 0 : reader.scrollWidth
      turn(from, old, n > before)
    }
    if (change) (open ? at('back') : volumes[picked]).focus({preventScroll:true})
  }

  const step = d => open ? go(picked, memory[picked]+d) : pick(picked+d, true)
  volumes.forEach((button, i) => {
    listen(button, 'click', () => go(i, memory[i]))
    listen(button, 'focus', () => { if (!open) pick(i) })
    listen(button, 'pointerenter', e => { if (!open && !job && e.pointerType === 'mouse') pick(i) })
  })
  listen(shelf, 'scroll', () => {
    if (open || job) return
    const a = box(shelf), b = box(volumes[picked])
    if (b.left >= a.left-1 && b.right <= a.right+1) return
    const center = el => Math.abs(box(el).left + box(el).right - a.left - a.right)
    pick(volumes.indexOf(volumes.reduce((x,y) => center(x) < center(y) ? x : y)))
  })
  listen(at('open'), 'click', () => go(picked, memory[picked]))
  listen(at('back'), 'click', () => go(-1))
  for (const key of ['prev','next','earlier','later'])
    listen(at(key), 'click', () => step(key === 'prev' || key === 'earlier' ? -1 : 1))
  listen(at('fit'), 'click', e => {
    rest()
    e.currentTarget.setAttribute('aria-pressed', String(reader.toggleAttribute('data-both')))
    reader.scrollLeft = 0
  })
  listen(root, 'keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    if (e.key === 'Escape' && open) go(-1)
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const d = e.key === 'ArrowRight' ? 1 : -1
      const edge = d > 0 ? reader.scrollWidth - reader.clientWidth : 0
      if (open && !job && Math.abs(reader.scrollLeft - edge) > 1) reader.scrollLeft = edge
      else step(d)
      if (!open && shelf.contains(e.target)) volumes[picked].focus({preventScroll:true})
    } else return
    e.preventDefault()
  })
  listen(quiet, 'change', rest)
  const observer = new ResizeObserver(() => {
    if (job) rest()
    size()
    if (!open) {
      const a = box(shelf), b = box(volumes[picked])
      if (b.left < a.left-1 || b.right > a.right+1) pick(picked,true)
    }
  })
  observer.observe(at('stage'))
  pick(picked, true)
  function cleanup() {
    if (events.signal.aborted) return
    events.abort()
    observer.disconnect()
    open = false
    rest()
    shelf.inert = reader.inert = false
    index.hidden = false
    tools.hidden = true
    volumes[picked].removeAttribute('aria-current')
    reader.removeAttribute('data-both')
    at('fit')?.setAttribute('aria-pressed','false')
    mounted.delete(root)
  }
  mounted.set(root, cleanup)
  return cleanup
}
