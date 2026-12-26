const mounted = new WeakMap()
let serial = 0

export function mount(root, options = {}) {
  mounted.get(root)?.()
  const doc = root.ownerDocument
  const svg = tag => doc.createElementNS('http://www.w3.org/2000/svg', tag)
  const axis = root.querySelector('[data-weave-axis]')
  const layers = []
  const rows = []
  const preview = root.querySelector('[data-weave-preview]')
  const edit = root.querySelector('[data-weave-edit]')
  const print = root.querySelector('[data-weave-print]')
  const wasOpen = root.hasAttribute('data-weave-open')

  // Odd cuts travel behind the title. Even cuts pass in front.
  for (const source of axis.ownerSVGElement.querySelectorAll('defs > g[data-weave-row]')) {
    const words = Array.from(source.children)
    const keys = words.map(word => word.getAttribute('data-weave-value'))
    const [w, h] = (source.getAttribute('data-weave-size') || '400 100').trim().split(/\s+/).map(Number)
    const step = w * 1.02
    const planes = [source.cloneNode(false), source.cloneNode(false)]
    for (const plane of planes) {
      plane.removeAttribute('id')
      plane.removeAttribute('data-weave-row')
      plane.setAttribute('aria-hidden', 'true')
    }
    axis.after(planes[0])
    axis.before(planes[1])
    layers.push(...planes)

    // Boundaries are measured on the centre line of the word.
    const cuts = [-.21, .085, .215, .435, .565, .785, .915, 1.21]
    const tracks = []
    for (let i = 0; i < cuts.length - 1; i++) {
      const plane = planes[i % 2]
      const sign = i % 2 ? -1 : 1
      const clip = svg('clipPath')
      do { clip.id = 'wb-weave-' + ++serial } while (doc.getElementById(clip.id))
      const face = svg('polygon')
      const a = cuts[i] * h
      const b = cuts[i + 1] * h
      const d = h * .19
      face.setAttribute('points', `0,${a+d} ${w},${a-d} ${w},${b-d} 0,${b+d}`)
      clip.append(face)
      const strip = svg('g')
      strip.setAttribute('clip-path', 'url(#' + clip.id + ')')
      const track = svg('g')
      track.setAttribute('data-weave-track', '')
      track.style.setProperty('--weave-delay', Math.abs(3 - i) * 24 + 'ms')
      words.forEach((word, index) => {
        const cell = svg('g')
        cell.setAttribute('transform', `translate(${sign * index * step} 0)`)
        cell.append(word.cloneNode(true))
        track.append(cell)
      })
      strip.append(track)
      plane.append(clip, strip)
      tracks.push({ track, sign })
    }
    rows.push({ name: source.getAttribute('data-weave-row'), keys, tracks, step })
  }

  function update() {
    const checked = root.querySelectorAll('input[type="radio"][name]:checked')
    const values = Object.fromEntries(Array.from(checked, input => [input.name, input.value]))
    for (const { name, keys, tracks, step } of rows) {
      const position = Math.max(0, keys.indexOf(values[name]))
      for (const { track, sign } of tracks) {
        track.style.transform = `translateX(${-sign * position * step}px)`
      }
    }
    options.onChange?.(values, root)
  }

  function show() {
    root.setAttribute('data-weave-open', '')
    edit?.focus()
  }

  function back() {
    root.removeAttribute('data-weave-open')
    preview?.focus()
  }

  function escape(event) {
    if (event.key === 'Escape' && !event.defaultPrevented && root.hasAttribute('data-weave-open')) back()
  }

  function output() {
    doc.defaultView.print()
  }

  function destroy() {
    if (mounted.get(root) !== destroy) return
    mounted.delete(root)
    root.removeEventListener('change', update)
    root.removeEventListener('keydown', escape)
    preview?.removeEventListener('click', show)
    edit?.removeEventListener('click', back)
    print?.removeEventListener('click', output)
    root.toggleAttribute('data-weave-open', wasOpen)
    for (const layer of layers) layer.remove()
  }

  mounted.set(root, destroy)
  root.addEventListener('change', update)
  root.addEventListener('keydown', escape)
  preview?.addEventListener('click', show)
  edit?.addEventListener('click', back)
  print?.addEventListener('click', output)
  update()
  return destroy
}
