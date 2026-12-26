const mounted = new WeakMap()

export function mount(root, options = {}) {
  mounted.get(root)?.()
  const doc = root.ownerDocument, win = doc.defaultView
  const get = (s, el = root) => el.querySelector(s)
  const back = get('[data-route-back]')
  const links = [...root.querySelectorAll('[data-route-index] a[href^="#"]')]
  const pages = [...root.querySelectorAll('[data-route-page]')]
  const entries = links.map(link => {
    const page = pages.find(p => p.id && '#' + p.id === link.hash)
    const find = key => get('[data-route-' + key + ']', link)
    return {
      link, page, art: find('art'), key: find('key'), name: find('name'),
      heading: page && get('[data-route-name]', page),
      copy: page && get('[data-route-copy]', page),
      current: link.getAttribute('aria-current'), hidden: page?.hidden, top: 0
    }
  })
  if (!back || !links.length || entries.some(e => !e.name || !e.heading || !e.copy)) {
    throw new Error('Each route link needs a named page with a scrollable copy region, plus one back button.')
  }

  const signal = new win.AbortController()
  const on = (el, type, fn) => el?.addEventListener(type, fn, { signal: signal.signal })
  const media = win.matchMedia('(prefers-reduced-motion: reduce)')
  const hidden = back.hidden
  const title = get('[data-route-title]')
  const parts = [title, ...entries.flatMap(e => [e.art, e.key, e.name, e.heading])].filter(Boolean)
  const measure = () => new Map(parts.map(el => [el, el.getBoundingClientRect()]))
  const running = new Set()
  let active, size
  function stop() {
    for (const effect of running) effect.cancel()
    running.clear()
  }
  function move(el, from, duration, delay = 0) {
    const effect = el.animate([from, { transform: 'none', opacity: 1 }], {
      duration, delay, easing: 'cubic-bezier(.19,.85,.23,1)', fill: 'backwards'
    })
    running.add(effect)
    effect.onfinish = () => running.delete(effect)
  }
  function stage(next, focus = true, motion = true) {
    if (active === next) return
    const old = active
    const before = motion && !media.matches && root.animate && measure()
    stop()
    if (old) old.top = old.copy.scrollTop
    active = next
    root.dataset.routeView = next ? 'read' : 'index'
    back.hidden = !next
    for (const e of entries) {
      e.page.hidden = e !== next
      if (e === next) e.link.setAttribute('aria-current', 'location')
      else e.link.removeAttribute('aria-current')
    }
    if (next) next.copy.scrollTop = next.top
    if (focus) (next?.copy || old?.link)?.focus({ preventScroll: true })
    size = [root.offsetWidth, root.offsetHeight]
    if (!before) return
    const after = measure()
    for (const el of parts) {
      const to = after.get(el)
      if (!to.height || !to.width) continue
      let from = before.get(el)
      const headline = el === next?.heading || el === old?.name
      if (el === next?.heading) {
        from = before.get(next.name)
        if (!from.height) from = before.get(next.key)
      }
      if (el === old?.name) from = before.get(old.heading)
      if (!from?.height || !from.width) continue
      const x = from.left - to.left, y = from.top - to.top
      const scale = from.height / to.height
      const width = el.hasAttribute('data-route-art') ? from.width / to.width : scale
      if (Math.abs(x) + Math.abs(y) < .5 && Math.abs(1 - scale) + Math.abs(1 - width) < .01) continue
      move(el, { transform: `translate(${x}px,${y}px) scale(${width},${scale})` }, headline ? 620 : 500)
    }
    if (next) {
      const direction = old && entries.indexOf(old) > entries.indexOf(next) ? -1 : 1
      move(next.copy, { transform: `translateY(${direction * 2.5}rem)`, opacity: 0 }, 400, 140)
    }
  }
  function select(entry) {
    if (active === entry) return
    if (options.history) {
      const hash = entry ? entry.link.hash : root.id ? '#' + root.id : ''
      win.history.pushState(win.history.state, '', hash || win.location.href.split('#')[0])
    }
    stage(entry)
  }
  function locationEntry() {
    return entries.find(e => e.link.hash === win.location.hash) || null
  }
  on(root, 'click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.shiftKey || event.ctrlKey || event.altKey) return
    if (back.contains(event.target)) return select(null)
    const link = event.target.closest('a[href^="#"]')
    if (!link || link.target || link.hasAttribute('download')) return
    if (active && root.id && link.hash === '#' + root.id) {
      event.preventDefault()
      return select(null)
    }
    const entry = entries.find(e => e.link.hash === link.hash)
    if (!entry) return
    event.preventDefault()
    select(entry)
  })
  on(root, 'keydown', event => {
    if (event.key === 'Escape' && active && !event.defaultPrevented) {
      event.preventDefault()
      select(null)
    }
  })
  if (options.history) on(win, 'hashchange', () => stage(locationEntry(), root.contains(doc.activeElement) || (active && doc.activeElement === doc.body)))
  on(media, 'change', stop)
  on(doc.fonts, 'loadingdone', stop)
  on(win, 'resize', stop)
  const observer = win.ResizeObserver && new win.ResizeObserver(() => {
    if (size[0] !== root.offsetWidth || size[1] !== root.offsetHeight) stop()
  })
  stage(options.history ? locationEntry() : null, false, false)
  observer?.observe(root)

  function cleanup() {
    if (signal.signal.aborted) return
    signal.abort()
    observer?.disconnect()
    stop()
    delete root.dataset.routeView
    back.hidden = hidden
    for (const e of entries) {
      e.page.hidden = e.hidden
      if (e.current == null) e.link.removeAttribute('aria-current')
      else e.link.setAttribute('aria-current', e.current)
    }
    mounted.delete(root)
  }
  mounted.set(root, cleanup)
  return cleanup
}
