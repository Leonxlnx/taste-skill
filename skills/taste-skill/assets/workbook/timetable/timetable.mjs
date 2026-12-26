function minutes(value) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new RangeError(value)
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3))
}
const pad = n => String(n).padStart(2, '0')
const time = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60)
const duration = m => (m >= 60 ? Math.floor(m / 60) + ' Std. ' : '') + (m % 60 ? m % 60 + ' Min.' : '')

function services(rows) {
  return rows.map(([a, b]) => {
    const start = minutes(a), end = minutes(b)
    if (start >= end) throw new RangeError('Ungültige Fahrzeit')
    return {start, end}
  }).sort((a, b) => a.start - b.start)
}

export function mount(root, options = {}) {
  const {stops, inbound, outbound, minimum = 5, initial = 0, note = ''} = options
  const trains = services(outbound)
  const trips = services(inbound).map(ship => {
    const train = trains.find(t => t.start >= ship.end + minimum)
    return train && {ship, train}
  }).filter(Boolean)
  const count = trips.length
  if (count < 2 || count > 8 || minimum < 0 || !Number.isInteger(minimum)) {
    throw new RangeError('2 bis 8 Verbindungen und eine Mindestumstiegszeit in Minuten angeben')
  }
  function el(parent, tag, name, text) {
    const node = root.ownerDocument.createElement(tag)
    node.className = name
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const board = el(root, 'section', '')
  board.dataset.wbTimetable = ''
  board.lang = 'de'
  const head = el(board, 'header', 'tt-head')
  el(head, 'h1', '', stops[0] + ' → ' + stops[2])
  const total = el(head, 'p', 'tt-total')
  const plot = el(board, 'div', 'tt-plot')
  function part(name, art) {
    const block = el(plot, 'div', 'tt-' + name)
    const info = el(block, 'div', 'tt-info')
    if (name === 'stop') el(info, 'span', '', stops[1])
    const stamp = el(info, 'strong', '')
    const title = el(info, 'span', '')
    const dot = el(block, 'i', '')
    dot.setAttribute('aria-hidden', 'true')
    if (art) {
      const icon = el(block, 'div', 'tt-art')
      icon.setAttribute('aria-hidden', 'true')
      icon.append(art.cloneNode(true))
    }
    return (when, label) => {
      stamp.textContent = when
      title.textContent = label
    }
  }
  const depart = part('ship', options.ship)
  const change = part('stop')
  const arrive = part('train', options.train)
  const controls = el(board, 'div', 'tt-controls')
  const group = el(controls, 'div', 'tt-row')
  const label = 'Abfahrt in ' + stops[0]
  el(group, 'h2', '', label)
  function step(symbol, description, amount) {
    const button = el(group, 'button', '', symbol)
    button.type = 'button'
    button.setAttribute('aria-label', description)
    button.onclick = () => {
      slider.valueAsNumber += amount
      update()
    }
    return button
  }
  const prev = step('←', 'Frühere Abfahrt', -1)
  const next = step('→', 'Spätere Abfahrt', 1)
  const track = el(controls, 'div', 'tt-track')
  track.style.setProperty('--n', count)
  const times = trips.map(({ship}) => {
    const tick = el(track, 'span', '', time(ship.start))
    tick.setAttribute('aria-hidden', 'true')
    return tick
  })
  const slider = el(track, 'input', '')
  slider.type = 'range'
  slider.min = '0'
  slider.max = count - 1
  slider.value = initial
  slider.setAttribute('aria-label', label)
  const foot = el(controls, 'div', 'tt-foot')
  const result = el(foot, 'p', '')
  result.setAttribute('role', 'status')
  el(foot, 'p', '', [note, minimum + ' Min. Mindestumstieg'].filter(Boolean).join(' · '))
  function update() {
    const i = slider.valueAsNumber
    const {ship, train} = trips[i]
    const a = ship.end - ship.start, b = train.start - ship.end, c = train.end - train.start
    const sum = a + b + c
    plot.style.gridTemplateColumns = a + 'fr ' + b + 'fr ' + c + 'fr'
    plot.style.setProperty('--run', 90 * c / sum)
    depart(time(ship.start), 'Schiff · ' + duration(a))
    change(time(ship.end) + ' – ' + time(train.start), b + ' Min. Umstieg')
    arrive(time(train.end), 'Zahnradbahn · ' + duration(c))
    total.textContent = duration(sum)
    total.setAttribute('aria-label', 'Reisezeit ' + duration(sum))
    slider.setAttribute('aria-valuetext', time(ship.start) + ' Uhr, ' + b + ' Minuten Umstieg, Ankunft ' + time(train.end) + ' Uhr')
    times.forEach((tick, j) => tick.classList.toggle('tt-active', j === i))
    track.style.setProperty('--index', i)
    prev.disabled = i === 0
    next.disabled = i === count - 1
    const other = trips[i + 1] || trips[i - 1]
    result.textContent = 'Mit dem Schiff um ' + time(other.ship.start) + ' ' +
      (other.train === train ? 'erreichst du denselben Zug.' : 'kommst du um ' + time(other.train.end) + ' an.')
  }
  slider.oninput = update
  update()
  return () => {
    slider.oninput = prev.onclick = next.onclick = null
    board.remove()
  }
}
