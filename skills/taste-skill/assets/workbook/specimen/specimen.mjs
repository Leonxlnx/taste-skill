const active = new WeakMap()

export function mount(root, options = {}) {
  active.get(root)?.()
  const $ = key => root.querySelector('[data-' + key + ']')
  const all = key => [...root.querySelectorAll('[data-' + key + ']')]
  const stage = $('stage'), plate = $('plate'), title = $('imprint'), input = $('copy')
  const face = $('face'), style = $('cut'), tracking = $('tracking'), size = $('size')
  const sizeOut = $('pixels'), trackOut = $('units'), buttons = all('use')
  const scenes = new Map(all('scene').map(el => [el.dataset.scene, el]))
  const win = root.ownerDocument.defaultView
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new win.AbortController()
  const moving = new Map()
  const probe = title.cloneNode(false)
  probe.removeAttribute('id')
  probe.setAttribute('aria-hidden', 'true')
  Object.assign(probe.style, { visibility: 'hidden', fontSize: '256px', transform: 'none' })
  stage.append(probe)

  // Recover the pose between keyframes, even during a rotation.
  function pose(el) {
    const m = new win.DOMMatrixReadOnly(win.getComputedStyle(el).transform)
    const w = el.offsetWidth, h = el.offsetHeight
    return {
      x: m.e + w / 2, y: m.f + h / 2, turn: Math.atan2(m.b, m.a),
      w: w * Math.hypot(m.a, m.b), h: h * Math.hypot(m.c, m.d)
    }
  }

  function transform({ x, y, turn }, sx = 1, sy = 1) {
    return 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) rotate(' +
      turn + 'rad) scale(' + sx + ',' + sy + ')'
  }

  function move(el, target, from) {
    moving.get(el)?.cancel()
    const to = transform(target)
    el.style.transform = to
    if (!from || !el.offsetWidth || !el.offsetHeight) return
    const start = transform(from, from.w / el.offsetWidth, from.h / el.offsetHeight)
    moving.set(el, el.animate([{ transform: start }, { transform: to }], {
      duration: 680, easing: 'cubic-bezier(.58,0,.12,1)'
    }))
  }

  let scene, last
  function fit(transition = false) {
    const stageRect = stage.getBoundingClientRect()
    if (!stageRect.width || !stageRect.height) return
    const turn = scene.hasAttribute('data-vertical') ? Math.PI / 2 : 0
    const box = el => {
      const r = el.getBoundingClientRect()
      const sx = stage.offsetWidth / stageRect.width, sy = stage.offsetHeight / stageRect.height
      const w = r.width * sx, h = r.height * sy
      return {
        x: (r.left - stageRect.left) * sx + w / 2,
        y: (r.top - stageRect.top) * sy + h / 2,
        turn, w: turn ? h : w, h: turn ? w : h
      }
    }
    const slot = box(scene.querySelector('[data-slot]'))
    const frame = plate && box(scene.querySelector('[data-frame]'))
    const px = 256 * Math.min(slot.w / Math.max(1, probe.offsetWidth), slot.h / probe.offsetHeight)
      * (size ? Number(size.value) / 100 : 1)
    if (!Number.isFinite(px) || px <= 0) return
    const key = JSON.stringify([slot, frame])
    const animate = last && last !== key && transition && !motion.matches && title.animate
    const from = animate && pose(title), oldPlate = animate && plate && pose(plate)
    title.style.fontSize = px + 'px'
    if (sizeOut) sizeOut.textContent = Math.round(px) + ' px'
    if (last === key) return
    last = key
    if (plate) {
      plate.style.width = frame.w + 'px'
      plate.style.height = frame.h + 'px'
      move(plate, frame, oldPlate)
    }
    move(title, slot, from)
  }

  function choose(name, transition) {
    scene = scenes.get(name) || scenes.values().next().value
    root.dataset.context = scene.dataset.scene
    for (const item of scenes.values()) item.toggleAttribute('data-active', item === scene)
    for (const button of buttons)
      button.setAttribute('aria-pressed', String(button.dataset.use === scene.dataset.scene))
    fit(transition)
  }

  function edit() {
    const text = input.value.trim() || input.defaultValue || 'Aa'
    for (const span of [title, probe]) {
      if (span.textContent !== text) span.textContent = text
      if (face) span.style.fontFamily = face.value
      if (style) {
        const [weight, slant = 'normal'] = style.value.split(' ')
        span.style.fontWeight = weight
        span.style.fontStyle = slant
      }
      if (tracking) span.style.letterSpacing = Number(tracking.value) / 1000 + 'em'
    }
    if (tracking && trackOut) trackOut.textContent = tracking.value.replace('-', '−')
    if (scene) fit()
  }

  const signal = listeners.signal
  for (const button of buttons)
    button.addEventListener('click', () => choose(button.dataset.use, true), { signal })
  for (const field of [input, face, style, tracking, size])
    field?.addEventListener('input', edit, { signal })
  motion.addEventListener('change', () => {
    if (motion.matches) moving.forEach(a => a.cancel())
  }, { signal })
  const resize = new win.ResizeObserver(() => fit())
  for (const element of [stage, probe, ...all('slot'), ...all('frame')]) resize.observe(element)
  if (options.text != null) input.value = options.text
  edit()
  choose(options.context ?? root.dataset.context, false)

  function cleanup() {
    if (signal.aborted) return
    listeners.abort()
    resize.disconnect()
    moving.forEach(a => a.cancel())
    probe.remove()
    active.delete(root)
  }
  active.set(root, cleanup)
  return cleanup
}
