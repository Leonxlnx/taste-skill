const mounts = new WeakMap()

/** Bind a product form to stock rows. Prices use major currency units. */
export function mount(root, options = {}) {
  mounts.get(root)?.()
  const { variants = [], locale, currency = 'USD', onChange } = options
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 0 })
  const art = root.querySelector('[data-stock-art]')
  const layers = [...art.querySelectorAll('[data-layer]')]
  const sizes = [...root.querySelectorAll('input[name="size"]')]
  const price = root.querySelector('[data-stock-price]')
  const count = root.querySelector('[data-stock-count]')
  const buy = root.querySelector('[data-stock-add]')
  const empty = options.empty || 'Sold out'
  const remaining = options.remaining || (n => n + ' available')
  const descriptions = new Map(sizes.map(input => [input, input.getAttribute('aria-description')]))
  let live = true
  let resetTask

  function description(input, out) {
    const base = descriptions.get(input)
    if (out) input.setAttribute('aria-description', [base, empty].filter(Boolean).join('. '))
    else if (base === null) input.removeAttribute('aria-description')
    else input.setAttribute('aria-description', base)
  }
  function selection() {
    const material = root.querySelector('input[name="material"]:checked')?.value
    const size = sizes.find(input => input.checked)
    const row = value => variants.find(v => v.material === material && v.size === value)
    return { material, size, row, variant: row(size?.value) }
  }
  function update() {
    if (!live) return
    const { material, size, row, variant } = selection()
    const level = layers.findIndex(layer => layer.dataset.layer === material)
    // Each lower layer remains underneath the next, even when a wipe reverses.
    layers.forEach((layer, index) => {
      layer.toggleAttribute('data-covered', index > level)
      layer.setAttribute('aria-hidden', String(index !== level))
    })
    art.style.setProperty('--stock-scale', String(Number(size?.dataset.scale) || 1))
    sizes.forEach(input => {
      const out = !(row(input.value)?.stock > 0)
      input.toggleAttribute('data-empty', out)
      description(input, out)
    })
    const available = variant?.stock > 0
    buy.disabled = !available
    price.textContent = variant ? money.format(variant.price) : ''
    count.textContent = available ? remaining(variant.stock) : empty
    onChange?.(variant)
  }

  function guard(event) {
    if (!(selection().variant?.stock > 0)) {
      event.preventDefault()
      update()
    }
  }
  function reset() {
    clearTimeout(resetTask)
    resetTask = setTimeout(update, 0)
  }
  function cleanup() {
    if (!live) return
    live = false
    clearTimeout(resetTask)
    mounts.delete(root)
    for (const input of sizes) description(input, false)
    root.removeEventListener('change', update)
    root.removeEventListener('stockupdate', update)
    root.removeEventListener('reset', reset)
    root.removeEventListener('submit', guard)
    art.removeAttribute('data-ready')
  }
  root.addEventListener('change', update)
  root.addEventListener('stockupdate', update)
  root.addEventListener('reset', reset)
  root.addEventListener('submit', guard)
  mounts.set(root, cleanup)
  update()
  if (live) art.setAttribute('data-ready', '')
  return cleanup
}
