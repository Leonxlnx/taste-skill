import assert from 'node:assert/strict'
import test from 'node:test'
import { cover, keyframe, path } from '../skills/taste-skill/assets/workbook/transitions/focus/geometry.mjs'

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`)

test('cover respects an off-centre subject on either axis', () => {
  const box = { x: 10, y: 30, w: 300, h: 200 }
  assert.deepEqual(cover(box, .5, .2, .75), { x: 10, y: -270, w: 300, h: 600 })
  assert.deepEqual(cover(box, 2, .2, .75), { x: -10, y: 30, w: 400, h: 200 })
})

test('the frame clears the note before the enlarged image finishes settling', () => {
  const first = {
    crop: { x: 487, y: 261, w: 466, h: 545 },
    photo: { x: 105, y: -56, w: 1230, h: 1694 }
  }
  const sheet = { x: 78, y: 43, w: 591, h: 814 }
  const at = path(first, sheet, { x: 60, y: 45, w: 1320, h: 810 })
  const { crop, photo } = at(.76)
  near(crop.x + crop.w, sheet.x + sheet.w)
  assert.ok(photo.w > sheet.w)
})

test('every edge stays on the same uniformly scaled image, including a reverse trip', () => {
  for (const ratio of [.38, 1280 / 1825, 1, 2.45]) {
    for (const x of [0, .28, 1]) for (const y of [0, .335, 1]) {
      const crop = { x: 731.5, y: -15, w: 303.7, h: 450 }
      const photo = cover(crop, ratio, x, y)
      const sheet = { x: 22, y: 17, w: 341, h: 341 / ratio }
      const spread = { x: 20, y: 20, w: 1090, h: 685 }
      const at = path({ photo, crop }, sheet, spread)
      assert.deepEqual(at(0), { photo, crop })
      assert.deepEqual(at(.42).crop, spread)
      for (const k of Object.keys(sheet)) {
        near(at(1).crop[k], sheet[k])
        near(at(1).photo[k], sheet[k])
      }
      for (let i = 100; i >= 0; i--) {
        const { photo: a, crop: b } = at(i / 100)
        near(a.w / a.h, ratio)
        assert.ok(a.x <= b.x + 1e-6 && a.y <= b.y + 1e-6)
        assert.ok(a.x + a.w >= b.x + b.w - 1e-6 && a.y + a.h >= b.y + b.h - 1e-6)
        const frame = keyframe(at(i / 100), sheet)
        assert.match(frame.transform, /scale\([\d.]+\)$/)
        assert.match(frame.clipPath, /^inset\(([\d.]+% ?){4}\)$/)
      }
    }
  }
})
