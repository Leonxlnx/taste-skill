import { mount as mountTraces } from '../branch-traces/index.mjs'
import { mount as mountForecast } from '../historical-series-splitting-into-forecasts/index.mjs'

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
const count = x => Math.max(0, Number.isFinite(x) ? Math.round(x) : 0)
const fill = (template, fields) => template.replace(/\{(\w+)\}/g, (_, key) => fields[key] ?? '')
const mix = (base, tint, share) => '#' + [1, 3, 5].map(i => {
  const a = parseInt(base.slice(i, i + 2), 16)
  const b = parseInt(tint.slice(i, i + 2), 16)
  return Math.round(a + (b - a) * clamp(share, 0, 1)).toString(16).padStart(2, '0')
}).join('')

function summarize(lane, windowSize) {
  const history = [0]
  for (const n of lane.counts) history.push(history.at(-1) + n)
  const days = lane.counts.length
  const sampled = clamp(count(windowSize), 1, Math.max(1, days))
  const approved = history.at(-1)
  const recent = days ? (approved - history[days - sampled]) / sampled : 0
  return { lane, history, days, approved, recent, sampled }
}

function project(record, scenario, target, due) {
  const { approved, days, recent, history } = record
  const pace = count(recent * scenario.factor)
  const goal = Math.max(approved, target)
  const remaining = goal - approved
  const finish = remaining ? (pace ? days + Math.ceil(remaining / pace) : null)
    : history.findIndex(n => n >= target)
  const future = Array.from({ length: due - days }, (_, i) =>
    Math.min(goal, approved + pace * (i + 1)))
  const projected = future.at(-1)
  return { scenario, pace, finish, projected, shortfall: goal - projected, future }
}

export function mount(root, options) {
  const doc = root.ownerDocument, win = doc.defaultView
  const life = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: life.signal })
  const make = (parent, tag, name, text) => {
    const node = doc.createElement(tag)
    node.className = name
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const format = new Intl.NumberFormat(options.locale, { maximumFractionDigits: 0 })
  const percent = new Intl.NumberFormat(options.locale, { style: 'percent', maximumFractionDigits: 0 })
  const { tracks, forecast } = options
  const target = count(options.target)
  const due = count(tracks.deadline)
  const lanes = tracks.lanes.map(lane => ({ ...lane, counts: lane.counts.map(count) }))
  if (!lanes.length) return () => life.abort()
  const records = lanes.map(lane => summarize(lane, forecast.window))
  const horizon = Math.max(due, 1, ...records.map(r => r.days),
    ...lanes.flatMap(l => l.markers)) + count(tracks.tail)
  const scenarios = forecast.scenarios.slice(0, 3)
  // The forecast chart needs at least two recorded samples and two future samples.
  const available = target > 0 && !!scenarios.length && records.every(({ days }) =>
    days > 0 && days < 2000 && due - days >= 2 && due - days <= 2000)
  let view = available && options.view === 'forecast' ? 'forecast' : 'progress'
  let selected = clamp(count(tracks.selected), 0, records.length - 1)
  let active = selected
  let chosen = clamp(count(forecast.active) - 1, 0, scenarios.length - 1)

  const host = make(root, 'section', 'xt-l12')
  host.setAttribute('aria-label', options.label)
  const styles = {
    paper: tracks.background, ink: tracks.text, muted: tracks.muted,
    divider: options.divider, font: tracks.font, mono: tracks.captionFont
  }
  for (const [key, val] of Object.entries(styles)) host.style.setProperty('--l12-' + key, val)
  const grid = make(host, 'div', 'l12-grid')
  const panel = name => {
    const block = make(grid, 'section', 'l12-panel l12-' + name)
    const head = make(block, 'div', 'l12-head')
    const art = make(block, 'div', 'l12-art')
    const caption = make(block, 'div', 'l12-caption')
    const title = make(caption, 'h2', 'l12-title')
    const body = make(caption, 'p', 'l12-body')
    return { block, head, art, caption, title, body }
  }
  const left = panel('routes'), right = panel('chart')
  make(left.head, 'span', 'l12-project', options.project)
  left.title.textContent = options.heading
  left.body.textContent = options.description
  right.caption.setAttribute('aria-live', 'polite')
  right.caption.setAttribute('aria-atomic', 'true')
  const map = make(left.art, 'div', 'l12-map')
  const plot = make(right.art, 'div', 'l12-plot')
  const modes = new Map()
  if (available) {
    right.head.setAttribute('role', 'group')
    right.head.setAttribute('aria-label', options.viewLabel)
    for (const [id, label] of [['progress', options.progressLabel], ['forecast', options.forecastLabel]]) {
      const button = make(right.head, 'button', 'l12-mode', label)
      button.type = 'button'
      modes.set(id, button)
      listen(button, 'click', () => {
        if (view === id) return
        view = id
        showChart()
        options.onView?.(view)
      })
      listen(button, 'keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey) return
        const destination = {
          ArrowLeft: 'progress', ArrowRight: 'forecast', Home: 'progress', End: 'forecast'
        }[event.key]
        if (!modes.has(destination)) return
        event.preventDefault()
        modes.get(destination).focus()
        modes.get(destination).click()
      })
    }
  } else {
    make(right.head, 'span', 'l12-project', options.progressLabel)
  }

  const shared = { ...tracks, lanes, interactive: true }
  const removeMap = mountTraces(map, {
    ...shared, showBranches: true, showPlot: false, selected,
    onSelect(lane, index) {
      selected = index
      follow(index)
      options.onSelect?.(lane, index)
    }
  })
  const buttons = [...map.querySelectorAll('.bt-lane')]
  const mirror = new win.MutationObserver(() => {
    const index = buttons.findIndex(button => button.classList.contains('bt-hot'))
    follow(index < 0 ? selected : index)
  })
  buttons.forEach((button, index) => {
    mirror.observe(button, { attributes: true, attributeFilter: ['class'] })
    if (!options.showShare || !target) return
    const record = records[index]
    const fraction = Math.min(1, record.approved / target)
    const value = fraction < 1 ? Math.min(99, Math.round(fraction * 100)) / 100 : 1
    const share = percent.format(value)
    make(button, 'span', 'l12-share', share).setAttribute('aria-hidden', 'true')
    button.setAttribute('aria-label', record.lane.title + ', ' + share)
  })

  let removeChart, watcher
  function follow(index) {
    if (index === active) return
    active = index
    showChart()
  }

  function showChart() {
    const keepFocus = plot.contains(doc.activeElement) && doc.activeElement.matches(':focus-visible')
    watcher?.disconnect()
    removeChart?.()
    map.style.removeProperty('--l12-needle')
    delete map.dataset.inspect
    for (const [key, button] of modes) button.setAttribute('aria-pressed', String(view === key))
    plot.dataset.view = view
    const record = records[active]
    const { lane, history, days, approved } = record
    const remaining = Math.max(0, target - approved)
    const fields = {
      track: lane.title, approved: format.format(approved), target: format.format(target),
      due: format.format(due), days: format.format(days), remaining: format.format(remaining),
      finish: remaining ? '' : format.format(history.findIndex(value => value >= target))
    }
    host.style.setProperty('--l12-active', lane.color)
    if (view === 'progress') {
      right.title.textContent = fill(options.progressTitle, fields)
      right.body.textContent = fill(remaining ? options.progressBody : options.completeBody, fields)
      removeChart = mountTraces(plot, {
        ...shared, selected: active, showBranches: false, showPlot: true,
        onInspect(current, day, amount, total) {
          // The same domain runs from 6 to 88 percent of each milestone rail.
          map.style.setProperty('--l12-needle', (6 + 82 * day / horizon) + '%')
          map.dataset.inspect = ''
          options.onInspect?.(current, day, amount, total)
        }
      })
      const note = plot.querySelector('.bt-readout')
      watcher = new win.MutationObserver(() => {
        if (note.hidden) delete map.dataset.inspect
      })
      watcher.observe(note, { attributes: true, attributeFilter: ['hidden'] })
    } else {
      const plans = scenarios.map(scenario => {
        const name = fill(scenario.name, { ...fields, window: format.format(record.sampled) })
        return project(record, { ...scenario, name }, target, due)
      })
      const update = () => {
        const { scenario, pace, finish, projected, shortfall } = plans[chosen]
        const data = {
          ...fields, scenario: scenario.name, pace: format.format(pace),
          finish: finish == null ? '' : format.format(finish),
          projected: format.format(projected), shortfall: format.format(shortfall)
        }
        const body = !remaining ? options.completeBody : shortfall ? options.shortBody : options.readyBody
        right.title.textContent = fill(options.forecastTitle, data)
        right.body.textContent = fill(body, data)
      }
      update()
      removeChart = mountForecast(plot, {
        font: tracks.font, captionFont: tracks.captionFont, paper: tracks.background,
        ink: tracks.text, unit: tracks.unit, start: 0, step: 1, threshold: 0,
        colors: [lane.color, lane.color, lane.color, mix(tracks.background, lane.color, forecast.shade)],
        active: chosen + 1, note: fill(forecast.note, fields), timeUnit: forecast.timeUnit,
        compare: forecast.compare, thickness: forecast.thickness, showGrid: forecast.showGrid,
        opacity: forecast.opacity, history: history.join(','),
        scenarios: plans.map(({ scenario, future }) => ({ name: scenario.name, series: future.join(',') }))
      })
      const control = plot.querySelector('[role="slider"]')
      control.setAttribute('aria-label', [options.forecastLabel, lane.title, fill(forecast.note, fields)].join(', '))
      watcher = new win.MutationObserver(() => {
        chosen = Number(control.getAttribute('aria-valuenow')) - 1
        update()
        const { scenario, pace, projected } = plans[chosen]
        options.onScenario?.(lane, scenario, pace, projected)
      })
      watcher.observe(control, { attributes: true, attributeFilter: ['aria-valuenow'] })
    }
    if (keepFocus) plot.querySelector('[role="slider"]')?.focus({ preventScroll: true })
  }
  showChart()
  return () => {
    life.abort()
    mirror.disconnect()
    watcher?.disconnect()
    removeChart?.()
    removeMap()
    host.remove()
  }
}
