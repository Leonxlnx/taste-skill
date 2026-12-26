const DAY = 86400000

export function mount(root, options = {}) {
  const { first, rates, minimum = 1, value = [], currency = 'EUR', onChange } = options
  const base = Date.parse(first), last = rates.length
  const date = i => new Date(base + DAY * i)
  const iso = i => i == null ? null : date(i).toISOString().slice(0, 10)
  const index = s => (Date.parse(s) - base) / DAY
  const short = i => date(i).toLocaleDateString('en-GB', { day:'numeric', month:'short', timeZone:'UTC' })
  const price = new Intl.NumberFormat('en-IE', { style:'currency', currency, maximumFractionDigits:0 })
  const min = i => Array.isArray(minimum) ? minimum[i] : minimum
  const limit = [], sum = [0]
  limit[last] = last
  for (let i = last - 1; i >= 0; i--) limit[i] = rates[i] == null ? i : limit[i+1]
  for (const n of rates) sum.push(sum.at(-1) + (n ?? 0))
  const valid = (i,j) => i >= 0 && i < last && i + min(i) <= j && j <= limit[i]
  let a = index(value[0]), b = index(value[1])
  if (!valid(a,b)) a = b = null
  let cursor = a ?? 0, rows = [], cells = new Map(), disposed = false
  const pending = () => a != null && b == null
  const doc = root.ownerDocument
  function add(parent, tag, cls, text) {
    const node = doc.createElement(tag)
    if (cls) node.className = 'wbr-' + cls
    if (text != null) node.textContent = text
    if (tag === 'button') node.type = 'button'
    parent.append(node)
    return node
  }
  const box = add(root,'section')
  box.dataset.wbReserve = ''
  box.setAttribute('aria-label','Stay dates')
  const head = add(box,'div','head')
  const title = add(head,'h2')
  title.setAttribute('aria-live','polite')
  const prev = add(head,'button','prev'), next = add(head,'button','next')
  prev.setAttribute('aria-label','Previous month')
  next.setAttribute('aria-label','Next month')
  const days = add(box,'div','week')
  days.setAttribute('aria-hidden','true')
  for (const d of ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']) add(days,'span','',d)
  const grid = add(box,'div','grid')
  const foot = add(box,'div','foot'), status = add(foot,'output'), clear = add(foot,'button','clear','Clear dates')
  const start = (offset = 0) => {
    const d = date(cursor)
    return (Date.UTC(d.getUTCFullYear(), d.getUTCMonth()+offset, 1) - base) / DAY
  }
  function show(hover) {
    if (disposed) return
    const to = b ?? (pending() && valid(a,hover) ? hover : null)
    for (const [i,cell] of cells) {
      const out = i === to
      cell.classList.toggle('wbr-edge', i === a || out)
      cell.setAttribute('aria-pressed', a != null && (i === a || (to != null && i >= a && i <= to)))
      const eligible = pending() && i >= a ? valid(a,i) : valid(i,i+min(i))
      cell.setAttribute('aria-disabled', !eligible)
      const action = out ? 'checkout' : pending() && eligible && i > a ? 'checkout available' : cell.dataset.rate
      cell.setAttribute('aria-label', cell.dataset.label + ', ' + action)
      cell.lastChild.textContent = out ? 'Out' : cell.dataset.rate
      cell.tabIndex = i === cursor ? 0 : -1
    }
    for (const [stripe,day] of rows) {
      const offset = a == null ? 0 : Math.max(0,Math.min(7,a-day+.5))
      const length = to == null ? 0 : Math.min(7,to-day+.5)-offset
      stripe.style.left = offset*100/7 + '%'
      stripe.style.transform = 'scaleX(' + Math.max(0,length/(7-offset || 1)) + ')'
    }
    let note = 'Choose your check-in date'
    if (a != null) note = min(a) + '-night minimum for ' + short(a) + ' arrivals'
    if (pending()) note = 'Earliest check-out is ' + short(a+min(a))
    if (hover != null && (to == null || b != null && hover !== b)) {
      if (pending() && hover > limit[a]) note = 'Check out by ' + short(limit[a]) + ' or clear dates'
      else if (!pending() || hover < a) {
        if (hover === last) note = 'Check-out only'
        else if (rates[hover] == null) note = 'Closed on ' + short(hover)
        else if (!valid(hover,hover+min(hover))) note = 'Fewer than ' + min(hover) + ' nights available'
      }
    }
    if (status.textContent !== note) status.textContent = note
    clear.disabled = a == null
    onChange?.({checkIn:iso(a), checkOut:iso(to), preview:to != null && b == null,
      nights:to == null ? 0 : to-a, total:to == null ? null : sum[to]-sum[a]})
  }
  function render() {
    const m = start(), n = start(1), from = Math.max(0,m), until = Math.min(last+1,n)
    prev.disabled = m <= 0
    next.disabled = n > last
    title.textContent = date(m).toLocaleDateString('en-GB',{month:'long', timeZone:'UTC'})
    add(title,'span','',date(m).getUTCFullYear())
    grid.replaceChildren()
    rows = []
    cells.clear()
    for (let d = from - (date(from).getUTCDay()+6)%7; d < until; d+=7) {
      const row = add(grid,'div','row')
      rows.push([add(row,'i','band'),d])
      for (let i = Math.max(d,from); i < Math.min(d+7,until); i++) {
        const cell = add(row,'button','date',date(i).getUTCDate())
        cell.style.gridColumn = i-d+1
        cell.dataset.day = iso(i)
        const rate = rates[i] == null ? (i === last ? 'Out' : 'Closed') : price.format(rates[i])
        cell.dataset.rate = rate
        cell.dataset.label = date(i).toLocaleDateString('en-GB',{dateStyle:'full', timeZone:'UTC'})
        add(cell,'small','',rate)
        cells.set(i,cell)
        cell.onpointerenter = e => { if (e.pointerType === 'mouse') show(i) }
        cell.onfocus = () => { cursor = i; show(i) }
        cell.onclick = () => {
          if (cell.getAttribute('aria-disabled') === 'true') return show(i)
          cursor = i
          if (pending() && i > a) b = i
          else { a = i; b = null }
          show()
        }
      }
    }
    box.classList.toggle('wbr-six', rows.length === 6)
    show()
  }
  function move(i,focus) {
    cursor = Math.max(0,Math.min(last,i))
    if (!cells.has(cursor)) render()
    if (focus) cells.get(cursor).focus()
  }
  grid.onkeydown = e => {
    const day = cursor-start()
    const step = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7,
      PageUp:Math.min(start(-1)+day,start()-1)-cursor,
      PageDown:Math.min(start(1)+day,start(2)-1)-cursor}[e.key]
    if (step == null || e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    move(cursor+step,true)
  }
  grid.onpointerleave = () => show()
  grid.onfocusout = e => { if (!grid.contains(e.relatedTarget)) show() }
  prev.onclick = () => move(start()-1)
  next.onclick = () => move(start(1))
  clear.onclick = () => {
    const day = a
    a = b = null
    move(day,true)
    show()
  }
  render()
  return () => {
    disposed = true
    box.remove()
  }
}
