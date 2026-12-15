// Opt-in playback of a short scroll or action on a trusted offline page. Capture in the
// measured tab. Encode in a separate blank tab after the project has closed.
import { setTimeout as pause } from 'node:timers/promises';

// A synthetic "touch" scroll can report success without moving. Send individual
// strokes, lift at rest and measure the remaining distance after each one.
async function swipe(call, run, start, end, height) {
  const sign = Math.sign(end - start);
  let y = start;
  for (let i = 0; i < 6 && (end - y) * sign > 22; i++) {
    const point = await run(down => {
      // A full-width control can cover one row without blocking a swipe.
      for (const row of [.76, .64, .86, .58, .92]) {
        const y = Math.round(innerHeight * (down ? row : 1 - row));
        for (const fraction of [.56, .28, .81, .12, .68]) {
          const x = Math.round(innerWidth * fraction);
          const el = document.elementFromPoint(x, y);
          if (el && !el.closest('a,button,input,label,textarea,select,iframe,video,summary,[contenteditable],[role=slider],[role=button],[role=link]'))
            return { x, y };
        }
      }
    }, sign > 0);
    if (!point) return;
    const touch = (type, d = 0) => call('Input.dispatchTouchEvent', {
      type, touchPoints: type === 'touchEnd' ? [] : [{ x: point.x, y: point.y - sign * d }]
    });
    const distance = Math.min(Math.abs(end - y) + 10, Math.round(height * .53));
    const steps = Math.max(3, Math.round(30 * distance / height));
    const begin = Date.now();
    await touch('touchStart');
    for (let j = 1; j <= steps; j++) {
      await pause(Math.max(0, j * 38 - (Date.now() - begin)));
      await touch('touchMove', Math.round(distance * j / steps));
    }
    await pause(225);
    await touch('touchEnd');
    await pause(120);
    const next = await run(() => Math.round(scrollY));
    if (sign * (next - y) < 3) return;
    y = next;
  }
}

// Reserve a bounded number of images for the contact sheet. Use actual capture
// times so a slow frame or pause doesn't get the same weight as a fast flash.
export function samples(frames, count) {
  if (frames.length <= count) return frames;
  const step = frames.at(-1).ms / (count - 1);
  const result = [];
  let i = 0;
  for (let n = 0; n < count; n++) {
    const ms = step * n;
    while (i + 1 < frames.length && ms - frames[i].ms >= frames[i + 1].ms - ms) i++;
    if (result.at(-1) !== frames[i]) result.push(frames[i]);
  }
  return result;
}

export async function record({ browser, tab, run, move, view, range, name, act }) {
  const { width, height, scroll } = view;
  const { call } = tab;
  const start = act ? await run(() => Math.round(scrollY)) : (await run(move, { to: Math.min(scroll, range[0]) })).y;
  const target = act ? start : Math.min(scroll, Math.max(start - 3 * height, Math.min(start + 3 * height, range[1])));
  const motion = view.motion = { range, start, end: start, frames: 0 };
  const hint = what => view.findings.push({ level: 'review', code: 'motion', where: act ? 'task' : 'scroll', what });
  if (!act && (Math.abs(target - start) < 32 || (target - start) * (range[1] - range[0]) <= 0)) {
    hint('No room for this scroll. Choose a range within the document.');
    return;
  }
  const frames = [];
  let first, last, gap = 40, bytes = 0;
  const stop = browser.on(({ method, params, sessionId }) => {
    if (method !== 'Page.screencastFrame' || sessionId !== tab.sessionId) return;
    call('Page.screencastFrameAck', { sessionId: params.sessionId }).catch(() => {});
    const { data, metadata } = params;
    const time = Math.round((metadata.timestamp || Date.now() / 1000) * 1000);
    first ??= time;
    const ms = time - first;
    if (frames.length && ms <= frames.at(-1).ms) return;
    last = { width, height, ms, y: Math.round(metadata.scrollOffsetY), data };
    if (frames.length && ms - frames.at(-1).ms < gap) return;
    frames.push(last);
    bytes += data.length;
    if (frames.length > 100 || bytes > 16 * 1024 * 1024) {
      for (let i = frames.length - 2; i > 0; i -= 2) bytes -= frames.splice(i, 1)[0].data.length;
      gap *= 2;
    }
  });
  try {
    await call('Page.startScreencast', { format: 'jpeg', quality: 82, maxWidth: Math.min(width, 816), maxHeight: Math.min(height, 888) });
    await pause(220);
    if (act) await act();
    else if (width < 600) await swipe(call, run, start, target, height);
    else await call('Input.synthesizeScrollGesture', {
      gestureSourceType: 'mouse', x: Math.round(.55 * width), y: Math.round(.56 * height),
      yDistance: start - target, speed: Math.round(height * .78), preventFling: true
    });
    await pause(420);
    motion.end = await run(() => Math.round(scrollY));
  } finally {
    stop();
    await call('Page.stopScreencast');
  }
  // Keep the final available pose if it fell inside the sampling interval.
  if (frames.length > 1 && last !== frames.at(-1)) frames[frames.length - 1] = last;
  if (!act && (motion.end - start) * Math.sign(target - start) < 12) {
    hint('The gesture did not move the document. Check nested scrolling, touch targets or snap positions.');
    return;
  }
  if (frames.length < 2 || (act ? frames.every(f => f.data === frames[0].data) : !frames.some(f => Math.abs(f.y - frames[0].y) >= 10))) {
    hint(act ? 'No visible change captured. Check the action and the target.' : 'Too few distinct scroll positions were captured for playback. Try a longer range.');
    return;
  }
  if (!act && (Math.abs(motion.end - range[1]) > 24 || Math.abs(start - range[0]) > 8))
    hint('The recorded range differs from the request. Check the document limits, input handling and three-screen cap.');
  if (Math.abs(frames.at(-1).y - motion.end) > 48 || Math.abs(frames[0].y - start) > 48)
    hint('The capture missed an endpoint. Check the timed samples and try a shorter range.');
  motion.file = name + '.webp';
  motion.frames = frames.length;
  motion.elapsedMs = frames.at(-1).ms;
  return { frames, file: motion.file };
}

// Serialized into about:blank. Only the browser's own JPEG frames go through
// canvas. A solid backing yields an opaque VP8 image, including on odd sizes.
async function compress(batch) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d', { alpha: false });
  const result = [];
  for (const data of batch) {
    const im = new Image();
    im.src = 'data:image/jpeg;base64,' + data;
    await im.decode();
    c.width = im.width;
    c.height = im.height;
    g.drawImage(im, 0, 0);
    result.push([im.width, im.height, c.toDataURL('image/webp', .82).split(',')[1]]);
  }
  return result;
}

// Full, opaque frames. No external video encoder or temporary files.
// See the WebP Container Specification, extended file format and animation.
function chunk(type, data) {
  const out = Buffer.alloc(8 + data.length + data.length % 2);
  out.write(type, 0, 4, 'ascii');
  out.writeUInt32LE(data.length, 4);
  data.copy(out, 8);
  return out;
}

export async function encode(empty, frames) {
  const ext = Buffer.alloc(10);
  ext[0] = 2;
  const images = [], profiles = [];
  for (let i = 0; i < frames.length; i += 6) {
    const batch = await empty.evaluate(compress, frames.slice(i, i + 6).map(f => f.data));
    for (const [w, h, encoded] of batch) {
      const still = Buffer.from(encoded, 'base64');
      if (still.toString('ascii', 8, 12) !== 'WEBP' || still.readUInt32LE(4) !== still.length - 8)
        throw Error('Expected a WebP frame in this browser.');
      // Chrome may include an extended header and the canvas color profile.
      let image;
      for (let p = 12; p + 8 <= still.length;) {
        const type = still.toString('ascii', p, p + 4);
        const size = still.readUInt32LE(p + 4);
        const end = p + 8 + size + size % 2;
        if (end > still.length) throw Error('Incomplete WebP image.');
        if (type === 'ICCP' && !images.length) {
          ext[0] |= 32;
          profiles.push(still.subarray(p, end));
        }
        if (type === 'VP8 ') image = still.subarray(p, end);
        p = end;
      }
      if (!image) throw Error('Expected an opaque WebP image.');
      if (!images.length) {
        ext.writeUIntLE(w - 1, 4, 3);
        ext.writeUIntLE(h - 1, 7, 3);
      } else if (w !== 1 + ext.readUIntLE(4, 3) || h !== 1 + ext.readUIntLE(7, 3))
        throw Error('The playback size changed. Retry at one width.');
      const head = Buffer.alloc(16);
      ext.copy(head, 6, 4);
      const n = images.length;
      head.writeUIntLE(n + 1 < frames.length ? frames[n + 1].ms - frames[n].ms : 700, 12, 3);
      head[15] = 2;
      images.push(chunk('ANMF', Buffer.concat([head, image])));
    }
  }
  return chunk('RIFF', Buffer.concat([Buffer.from('WEBP'), chunk('VP8X', ext), ...profiles, chunk('ANIM', Buffer.alloc(6)), ...images]));
}
