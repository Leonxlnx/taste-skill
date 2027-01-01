// R170 · HTML variant. Move the original picture into a measured print slot.
// Preserve real type, responsive images and a stable focal point throughout.
const cap = p => Math.max(0, Math.min(1, p))
const smooth = p => p * p * (3 - 2 * p)

export function mountPrint(track, {stage, sheet, slot, reverse = false, rotation = 0,
                                  start = 0, end = 1, ease = smooth, onFrame,
                                  travel = 'sticky', rest = 'image'} = {}) {
  const view = track.ownerDocument.defaultView
  const reduce = view.matchMedia('(prefers-reduced-motion: reduce)')
  if (![stage, sheet, slot].every(node => node && track.contains(node)) ||
      slot === sheet || !stage.contains(slot) || !stage.contains(sheet)) {
    throw new TypeError('Place a sheet and a separate slot inside the sticky stage.')
  }
  if (!(start >= 0 && start < end && end <= 1)) throw new RangeError('Use 0 ≤ start < end ≤ 1')
  if (!['sticky','entry'].includes(travel) || !['image','print'].includes(rest)) throw new TypeError('Unknown print travel or resting view.')
  let pending = 0, changed = true, last, box
  const saved = new Map()
  function set(node, property, value) {
    if (!saved.has(property)) saved.set(property, [node, node.style.getPropertyValue(property), node.style.getPropertyPriority(property)])
    node.style.setProperty(property, value)
  }
  function paint() {
    pending = 0
    const top = track.getBoundingClientRect().top
    const fresh = changed
    if (fresh) {
      // Only untransformed elements take part in measurement. An animated
      // parent (including a scaled preview) must never affect its own endpoint.
      const stageBox = stage.getBoundingClientRect()
      const target = slot.getBoundingClientRect()
      const sx = stage.offsetWidth / (stageBox.width || 1) || 1
      const sy = stage.offsetHeight / (stageBox.height || 1) || 1
      box = { width: stage.clientWidth, height: stage.clientHeight,
              left: (target.left - stageBox.left) * sx - stage.clientLeft,
              top: (target.top - stageBox.top) * sy - stage.clientTop,
              dw: target.width * sx, dh: target.height * sy,
              travel: (track.offsetHeight - stage.offsetHeight) / sy }
      changed = false
    }
    // For ordinary flow the last screen may have less than one viewport of travel.
    // Finish by the page end without requiring extra padding below the footer.
    let distance = box.travel, offset = -top
    if (travel === 'entry') {
      const remaining = track.ownerDocument.documentElement.scrollHeight - (view.scrollY + top)
      distance = Math.min(view.innerHeight, Math.max(1,remaining))
      offset = view.innerHeight - top
    }
    const p = reduce.matches || distance <= 0 ? 0 : cap((offset / distance - start) / (end - start))
    const amount = reduce.matches ? (rest === 'print' ? 1 : 0) : cap(ease(reverse ? 1 - p : p))
    if (p === last && !fresh) return
    last = p
    const {width:w, height:h, dw, dh, left, top:y} = box
    set(track, '--print-progress', String(amount))
    set(sheet, 'width', w+(dw-w)*amount+'px')
    set(sheet, 'height', h+(dh-h)*amount+'px')
    set(sheet, 'transform', 'translate3d('+left*amount+'px,'+y*amount+'px,0) rotate('+rotation*amount+'deg)')
    onFrame?.(amount, p)
  }
  function schedule() {
    if (!pending) pending = view.requestAnimationFrame(paint)
  }
  function refresh() { changed = true; schedule() }
  const ro = new view.ResizeObserver(refresh)
  for (const node of [slot, stage, track]) ro.observe(node)
  view.addEventListener('scroll', schedule, {passive:true})
  view.addEventListener('resize', refresh)
  reduce.addEventListener('change', refresh)
  paint()
  return () => {
    ro.disconnect()
    view.removeEventListener('scroll', schedule)
    view.removeEventListener('resize', refresh)
    reduce.removeEventListener('change', refresh)
    view.cancelAnimationFrame(pending)
    for (const [prop,[el,val,priority]] of saved) {
      if (val) el.style.setProperty(prop, val, priority)
      else el.style.removeProperty(prop)
    }
  }
}
