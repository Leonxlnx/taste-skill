import assert from 'node:assert/strict'
import { createReflow, ease, flowingText, mix, turnLines } from '../skills/taste-skill/assets/continuity/reflow.mjs'

assert.deepEqual(mix({ rect: [0, 3] }, { rect: [6, 5] }, .5), { rect: [3, 4] })
assert.throws(() => mix([2], [], .5), TypeError)
assert.equal(ease(1, 1, 1), 1)
const a = { size: 12, positions: [[0, 20]] }
const b = { size: 18, positions: [[20, 0]] }
assert.deepEqual(turnLines(a, b, 0), a)
assert.deepEqual(turnLines(a, b, 1), b)

// A deterministic clock, one mock text node and a fixed advance per word.
let now = 0, tick, resize, value, width = 300, advance = 100
const media = new EventTarget()
const fonts = Object.assign(new EventTarget(), { ready: Promise.resolve(), status: 'loading' })
const win = Object.assign(new EventTarget(), {
  matchMedia: () => media, performance: { now: () => now },
  requestAnimationFrame(fn) { tick = fn; return 0 },
  cancelAnimationFrame() { tick = null },
  ResizeObserver: class {
    constructor(fn) { resize = fn }
    observe() {}
    disconnect() { resize = null }
  }
})
const part = () => ({
  style: {}, remove() {}, replaceWith(...nodes) { root.childNodes = nodes },
  getBoundingClientRect: () => ({ width: advance })
})
const original = { ...part(), nodeType: 3, data: 'Two words', length: 9 }
const root = {
  localName: 'h1', childNodes: [original], closest() {}, querySelector() {}, hasAttribute: () => true,
  ownerDocument: { defaultView: win, fonts, createElement: part, createTextNode: part },
  getBoundingClientRect: () => ({ width, height: 100 }),
  style: { fontSize: '22px', getPropertyPriority() {}, getPropertyValue() { return this.fontSize },
    setProperty(key, size) { this.fontSize = size } }
}
const title = flowingText(root, { gap: 0 })
const fit = () => title.fit([0, 0, 100, 100], { maxLines: 1 })
assert.equal(fit().size, 50)
assert.equal(title.fit([0, 0, 0, 0]).positions.length, 2)
const player = createReflow({
  viewport: root, initial: 0, duration: 100, texts: [title],
  layout: (n, box) => n * box.width,
  render(n) { value = n; title.paint(fit()) }
})
advance = 200
await fonts.ready
assert.equal(root.style.fontSize, '25px')
player.update(1)
tick(now = 50)
assert.equal(value, 150)
player.update(0)
tick(now = 100)
assert.equal(value, 75)
media.matches = true
media.dispatchEvent(new Event('change'))
assert.equal(value, 0)
assert.equal(tick, null)
player.update(2)
assert.equal(value, 600)
width = 0
resize()
player.update(3)
width = 120
resize()
assert.equal(value, 360)
player.destroy()
player.destroy()
assert.equal(resize, null)
assert.equal(root.childNodes[0], original)
assert.equal(root.style.fontSize, '22px')
console.log('reflow checks passed')
