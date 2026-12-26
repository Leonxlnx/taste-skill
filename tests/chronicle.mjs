// Run with node test-chronicle.mjs. The artificial intervals below are test inputs only.
import assert from 'node:assert/strict'
import { compileTrace, createChronicle, statusAt } from '../skills/taste-skill/assets/continuity/chronicle.mjs'

const task = (id, start, end, dependency, status = 'ok') => ({ id, start, end, dependency, status })
const inputs = [
  task('last', 1100, 1103.25, ['retry', 'rank', 'retry']),
  task('retry', 800, 1100, 'rank', 'cancelled'),
  task('rank', 100, 800, undefined, 'failed'),
  task('mark', 800, 800)
]
const trace = compileTrace(inputs)
assert.equal(trace.origin, 100)
assert.equal(trace.duration, 1003.25)
assert.deepEqual(trace.events, [0, 700, 1000, 1003.25])
assert.deepEqual(trace.rows[0].dependency, ['retry', 'rank'])
assert.deepEqual(trace.rows[0].ancestors, ['retry', 'rank'])
assert.equal(trace.rows[0].name, 'last')
assert.deepEqual(trace.rows.map(r => statusAt(r, 700)), ['waiting', 'running', 'failed', 'ok'])
assert.equal(statusAt(trace.rows[1], 1000), 'cancelled')
assert.equal(statusAt(trace.rows[3], 699.99), 'waiting')
assert.throws(() => statusAt(trace.rows[0], NaN), TypeError)
for (const part of [trace, trace.events, trace.rows, ...trace.rows, trace.rows[0].dependency, trace.rows[0].ancestors])
  assert(Object.isFrozen(part))
inputs[0].dependency.push('mark')
assert.deepEqual(trace.rows[0].dependency, ['retry', 'rank'])
assert.throws(() => { trace.rows[0].start = 0 }, TypeError)
assert.equal(createChronicle(null, { items: inputs }), null)

for (const invalid of [[], new Array(2), [null], [task('a', 1, 0)], [task('a', 2, 2)],
  [task('', 0, 1)], [task('a', 0, 1), task('a', 1, 2)], [task('x', 0, 1, 'y')],
  [task('x', 0, 1, 'x')], [task('x', 0, 1, 'y'), task('y', 0, 1, 'x')],
  [task('a', 0, NaN)], [task('a', 0, Infinity)], [task('a', 0, 1, null, 'constructor')],
  Array.from({ length: 9 }, (_, i) => task(String(i), 0, 1))])
  assert.throws(() => compileTrace(invalid), /./)
for (const duration of [0.00001, 0.125, 1, 13.21, 999, 1000, 7999, 8000, 8001, 60000, 3600000, 86400000, 9.2e8]) {
  const t = compileTrace(Array.from({ length: 8 }, (_, i) => task(String(i), 0, duration)))
  assert.equal(t.duration, duration)
  assert(t.duration < t.limit && t.limit <= 1.25 * t.duration)
  assert.equal(t.ticks * t.step, t.limit)
  assert((t.limit - t.duration) / t.step >= .499999)
  if (Math.abs(duration - 8000) <= 1) assert.equal(t.limit, 9000)
  assert(t.ticks >= 6 && t.ticks <= 10)
  assert(t.rows.every((row, i, rows) => i === 0 || rows[i - 1].radius - row.radius > row.width))
}

// Only model browser interfaces used by the controller. A frame ID of zero is valid.
class Target {
  listeners = new Map()
  addEventListener(name, fn) { this.listeners.set(name, fn) }
  removeEventListener(name, fn) {
    assert.equal(this.listeners.get(name), fn)
    this.listeners.delete(name)
  }
}
const operations = []
const noop = () => {}
const context = new Proxy({
  getTransform: () => ({ a: 1, b: 0 }),
  createRadialGradient: () => ({ addColorStop: noop }),
  createLinearGradient: () => ({ addColorStop: noop }),
  createConicGradient: () => ({ addColorStop: noop }),
  clearRect: () => operations.push('paint')
}, { get: (o, k) => o[k] ?? noop })
const doc = new Target(), win = doc.defaultView = new Target()
const motion = new Target(), frames = new Map(), timers = new Map()
let clock = 0, serial = 0, view, resize, width = 500, children = 0, capture = null, disconnected = 0
Object.assign(win, {
  performance: { now: () => clock },
  matchMedia: () => motion,
  requestAnimationFrame(fn) { frames.set(serial, fn); return serial++ },
  cancelAnimationFrame(id) { frames.delete(id) },
  setTimeout(fn, delay) { timers.set(serial, { fn, delay }); return serial++ },
  clearTimeout(id) { timers.delete(id) },
  IntersectionObserver: class {
    constructor(fn) { view = shown => fn([{ isIntersecting: shown }]) }
    observe() {}
    disconnect() { disconnected++ }
  },
  ResizeObserver: class {
    constructor(fn) { resize = fn }
    observe() {}
    disconnect() { disconnected++ }
  }
})
doc.createElement = () => Object.assign(new Target(), {
  style: {}, attrs: {}, getContext: () => context, focus: noop,
  getBoundingClientRect: () => ({ top: 0, left: 0, height: width, width }),
  setAttribute(key, value) { this.attrs[key] = value },
  setPointerCapture(id) { capture = id },
  hasPointerCapture(id) { return capture === id },
  releasePointerCapture() { capture = null },
  remove() { children-- }
})
const host = { ownerDocument: doc, append() { children++ } }
function emit(node, type, fields) {
  let allowed = true
  node.listeners.get(type)?.({ type, ...fields, preventDefault() { allowed = false } })
  return allowed
}
const runFrame = dt => {
  clock += dt
  const queue = [...frames.values()]
  frames.clear()
  queue.forEach(fn => fn(clock))
}
const options = { items: inputs, colors: { ok: '#ffeebb', failed: '#341523', budget: '#e384b1' } }
assert.throws(() => createChronicle(host, { ...options, selected: 'unknown' }), RangeError)
assert.throws(() => createChronicle(host, { ...options, colors: { failed: 'red' } }), TypeError)
assert.throws(() => createChronicle(host, { ...options, onChange() { throw new Error('test') } }), /test/)
assert.equal(children, 0)
const changes = []
const dial = createChronicle(host, { ...options, onChange: s => changes.push(s) })
const { canvas } = dial
assert.equal(children, 1)
assert.equal(changes.length, 1)
assert.equal(operations.length, 0)
assert.equal(canvas.attrs.role, 'slider')
assert.equal(canvas.attrs['aria-valuemax'], '1003.25')
assert(Object.isFrozen(dial.state))
view(true)
assert.equal(operations.length, 1)
assert.equal(frames.size, 0)
dial.play()
assert.equal(frames.size, 1)
view(false)
assert.equal(frames.size, 0)
runFrame(1000)
view(true)
runFrame(100)
assert.equal(dial.state.time, 100)
dial.setRate(2)
runFrame(100)
assert.equal(dial.state.time, 300)
const draws = operations.length
runFrame(4)
assert.equal(operations.length, draws)
doc.hidden = true
emit(doc, 'visibilitychange')
assert.equal(frames.size, 0)
runFrame(777)
doc.hidden = false
emit(doc, 'visibilitychange')
runFrame(10)
assert.equal(dial.state.time, 320)
width = 0
resize()
assert.equal(frames.size, 0)
width = 500
resize()
motion.matches = true
emit(motion, 'change')
assert.equal(frames.size, 0)
assert.equal(timers.size, 1)
const [timer] = timers.values()
assert.equal(timer.delay, 200)
timers.clear()
clock += timer.delay
timer.fn()
assert.equal(dial.state.time, 720)
dial.pause()
assert.equal(timers.size, 0)
motion.matches = false
emit(motion, 'change')
const key = (key, shiftKey = false) => emit(canvas, 'keydown', { key, shiftKey })
assert.equal(key('ArrowLeft'), false)
assert.equal(dial.state.time, 700)
key('ArrowUp')
assert.equal(dial.state.time, 1000)
key('End')
assert.equal(dial.state.time, trace.duration)
key(' ')
runFrame(1500)
assert.equal(dial.state.playing, false)
assert.equal(dial.state.time, trace.duration)
assert.equal(frames.size, 0)
key('Home')
key('2')
assert.equal(dial.state.selected, 'retry')
assert.equal(dial.state.time, 1000)
assert.match(canvas.attrs['aria-valuetext'], /retry.*Cancelled/)
key('Escape')
assert.equal(dial.state.selected, null)
key('ArrowLeft', true)
assert(dial.state.budget < trace.duration)
key('ArrowRight', true)
assert.equal(dial.state.budget, trace.duration)
key('End', true)
assert.equal(dial.state.budget, trace.limit)
assert.equal(dial.state.time, 1000)
dial.seek(-1)
assert.equal(dial.state.time, 0)
dial.setBudget(-1)
assert.equal(dial.state.budget, 0)
dial.play()
const before = dial.state
for (const action of [() => dial.setItems([]), () => dial.setBudget(NaN), () => dial.setRate(0),
  () => dial.seek(Infinity), () => dial.step(0), () => dial.select('absent')]) {
  assert.throws(action)
  assert.deepEqual(dial.state, before)
}
const pointer = (type, ms, radius, pointerType = 'touch') => {
  const theta = 2 * Math.PI / 3 + 5 * Math.PI / 3 * ms / trace.limit
  emit(canvas, type, { pointerId: 7, isPrimary: true, button: 0, pointerType,
    clientX: 250 + radius / 2 * Math.cos(theta), clientY: 250 + radius / 2 * Math.sin(theta) })
}
const ring = trace.rows[2].radius
pointer('pointerdown', 500, ring)
pointer('pointercancel', 500, ring)
assert.deepEqual(dial.state, before)
pointer('pointerdown', 500, ring)
pointer('pointerup', 500, ring)
assert.equal(dial.state.playing, false)
assert.equal(dial.state.selected, 'rank')
assert(Math.abs(dial.state.time - 500) < 1e-8)
pointer('pointerdown', 300, 435, 'mouse')
assert.equal(dial.state.budget, 300)
assert.equal(capture, 7)
dial.setItems([task('revised', -1700, -20)])
assert.equal(capture, null)
assert.equal(dial.state.time, 0)
assert.equal(dial.state.budget, 1680)
assert.equal(dial.state.rate, 2)
assert.equal(dial.state.selected, null)
assert.equal(canvas.attrs['aria-valuemax'], '1680')
dial.play()
const count = changes.length
dial.destroy()
dial.destroy()
key('End')
dial.seek(100)
runFrame(1000)
assert.equal(frames.size + timers.size, 0)
assert.equal(changes.length, count)
assert.equal(children, 0)
assert.equal(disconnected, 4)
assert.equal(dial.state.playing, false)
