import assert from 'node:assert/strict'
import { random, render, mount } from '../skills/taste-skill/assets/continuity/hinge.mjs'

const noop = () => {}
let clips = 0, paints = 0, frames = 0, show, pending
const ctx = {
  save: noop, restore: noop, beginPath: noop, rect: noop, clip() { clips++ },
  resetTransform: noop, setTransform: noop, scale: noop, clearRect: noop, drawImage: noop
}
const create = (width, height) => ({ width, height, getContext: () => ctx })
const part = { box: [-4, 0, 100, 50], grain: 0, lift: 2,
  paint() { assert.equal(++paints, clips) }, pose() { frames++ } }
const design = { width: 100, height: 50, parts: [part] }
const output = create(0, 0)
const draw = render(output, design, create, 50000)
assert.ok(output.width > 100 && output.width < 4096)
draw(0)
draw(1)
draw.destroy()
draw(.5)
assert.deepEqual([paints, frames], [1, 2])
assert.throws(() => render(output, { ...design, width: NaN }, create, 100))
assert.throws(() => render(output, { ...design, height: 1e9 }, create, 100))
assert.equal(random(19)(), random(19)())

const media = Object.assign(new EventTarget(), { matches: false })
const win = Object.assign(new EventTarget(), {
  AbortController, matchMedia: () => media, clearTimeout,
  requestAnimationFrame(fn) { pending = fn; return 0 },
  cancelAnimationFrame() { pending = null },
  IntersectionObserver: class {
    constructor(fn) { show = yes => fn([{ isIntersecting: yes, intersectionRatio: +yes }]) }
    observe() {}
    disconnect() {}
  }
})
const doc = Object.assign(new EventTarget(), { defaultView: win, createElement: create })
function element(tagName) {
  const attrs = new Map()
  return Object.assign(new EventTarget(), {
    tagName, ownerDocument: doc, classList: { add: noop, remove: noop },
    getAttribute: k => attrs.get(k) ?? null, setAttribute: (k, v) => attrs.set(k, v),
    hasAttribute: k => attrs.has(k), removeAttribute: k => attrs.delete(k),
    setPointerCapture: noop, hasPointerCapture: () => false,
    emit(type, data = {}) { this.dispatchEvent(Object.assign(new Event(type), data)) }
  })
}
const canvas = Object.assign(element('CANVAS'), create(0, 0), { clientWidth: 250 })
const button = element('BUTTON')
button.setAttribute('aria-pressed', 'false')
const stage = mount(canvas, design, { grip: button, button })
stage.fold(true)
assert.deepEqual([stage.progress, paints, frames], [1, 1, 2])
show(true)
button.emit('click', { detail: 0 })
for (let i = 0; pending && i < 120; i++) {
  const next = pending
  pending = null
  next(i * 16)
}
assert.equal(stage.progress, 0)
assert.equal(pending, null)
const pointer = { pointerId: 1, button: 0, isPrimary: true, clientX: 0 }
button.emit('pointerdown', pointer)
button.emit('pointermove', { ...pointer, clientX: 110 })
button.emit('pointerup', { ...pointer, clientX: 110 })
button.emit('click', { detail: 1 })
assert.equal(button.getAttribute('aria-pressed'), 'true')
show(false)
assert.equal(pending, null)
assert.equal(stage.progress, 1)
stage.destroy()
button.emit('click')
assert.equal(stage.progress, 1)
assert.equal(button.getAttribute('aria-pressed'), 'false')
media.matches = true
const fallback = mount(canvas, design)
show(true)
canvas.emit('keydown', { key: 'Enter' })
assert.equal(fallback.progress, 1)
canvas.emit('keydown', { key: ' ' })
assert.equal(fallback.progress, 0)
fallback.destroy()
assert.equal(canvas.hasAttribute('role'), false)
console.log('Paper Hinge checks passed')
