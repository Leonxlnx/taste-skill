import assert from 'node:assert/strict'
import { inlay, inlayFrame } from '../skills/taste-skill/assets/continuity/inlay.mjs'

const source = [1600, 1000]
const whole = { label: 'Overview' }
const row = {
  label: 'Row', crop: [400, 250, 800, 450], lift: [400, 600, 800, 100], gain: 1.5,
  focus: [490, 615, 650, 50],
  compact: { crop: [650, 500, 300, 180], lift: null, focus: null }
}
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + ' ≠ ' + b)
function contained([x, y, w, h], [W, H]) {
  assert.ok(w > 0 && h > 0 && x >= -1e-7 && y >= -1e-7)
  assert.ok(x + w <= W + 1e-7 && y + h <= H + 1e-7)
}

const full = inlayFrame(whole, source, [600, 400])
assert.deepEqual(full.crop, [0, 0, ...source])
assert.deepEqual(full.focus, full.crop)
assert.equal(full.raised, null)
near(full.base[0] * 2 + full.base[2], 600)
near(full.base[1] * 2 + full.base[3], 400)
const narrow = inlayFrame(row, source, [609, 380])
assert.deepEqual(narrow.crop, row.compact.crop)
assert.deepEqual(narrow.focus, narrow.crop)
assert.equal(narrow.lift, null)
const wide = inlayFrame(row, source, [610, 380])
assert.deepEqual(wide.focus, row.focus)
assert.deepEqual(wide.crop, row.crop)
assert.deepEqual(wide.lift, row.lift)
near(wide.raised[2] / wide.base[2], 1.5)
// Lifted and original pixels share the same center, even against two edges.
for (const i of [0, 1]) {
  const center = wide.raised[i] + wide.raised[i + 2] / 2
  const offset = row.lift[i] - row.crop[i] + row.lift[i + 2] / 2
  near(center, wide.base[i] + offset * wide.base[i + 2] / row.crop[i + 2])
}

const corner = { label: 'Corner', crop: [1500, 0, 100, 100], lift: [1592, 0, 8, 24], gain: 2.5 }
const still = inlayFrame(corner, source, [720, 340])
assert.deepEqual(still.focus, corner.lift)
assert.deepEqual(inlayFrame(corner, source, [720, 340], { from: row, progress: 0 }),
  inlayFrame(row, source, [720, 340]))
assert.deepEqual(inlayFrame(corner, source, [720, 340], { from: row, progress: 1 }), still)
const at = progress => inlayFrame(corner, source, [720, 340], { from: row, progress })
near(at(.1).amount, .5)
near(at(.9).amount, .5)
assert.deepEqual(at(.1).crop, row.crop)
assert.deepEqual(at(.9).crop, corner.crop)
assert.equal(at(.5).lift, null)
near(at(.5).crop[2], Math.sqrt(800 * 100))

for (const stage of [[1, 1], [214, 520], [350, 240], [610, 160], [840, 530], [1900, 101]]) {
  for (const [from, to] of [[whole, row], [corner, row], [row, corner], [corner, whole]]) {
    for (let i = 0; i <= 100; ++i) {
      const { crop, base, lift, raised, amount } = inlayFrame(to, source, stage, { from, progress: i / 100 })
      contained(crop, source)
      contained(base, stage)
      near(crop[2] / crop[3], base[2] / base[3])
      assert.ok(amount >= 0 && amount <= 1)
      if (lift) {
        contained(raised, stage)
        near(lift[2] / lift[3], raised[2] / raised[3])
      } else assert.equal(raised, null)
    }
  }
}

for (const bad of [
  { crop: [-1, 0, 200, 200] }, { crop: [0, 0, 20, 0] }, { crop: [1, 2, NaN, 5] },
  { crop: [0, 0, 10, 10], lift: [4, 4, 7, 7] }, { focus: [0, 0, 1601, 1] },
  { gain: Infinity }, { gain: .95 }, { gain: 2.51 }, { lift: Array(4) }
]) assert.throws(() => inlayFrame(bad, source, [700, 420]), RangeError)
assert.throws(() => inlayFrame(whole, source, [0, 100]), RangeError)
assert.throws(() => inlayFrame(whole, source, [20, 30], { progress: NaN }), RangeError)

// No DOM library needed to exercise pre-commit failures and races. A stale
// mount must never even try to build a view after its decoder settles.
const scenes = [whole, row]
const image = {
  alt: 'Route', closest: () => null, hasAttribute: () => false,
  naturalWidth: 1600, naturalHeight: 1000
}
let builds = 0
const root = {
  ownerDocument: { defaultView: {}, createElement() { ++builds } },
  querySelector: () => image, contains: el => el === image
}
assert.equal(inlay(null, { scenes }), null)
assert.throws(() => inlay(root, { scenes: [whole] }), TypeError)
assert.throws(() => inlay(root, { scenes, initial: -1 }), RangeError)
const problem = new Error('Bad image')
image.decode = async () => { throw problem }
const failed = inlay(root, { scenes })
assert.equal(await failed.ready, false)
assert.equal(failed.error, problem)
image.decode = async () => {}
const invalid = inlay(root, { scenes: [whole, { ...row, compact: { crop: [0, 0, 10, 10] } }] })
assert.equal(await invalid.ready, false)
assert.ok(invalid.error instanceof RangeError)

const pending = []
image.decode = () => new Promise(resolve => pending.push(resolve))
const first = inlay(root, { scenes })
first.go(1)
assert.equal(first.index, 1)
assert.throws(() => first.go(2), RangeError)
const second = inlay(root, { scenes })
assert.equal(await first.ready, false)
second.destroy()
second.destroy()
assert.equal(await second.ready, false)
for (const resolve of pending.reverse()) resolve()
await Promise.resolve()
assert.equal(first.error, null)
assert.equal(second.error, null)
assert.equal(builds, 0)
