import assert from 'node:assert/strict';
import { TakeTransport } from '../skills/taste-skill/assets/continuity/takes.mjs';

let ms = 0, tick, audio, frame, resolveTakes, loads = 0, closed = 0, stopped = 0;
const starts = [];
Object.defineProperty(globalThis, 'performance', { value: { now: () => ms } });
globalThis.requestAnimationFrame = fn => { assert.ok(!tick); tick = fn; return 0; };
globalThis.cancelAnimationFrame = () => { tick = null; };
globalThis.AudioBuffer = class {
  constructor(seconds) { this.sampleRate = 32000; this.length = seconds * this.sampleRate; }
};
globalThis.AudioContext = class {
  constructor() { audio = this; this.currentTime = 3; }
  async resume() {}
  async close() { closed++; }
  createGain() {
    const gain = { cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {} };
    return { gain, connect() {}, disconnect() {} };
  }
  createBufferSource() {
    return { connect: gain => gain, disconnect() {}, start: (...args) => starts.push(args),
      stop() { stopped++; this.onended?.(); } };
  }
};

const takes = { a: new AudioBuffer(8), b: new AudioBuffer(8) };
const options = { duration: 8, take: 'a', onFrame: f => { frame = f; },
  makeTakes: () => new Promise(resolve => { loads++; resolveTakes = resolve; }) };
assert.throws(() => new TakeTransport({ ...options, duration: NaN }), RangeError);
const p = new TakeTransport(options);
p.play();
ms = 1500;
assert.equal(p.time, 1.5);
assert.equal(audio, undefined);
assert.throws(() => p.seek(Infinity), RangeError);
const first = p.setSound(true);
await Promise.resolve();
await p.setSound(false);
await first;
const stale = resolveTakes;
const next = p.setSound(true);
const same = p.setSound(true);
await Promise.resolve();
assert.equal(loads, 2);
p.pause();
p.seek(2);
p.select('b');
resolveTakes(takes);
await Promise.all([next, same]);
stale(null);
await Promise.resolve();
assert.deepEqual(frame, { time: 2, playing: false, audible: true, take: 'b' });
assert.equal(starts.length, 0);
p.play();
assert.deepEqual(starts, [[3.012, 2, 6], [3.012, 2, 6]]);
p.select('a');
assert.throws(() => p.select('missing'), RangeError);
audio.currentTime = 4.012;
await p.setSound(false);
assert.ok(Math.abs(frame.time - 3) < 1e-9);
assert.equal(stopped, 2);
ms = 12000;
const draw = tick;
tick = null;
draw();
assert.deepEqual(frame, { time: 8, playing: false, audible: false, take: 'a' });
p.play();
assert.equal(frame.time, 0);
p.stop();
assert.ok(!tick && !p.playing);
await p.dispose();
await p.dispose();
p.play();
assert.ok(!tick && closed === 1);

for (const bad of [{ a: {} }, { a: takes.a, b: new AudioBuffer(7) }, { b: takes.b }]) {
  const q = new TakeTransport({ ...options, makeTakes: () => bad });
  await assert.rejects(q.setSound(true), /AudioBuffer|duration|Unknown take/);
  assert.equal(q.audible, false);
  await q.dispose();
}
console.log('TakeTransport checks passed');
