const mounts = new WeakMap()

export function mount(root, options = {}) {
  mounts.get(root)?.()
  const $ = sel => root.querySelector('[data-' + sel + ']')
  const stage = $('stage'), art = $('art'), type = $('type'), bird = $('bird'), word = $('word')
  const block = type.parentElement
  const range = $('curve'), layer = $('layer'), preview = $('preview'), save = $('save')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const on = (el, name, fn) => el.addEventListener(name, fn, {signal: events.signal})
  let letters = [], curve = +range.value, plane = +root.hasAttribute('data-front')
  let target = plane, frame, last, url, portrait, proof = false

  function paint() {
    // At the crossover, pull the type clear of the leading wing.
    const lift = 1 - Math.abs(2 * plane - 1)
    if ((block.previousElementSibling === bird) !== (plane >= .5)) {
      if (plane >= .5) bird.after(block)
      else bird.before(block)
    }
    const size = 1 - .17 * lift
    type.setAttribute('transform', 'translate(720 ' + (344 + 86 * plane - 86 * lift) + ') scale(' + size + ')')
    for (const [el, x, tx, ty, sx, sy] of letters) {
      const t = x / 640
      const y = curve * (t * t - .42)
      const tilt = Math.atan(curve * t / 320) * 180 / Math.PI
      el.setAttribute('transform', `translate(${x} ${y}) skewY(${tilt}) scale(${sx} ${sy}) translate(${tx} ${ty})`)
    }
  }

  function publish() {
    if (!proof) return
    const copy = art.cloneNode(true)
    copy.removeAttribute('data-art')
    const xml = new XMLSerializer().serializeToString(copy)
    if (url) URL.revokeObjectURL(url)
    url = URL.createObjectURL(new Blob([xml], {type:'image/svg+xml'}))
    save.href = url
    save.download = options.filename || 'cutout.svg'
  }

  function typeset() {
    const value = word.value.trim()
    art.setAttribute('aria-label', [value, art.dataset.subject].filter(Boolean).join(', '))
    const chars = Array.from(value, char => {
      const el = document.createElementNS(art.namespaceURI, 'text')
      el.textContent = char
      return el
    })
    type.replaceChildren(...chars)
    const ctx = document.createElement('canvas').getContext('2d')
    const css = getComputedStyle(type)
    ctx.font = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily
    const boxes = chars.map(el => {
      const m = ctx.measureText(el.textContent)
      const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
      return { x: -m.actualBoundingBoxLeft, y: -m.actualBoundingBoxAscent,
        width, height: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent }
    })
    const top = Math.min(0, ...boxes.map(b => b.y))
    const bottom = Math.max(0, ...boxes.map(b => b.y + b.height))
    const sy = Math.min(4.2, 260 / (bottom - top + 5))
    const widths = boxes.map(b => (b.width || 30) + 9)
    const total = widths.reduce((a,b) => a + b, 0)
    const sx = Math.min(5.5, 1300 / total)
    let pen = -total / 2
    letters = boxes.map((b, i) => {
      const x = (pen + widths[i] / 2) * sx
      pen += widths[i]
      return [chars[i], x, -b.x - b.width / 2, -bottom, sx, sy]
    })
    paint()
    publish()
  }

  function settle() {
    cancelAnimationFrame(frame)
    frame = 0
    plane = target
    curve = +range.value
    paint()
  }

  function tick(now) {
    const dt = Math.max(0, now - last)
    last = now
    plane += Math.sign(target - plane) * Math.min(dt / 420, Math.abs(target - plane))
    curve += (+range.value - curve) * (1 - Math.exp(-dt / 78))
    if (plane === target && Math.abs(+range.value - curve) < .3) return settle()
    paint()
    frame = requestAnimationFrame(tick)
  }

  function tween() {
    if (motion.matches) return settle()
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  function layout() {
    // The print controls can change the stage height. Fit the proof without recomposing it.
    const tall = proof ? portrait : stage.clientWidth < 1.18 * stage.clientHeight
    const width = tall ? 900 : 1440, height = tall ? 1110 : 680
    const ratio = Math.min(stage.clientWidth / width, stage.clientHeight / height)
    stage.style.setProperty('--cw', width * ratio + 'px')
    stage.style.setProperty('--ch', height * ratio + 'px')
    if (portrait === tall) return
    portrait = tall
    art.setAttribute('viewBox', '0 0 ' + width + ' ' + height)
    for (const el of [art, $('paper')]) {
      el.setAttribute('width', width)
      el.setAttribute('height', height)
    }
    for (const el of art.querySelectorAll('[data-tall]')) {
      if (tall) el.setAttribute('transform', el.dataset.tall)
      else el.removeAttribute('transform')
    }
    publish()
  }

  function toggle() {
    if (!proof && !word.reportValidity()) return
    settle()
    proof = !proof
    root.toggleAttribute('data-proof', proof)
    $('edit').hidden = proof
    $('print').hidden = !proof
    preview.focus({preventScroll:true})
    if (proof) publish()
    else layout()
  }

  on(word, 'input', typeset)
  on(word, 'keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault()
      toggle()
    }
  })
  on(range, 'input', () => { curve = +range.value; paint() })
  for (const btn of root.querySelectorAll('[data-bend]')) {
    on(btn, 'click', () => { range.value = btn.dataset.bend; tween() })
  }
  on(layer, 'click', () => {
    target = 1 - target
    root.toggleAttribute('data-front', !!target)
    tween()
  })
  on(motion, 'change', settle)
  on(preview, 'click', toggle)
  on(root, 'keydown', e => {
    if (proof && e.key === 'Escape') {
      e.preventDefault()
      toggle()
    }
  })
  on($('print'), 'change', e => {
    $('paper').setAttribute('fill', e.target.value)
    root.style.setProperty('--cutout-paper', e.target.value)
    publish()
  })
  if (document.fonts) on(document.fonts, 'loadingdone', typeset)
  const resize = new ResizeObserver(layout)
  resize.observe(stage)
  layout()
  typeset()

  function cleanup() {
    if (events.signal.aborted) return
    events.abort()
    resize.disconnect()
    settle()
    if (url) URL.revokeObjectURL(url)
    save.removeAttribute('href')
    $('print').hidden = true
    $('edit').hidden = false
    root.removeAttribute('data-proof')
    mounts.delete(root)
  }
  mounts.set(root, cleanup)
  return cleanup
}
