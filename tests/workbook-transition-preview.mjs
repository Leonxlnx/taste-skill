import { test } from 'node:test'
import assert from 'node:assert/strict'
import { liveResult } from '../skills/taste-skill/assets/workbook/transitions/preview/live-result.mjs'

function example({ focused = false, reduce = false, unsupported = false } = {}) {
  const page = new EventTarget()
  const motion = Object.assign(new EventTarget(), { matches: !reduce })
  const root = Object.assign(new EventTarget(), {
    ownerDocument: page, isConnected: true, contains: () => focused
  })
  let now = 0, intersect, timer
  const states = []
  page.visibilityState = 'visible'
  page.defaultView = {
    AbortController, matchMedia: () => motion, performance: { now: () => now },
    setTimeout(fn, delay) {
      assert.equal(timer, undefined)
      return timer = { at: now + delay, fn }
    },
    clearTimeout(id) { if (id === timer) timer = undefined },
    IntersectionObserver: unsupported ? undefined : class {
      constructor(fn) { intersect = fn }
      observe(target) { assert.equal(target, root) }
      disconnect() { intersect = undefined }
    }
  }
  const run = liveResult(root, { before: 4, change: 6, result: 8, show: n => states.push(n) })
  return {
    run, root, states,
    ratio(value) { intersect?.([{ isIntersecting: value > 0, intersectionRatio: value }]) },
    hidden(value) {
      page.visibilityState = value ? 'hidden' : 'visible'
      page.dispatchEvent(new Event('visibilitychange'))
    },
    reduce() { motion.matches = false; motion.dispatchEvent(new Event('change')) },
    tick(ms) {
      const end = now + ms
      while (timer && timer.at <= end) {
        const { fn, at } = timer
        now = at
        timer = undefined
        fn()
      }
      now = end
    },
    idle() { assert.equal(timer, undefined); assert.equal(intersect, undefined) }
  }
}

test('spends only visible time and never loops', () => {
  const d = example()
  d.ratio(.44); d.tick(10000); d.ratio(.45); d.tick(810)
  d.ratio(0); d.tick(10000); d.ratio(1); d.tick(149)
  assert.deepEqual(d.states, [])
  d.tick(1); d.tick(1000); d.hidden(true); d.tick(10000)
  d.hidden(false); d.tick(339)
  assert.deepEqual(d.states, [6])
  d.tick(1); d.ratio(0); d.ratio(1); d.tick(5000)
  assert.deepEqual(d.states, [6, 8])
  d.idle()
})

test('intent wins, including before reveal and after scrolling back', () => {
  for (const type of ['pointerdown', 'touchstart', 'focusin', 'input', 'keydown', 'click', 'paste', 'dragenter']) {
    const d = example()
    if (type !== 'pointerdown') { d.ratio(1); d.tick(1000) }
    assert.equal(d.root.dispatchEvent(new Event(type, { cancelable: true })), true)
    d.ratio(1); d.tick(10000)
    assert.deepEqual(d.states, type === 'pointerdown' ? [] : [6])
    d.idle()
  }
})

test('no autoplay on reduced motion, existing focus or missing observation', () => {
  for (const options of [{ reduce: true }, { focused: true }, { unsupported: true }]) {
    const d = example(options)
    d.ratio(1); d.tick(5000); d.idle()
    assert.deepEqual(d.states, [])
  }
  const d = example()
  d.ratio(1); d.tick(1050); d.reduce(); d.tick(5000); d.idle()
  assert.deepEqual(d.states, [6])
})

test('replay is deliberate, reset stays still, disposal is final', () => {
  const d = example()
  d.ratio(1); d.tick(1000); d.run.stop(); d.tick(5000); d.idle()
  d.run.replay(); d.ratio(1); d.tick(5000)
  d.run.reset(); d.tick(5000); d.idle()
  d.run.replay(); d.ratio(1); d.run.dispose(); d.run.replay(); d.run.reset(); d.tick(5000)
  assert.deepEqual(d.states, [6, 4, 6, 8, 4, 4])
  d.idle()
})
