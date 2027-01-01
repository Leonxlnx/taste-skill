import { mount as mountMatrix } from '../lit-matrix/index.mjs'
import { mount as mountKeyboard } from '../key-light/index.mjs'

export function mount(root, options) {
  const doc = root.ownerDocument, win = doc.defaultView
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, {signal:events.signal})
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
  function make(parent, tag, className, value) {
    const node = doc.createElement(tag)
    node.className = 'kb-' + className
    if (value != null) node.textContent = value
    parent.append(node)
    return node
  }
  function button(parent, name, value) {
    const node = make(parent, 'button', name, value)
    node.type = 'button'
    return node
  }
  const sets = options.collections.filter(set => set?.actions?.length)
  if (!sets.length) return () => {}
  const frame = make(root, 'section', 'feature')
  const theme = (name, value) => frame.style.setProperty('--kb-' + name, value)
  frame.style.fontFamily = options.font + ', sans-serif'
  for (const prop of ['paper','ink','muted','rule','brandLight','brandShade']) theme(prop, options[prop])
  theme('weight', clamp(options.headingWeight, 100, 900))
  theme('scale', clamp(options.headingScale, .65, 1.35))
  theme('tracking', clamp(options.tracking, -.075, .1) + 'em')
  const shell = make(frame, 'div', 'shell')
  const header = make(shell, 'header', 'header')
  const bar = make(header, 'div', 'bar')
  const brand = make(bar, 'div', 'brand')
  const logo = make(brand, 'span', 'logo')
  logo.style.maskImage = 'url(' + JSON.stringify(options.logo) + ')'
  logo.setAttribute('aria-hidden', 'true')
  make(brand, 'span', 'brand-name', options.brand)
  const nav = make(bar, 'nav', 'collections')
  nav.setAttribute('aria-label', options.navigation)
  const picks = sets.map((set, i) => {
    const pick = button(nav, 'collection', set.label)
    listen(pick, 'click', () => changeSet(i))
    return pick
  })
  const toggle = button(bar, 'toggle')
  const icon = make(toggle, 'span', 'mode')
  icon.setAttribute('aria-hidden','true')
  const toggleLabel = make(toggle, 'span', 'mode-label')
  const content = make(shell, 'div', 'content')
  const stage = make(content, 'div', 'stage')
  const matrix = make(stage, 'div', 'matrix')
  const keyboard = make(stage, 'div', 'keyboard')
  const copy = make(content, 'div', 'copy')
  copy.setAttribute('aria-live', 'polite')
  copy.setAttribute('aria-atomic', 'true')
  const label = make(copy, 'div', 'eyebrow')
  const chord = make(label, 'kbd', 'chord')
  const caption = make(label, 'span', 'caption')
  const heading = make(copy, 'h2', 'heading')
  const detail = make(copy, 'p', 'description')

  let current = -1, active = 0, onKeys = false, artIndex = 0
  let actions, tiles, releaseArt, releaseKeys
  const transitions = new Map()
  function reveal(target, distance) {
    transitions.get(target)?.cancel()
    if (reduced.matches || !target.animate) return
    const effect = target.animate([
      {opacity:.48, transform:'translateY(' + distance + 'px)'},
      {opacity:1, transform:'translateY(0)'}
    ], {duration:255, easing:'cubic-bezier(.22,.75,.22,1)'})
    transitions.set(target, effect)
    effect.onfinish = () => { if (transitions.get(target) === effect) transitions.delete(target) }
  }
  listen(reduced, 'change', () => {
    if (reduced.matches) for (const effect of transitions.values()) effect.cancel()
  })

  function describe(animate) {
    const action = actions[active]
    const intro = active === 0 && !onKeys
    label.hidden = onKeys
    if (onKeys) {
      const board = keyboard.querySelector('.key-light')
      const lamp = 'color-mix(in srgb, ' + action.from + ' 76%, ' + options.keyboard.lamp + ')'
      board?.style.setProperty('--kl-lamp', lamp)
    }
    chord.hidden = intro
    chord.textContent = intro ? '' : action.shortcut.legend
    caption.textContent = intro ? options.eyebrow : action.label
    heading.textContent = action.title
    detail.textContent = action.description
    theme('light', intro ? options.brandLight : action.from)
    theme('shade', intro ? options.brandShade : action.to)
    if (animate) reveal(copy, 5)
  }

  function activate(i) {
    if (active === i) return
    active = i
    describe(true)
    options.onAction?.(actions[active], sets[current])
  }

  // The field repeats its symbols across rows. Choose the most visible
  // occurrence when a letter key or a keyboard command supplies the index.
  function showTile(i, focus = false) {
    if (artIndex === i) return
    if (i === 0) {
      const center = matrix.querySelector('.lm-main')
      center?.click()
      if (focus) center?.focus({preventScroll:true})
      return
    }
    const cells = [...matrix.querySelectorAll('.lm-small')]
    const matching = cells.filter((cell,k) => !cell.hidden && tiles[k % tiles.length] === actions[i])
    const score = cell => {
      const center = matrix.querySelector('.lm-main')
      const dx = Math.abs(cell.offsetLeft - center.offsetLeft)
      const dy = Math.abs(cell.offsetTop - center.offsetTop)
      const clear = Math.max(dx,dy) > (center.offsetWidth + cell.offsetWidth) / 2
      return Number(cell.style.getPropertyValue('--lm-alpha')) + (clear ? 1 : 0)
    }
    matching.sort((a,b) => score(b) - score(a))
    matching[0]?.click()
    if (focus) matching[0]?.focus({preventScroll:true})
  }

  function drawField() {
    releaseArt?.()
    artIndex = 0
    // Offset each repeat to avoid identical columns when the child repacks
    // into six columns for a portrait screen.
    const symbols = actions.slice(1)
    const step = Math.floor(symbols.length / 4)
    tiles = Array.from({length:3}, (_, n) => {
      const shift = step * n
      return symbols.slice(-shift).concat(symbols.slice(0, -shift))
    }).flat()
    releaseArt = mountMatrix(matrix, {
      ...options.matrix, background:options.paper, interactive:true,
      center:actions[0], items:tiles,
      onSelect(item, slot) {
        artIndex = slot < 0 ? 0 : actions.indexOf(item)
        activate(artIndex)
      }
    })
    matrix.querySelectorAll('.lm-small').forEach((cell, n) => {
      const action = tiles[n % tiles.length]
      const hint = make(cell, 'span', 'hint', action.shortcut.legend)
      hint.setAttribute('aria-hidden', 'true')
      cell.setAttribute('aria-keyshortcuts', action.shortcut.keys.join('+'))
    })
  }

  function drawKeys() {
    releaseKeys?.()
    releaseKeys = mountKeyboard(keyboard, {
      ...options.keyboard,
      background:options.paper, icon:options.logo, initial:active, interactive:true,
      shortcuts:actions.map(item => ({...item.shortcut, label:item.label})),
      onSelect(command, i) { activate(i) }
    })
    // The accessible command buttons remain the keyboard targets. Matching
    // caps give pointer users the same shortcut without a second tab stop.
    const caps = options.keyboard.rows.slice(0,9).flatMap(row => row.slice(0,36)).filter(cap => cap?.key !== 'Gap')
    keyboard.querySelectorAll('.kl-key').forEach((cap, n) => {
      const key = caps[n]?.key
      const i = actions.findIndex(item => item.shortcut.keys.length === 1 && item.shortcut.keys[0] === key)
      if (i < 0) {
        if (['Escape','Icon','ArrowLeft','ArrowRight'].includes(key)) cap.dataset.kbCommand = key
        return
      }
      cap.dataset.kbCommand = String(i)
      const action = actions[i]
      const stamp = make(cap, action.preserveColor ? 'img' : 'span', 'stamp')
      if (action.preserveColor) {
        stamp.src = action.src
        stamp.alt = ''
        stamp.draggable = false
      } else {
        stamp.style.maskImage = 'url(' + JSON.stringify(action.src) + ')'
        stamp.style.backgroundImage = 'linear-gradient(130deg,' + action.from + ',' + action.to + ')'
      }
    })
  }
  listen(keyboard, 'click', e => {
    const cap = e.target.closest('[data-kb-command]')
    if (!cap) return
    const code = cap.dataset.kbCommand
    if (code === 'Escape' || code === 'Icon') return switchView()
    const command = code === 'ArrowLeft' ? (active + actions.length - 1) % actions.length
      : code === 'ArrowRight' ? (active + 1) % actions.length : Number(code)
    const target = keyboard.querySelectorAll('.kl-command')[command]
    target?.click()
    target?.focus({preventScroll:true})
  })

  function setView(next, focus) {
    onKeys = next
    toggleLabel.textContent = next ? options.symbolsLabel : options.keyboardLabel
    frame.dataset.view = next ? 'keyboard' : 'matrix'
    keyboard.hidden = !next
    matrix.inert = next
    matrix.setAttribute('aria-hidden', String(next))
    if (next) drawKeys()
    else {
      releaseKeys?.()
      releaseKeys = undefined
      showTile(active)
    }
    describe(false)
    if (focus) {
      const currentButton = next ? keyboard.querySelector('.kl-selected') : matrix.querySelector('.lm-small[aria-pressed="true"]:not([hidden])') || matrix.querySelector('.lm-main')
      currentButton?.focus({preventScroll:true})
    }
  }

  function changeSet(i, notify = true) {
    if (i === current) return
    current = i
    actions = sets[current].actions.slice(0, 32)
    active = 0
    picks.forEach((pick, k) => pick.setAttribute('aria-pressed',String(i === k)))
    drawField()
    setView(onKeys, false)
    if (notify) {
      reveal(stage, 5)
      reveal(copy, 5)
      options.onCollection?.(sets[i], i)
    }
  }

  function switchView() {
    setView(!onKeys, true)
    reveal(stage, 5)
    options.onView?.(frame.dataset.view)
  }
  listen(toggle, 'click', switchView)
  listen(frame, 'keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return
    if (onKeys && e.key === 'Escape') {
      e.preventDefault()
      switchView()
      return
    }
    if (!/^[a-z0-9]$/i.test(e.key) || e.repeat) return
    const key = e.key.toUpperCase()
    const i = actions.findIndex(({shortcut:{keys}}) => keys.includes(key)
      && keys.length === 1 + Number(e.shiftKey) && (!e.shiftKey || keys.includes('Shift')))
    if (i < 0) return
    e.preventDefault()
    if (onKeys) keyboard.querySelectorAll('.kl-command')[i]?.click()
    else showTile(i, true)
  })
  changeSet(clamp(Math.trunc(options.start) || 0, 0, sets.length - 1), false)
  return () => {
    events.abort()
    for (const effect of transitions.values()) effect.cancel()
    transitions.clear()
    releaseArt?.()
    releaseKeys?.()
    frame.remove()
  }
}
