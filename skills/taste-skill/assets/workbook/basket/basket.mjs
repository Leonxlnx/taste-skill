// Local selection only. Saving a list does not order items or reserve stock.
const natural = x => Number.isSafeInteger(x) && x >= 0
const validKey = s => typeof s === 'string' && s.length > 0 && s.length <= 160 &&
  s === s.trim() && !/[\u0000-\u001f]/u.test(s)
const maxRecords = 2000
const maxPayload = 1024 * 1024
const defaultStore = () => window.localStorage

export function createBasket(items, { key, storage = defaultStore } = {}) {
  if (!Array.isArray(items) || !items.length || items.length > maxRecords ||
      (key !== undefined && !validKey(key)) || typeof storage !== 'function')
    throw TypeError('Provide items, an optional namespaced list key and a storage factory.')
  const catalog = new Map()
  for (const item of items) {
    const { id, label, variant = '', price, stock } = item ?? {}
    if (!validKey(id) || catalog.has(id) || !validKey(label) || (variant !== '' && !validKey(variant)) ||
        !natural(price) || !natural(stock) || !natural(stock * price))
      throw TypeError('Each variant needs its own ID, label, integer unit price and stock limit.')
    catalog.set(id, { id, label, variant, price, stock })
  }

  let rows = new Map(), previous, baseline, issue = null
  const pack = map => JSON.stringify([1, [...map]])
  const value = () => rows.size ? pack(rows) : null
  function evaluate(map) {
    const lines = []
    let subtotal = 0, quantity = 0
    for (const [id, count] of map) {
      const item = catalog.get(id)
      if (!item || !natural(count) || count === 0 || count > item.stock)
        throw RangeError('Check the current variant and available quantity.')
      const amount = item.price * count
      subtotal += amount
      quantity += count
      if (!natural(subtotal) || !natural(quantity)) throw RangeError('Total outside the safe integer range.')
      lines.push({ ...item, quantity: count, amount })
    }
    if (pack(map).length > maxPayload) throw RangeError('Selection too large.')
    return { lines, subtotal, quantity }
  }
  function parse(raw) {
    if (raw === null) return new Map()
    if (typeof raw !== 'string' || raw.length > maxPayload) throw RangeError()
    const saved = JSON.parse(raw)
    if (!Array.isArray(saved) || saved.length !== 2 || saved[0] !== 1 ||
        !Array.isArray(saved[1]) || saved[1].length > catalog.size) throw RangeError()
    const map = new Map()
    for (const pair of saved[1]) {
      if (!Array.isArray(pair) || pair.length !== 2 || map.has(pair[0])) throw RangeError()
      map.set(pair[0],pair[1])
    }
    evaluate(map)
    return map
  }
  function read() {
    return { ...evaluate(rows), canUndo: !!previous, persistent: !!key, issue,
      saved: !!key && issue === null && value() === baseline && baseline !== undefined }
  }
  function apply(next) {
    evaluate(next)
    if (pack(rows) !== pack(next)) {
      previous = rows
      rows = next
    }
    return read()
  }
  function set(id, quantity) {
    if (!catalog.has(id) || !natural(quantity)) throw RangeError('Unknown item or invalid count.')
    const next = new Map(rows)
    if (!quantity) next.delete(id)
    else next.set(id,quantity)
    return apply(next)
  }
  function add(lines) {
    if (!Array.isArray(lines) || !lines.length || lines.length > maxRecords)
      throw RangeError('Provide one or more exact variants.')
    const next = new Map(rows)
    for (const line of lines) {
      const { id, quantity = 1 } = line ?? {}
      if (!catalog.has(id) || !natural(quantity) || !quantity) throw RangeError('Check the selected items.')
      next.set(id,(next.get(id) ?? 0) + quantity)
    }
    return apply(next)
  }
  function undo() {
    if (previous) { rows = previous; previous = undefined }
    return read()
  }
  function load() {
    if (!key) return read()
    let raw
    try { raw = storage().getItem(key) }
    catch { issue = 'unavailable'; return read() }
    let next
    try { next = parse(raw) }
    catch { issue = 'invalid'; return read() }
    rows = next
    previous = undefined
    baseline = raw
    issue = null
    return read()
  }
  function sync(write) {
    if (!key) return read()
    try {
      const store = storage()
      const current = store.getItem(key)
      const wanted = value()
      if (current !== wanted && current !== (baseline ?? null)) {
        // Do not replace someone else's edit, an unreadable value, or a list
        // we couldn't load on entry. Only load() can adopt another choice.
        issue = 'changed'
        try { parse(current) } catch { issue = 'invalid' }
        return read()
      }
      if (write && current !== wanted) {
        if (wanted === null) store.removeItem(key)
        else store.setItem(key,wanted)
        if (store.getItem(key) !== wanted) {
          issue = 'unconfirmed'
          return read()
        }
      }
      baseline = write ? wanted : current
      issue = null
    } catch { issue = 'unavailable' }
    return read()
  }
  if (key) load()
  return { read, add, set, undo, load, save: () => sync(true), check: () => sync(false) }
}


const mounted = new WeakMap()

/** Optional view. Owns an empty container. Catalog photos stay with the caller. */
export function mount(root, options) {
  const { basket, currency, locale, image, onChange } = options
  const txt = {
    heading: 'Your selection', empty: 'No pieces selected', less: 'Decrease', more: 'Increase',
    remove: 'Remove', subtotal: 'Subtotal', undo: 'Undo', keep: 'Save on this device',
    saving: 'Try again', saved: 'Saved on this device', removed: 'Saved list removed',
    changed: 'The saved list changed elsewhere. Your selection is still here.',
    invalid: 'The saved list needs review. This selection is still here.',
    failed: 'Could not save. Your changes are still in this tab.',
    temporary: 'Storage is unavailable. Changes stay in this tab.',
    ...options.labels
  }
  const format = new Intl.NumberFormat(locale, { style:'currency', currency })
  const perUnit = 10 ** format.resolvedOptions().maximumFractionDigits
  const money = n => format.format(n / perUnit)
  const el = (tag, cls, text) => {
    const node = root.ownerDocument.createElement(tag)
    node.className = 'wb-basket-' + cls
    if (text !== undefined) node.textContent = text
    return node
  }
  function button(action,label,visible=label) {
    const b = el('button',action,visible)
    b.type = 'button'
    b.setAttribute('aria-label',label)
    b.dataset.basket = action
    return b
  }
  mounted.get(root)?.()
  const wrap = el('div','body')
  const heading = el('h2','heading',txt.heading)
  heading.tabIndex = -1
  const list = el('ul','lines')
  const empty = el('p','empty',txt.empty)
  const summary = el('div','total')
  const total = el('strong','sum')
  const msg = el('p','message')
  msg.role = 'status'
  const controls = el('div','actions')
  const undo = button('undo',txt.undo)
  const save = button('save',txt.keep)
  summary.append(el('span','label',txt.subtotal),total)
  controls.append(undo,save)
  wrap.append(heading,list,empty,summary,controls,msg)
  root.replaceChildren(wrap)
  const rows = new WeakMap()
  let live = true
  function refresh(emit=false, attempted=false) {
    if (!live) return
    const state = basket.read()
    const active = root.ownerDocument.activeElement
    const focus = wrap.contains(active) && active.dataset.basket
    const match = rows.get(active)
    const previousIndex = Array.from(list.children).indexOf(active?.closest('li'))
    list.replaceChildren()
    for (const line of state.lines) {
      const row = el('li','row')
      const picture = image?.({ ...line })
      if (picture) { picture.classList.add('wb-basket-art'); row.append(picture) }
      const copy = el('div','copy')
      const title = [line.label,line.variant].filter(Boolean).join(', ')
      copy.append(el('strong','title',line.label))
      if (line.variant) copy.append(el('span','variant',line.variant))
      const q = el('div','quantities')
      const remove = button('remove',txt.remove+' '+title,txt.remove)
      const less = button('less',txt.less+' '+title,'−')
      const more = button('more',txt.more+' '+title,'+')
      less.disabled = line.quantity === 1
      more.disabled = line.quantity >= line.stock
      for (const b of [remove,less,more]) rows.set(b,line.id)
      q.append(less,el('span','count',String(line.quantity)),more,remove)
      copy.append(q)
      row.append(copy,el('span','amount',money(line.amount)))
      list.append(row)
    }
    const { issue } = state
    empty.hidden = !!state.quantity
    list.hidden = !state.quantity
    summary.hidden = !state.quantity
    total.textContent = money(state.subtotal)
    undo.hidden = !state.canUndo
    save.hidden = !state.persistent || (!state.quantity && state.saved)
    save.disabled = state.saved
    const retry = issue === 'unavailable' || issue === 'unconfirmed'
    const text = retry && attempted ? txt.saving : txt.keep
    save.textContent = text
    save.setAttribute('aria-label',text)
    msg.textContent = issue === 'invalid' ? txt.invalid : issue === 'changed' ? txt.changed :
      retry ? (attempted ? txt.failed : txt.temporary) : state.saved && state.quantity ? txt.saved : state.saved && attempted ? txt.removed : ''
    if (focus && (!active.isConnected || active.hidden || active.disabled)) {
      const enabled = target => target && !target.hidden && !target.disabled
      const same = Array.from(list.querySelectorAll('button')).find(b => rows.get(b) === match && b.dataset.basket === focus)
      const near = list.children[Math.min(previousIndex,list.children.length-1)]
      const preferred = near?.querySelector('button:not(:disabled)')
      const target = [same,preferred,undo,save,heading].find(enabled)
      target.focus({preventScroll:true})
    }
    if (emit) onChange?.(state)
  }
  function click(event) {
    const btn = event.target?.closest?.('button[data-basket]')
    if (!btn || btn.disabled || !wrap.contains(btn)) return
    const action = btn.dataset.basket
    if (btn === undo) basket.undo()
    else if (btn === save) basket.save()
    else {
      const line = basket.read().lines.find(x=>x.id===rows.get(btn))
      if (!line) return refresh()
      const next = action === 'remove' ? 0 : line.quantity + (action === 'more' ? 1 : -1)
      if (next < 0 || next > line.stock) return refresh()
      basket.set(line.id,next)
    }
    refresh(true,btn === save)
  }
  function destroy() {
    if (!live) return
    live = false
    wrap.removeEventListener('click',click)
    wrap.remove()
    mounted.delete(root)
  }
  wrap.addEventListener('click',click)
  mounted.set(root,destroy)
  refresh()
  return { refresh: () => refresh(), destroy }
}
