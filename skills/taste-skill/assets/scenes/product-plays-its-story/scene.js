/*
  product-plays-its-story - three to five panels of the product play one short customer story once, when the stage
  is in view: a card turns over to its paid side, a figure's digits roll to the new total while the month's bars
  make room for today's, a note types itself, and each status turns done in its turn. The scroll carries the story
  too (it is never behind the scroll), a Replay button plays it again, and the finished still is the markup.

  <section class="sc" data-big-scene="product-plays-its-story" data-big-scene-opts='{"hold":1.5}' style="--h: 1" aria-labelledby="ps-h">
    <div class="sc__stage">
      <div class="ps__head"><h2 id="ps-h">…</h2><button class="btn btn--secondary ps__replay" type="button">See it again</button></div>
      <div class="ps__grid" data-ui role="img" aria-label="…">                                 3-5 panels, each a part of the product
        <div class="ps__panel ps__card"><div class="ps__flip"><div class="ps__face">…</div><div class="ps__face ps__face--back">…</div></div></div>
        <div class="ps__panel">… <b class="ps__num" data-from="€38,214.40">€43,074.40</b> <div class="ps__bars"><i style="--v:40" data-from="12"></i>…</div></div>
        <div class="ps__panel">… <p class="ps__note" data-type data-at="0.5" data-placeholder="Write a note">…</p></div>
        <div class="ps__panel"><ol class="ps__log"><li data-at="0.12" data-done>… <time>09:40</time></li>…</ol></div>
      </div>
    </div>
  </section>

  The markup is the end of the story: the card on its back face, the figure at its new value, the note typed, every
  status done. Each moving part says where the story starts: data-from (a figure's first value, a bar's first
  height), data-at (0-1, when a note starts typing, a status turns done or a card turns: on .ps__flip). Anything
  marked data-swap (with data-on in the markup) shows its data-was child before its data-at and its data-now child after.
  Options: hold 1.5 (1-2.5) screens of scroll; duration 7 (5-12) seconds of the story; phone 'rest' (default: the
  finished still, which plays the story once in view and on Replay) .
*/
import { scene, seg, ease, clamp, lerp, reduced } from '../lib.js';

export default function mount(root, opts = {}) {
  const grid = root.querySelector('.ps__grid');
  if (!grid) { root.classList.add('sc', 'is-rest'); return { destroy() {} }; }
  const replay = root.querySelector('.ps__replay');
  const dur = clamp(Number(opts.duration) || 7, 5, 12) * 1000;
  const flips = [...root.querySelectorAll('.ps__flip')].map(el => ({ el, at: Number(el.dataset.at ?? 0.25) }));
  const logs = [...root.querySelectorAll('.ps__log li[data-at]')].map(el => ({ el, at: Number(el.dataset.at) }));
  const swaps = [...root.querySelectorAll('[data-swap]')].map(el => ({ el, at: Number(el.dataset.at ?? 0.9) }));
  const notes = [...root.querySelectorAll('[data-type]')].map(el => ({ el, text: el.textContent.trim(), at: Number(el.dataset.at ?? 0.5) }));
  const bars = [...root.querySelectorAll('.ps__bars i[data-from]')].map(el => ({ el, from: Number(el.dataset.from), to: Number(getComputedStyle(el).getPropertyValue('--v')) || Number(el.style.getPropertyValue('--v')) }));
  // a figure rolls digit by digit: each changed digit turns on its own wheel, a beat after the one on its left
  const nums = [...root.querySelectorAll('.ps__num[data-from]')].map(el => {
    const to = el.textContent.trim(), from = el.dataset.from;
    if (from.length !== to.length) return { el, to, from, wheels: null, at: Number(el.dataset.at ?? 0.28) };
    el.textContent = '';
    // the number as text for readers; a <b> cannot take aria-label (ARIA prohibits a name on generic, #344)
    const sr = document.createElement('span'); sr.className = 'ps__sr'; sr.textContent = to; el.appendChild(sr);
    const wheels = [];
    [...to].forEach((ch, i) => {
      const a = from[i];
      if (/\d/.test(ch) && /\d/.test(a) && ch !== a) {
        const slot = document.createElement('span'); slot.className = 'ps__wheel'; slot.setAttribute('aria-hidden', 'true');
        const strip = document.createElement('span'); strip.textContent = [...'01234567890123456789'].join(String.fromCharCode(10)); slot.appendChild(strip);
        const d0 = +a, d1 = +ch < d0 ? +ch + 10 : +ch;
        wheels.push({ strip, d0, d1, i: wheels.length }); el.appendChild(slot);
      } else { const s = document.createElement('span'); s.textContent = ch; s.setAttribute('aria-hidden', 'true'); el.appendChild(s); }
    });
    return { el, to, from, wheels, at: Number(el.dataset.at ?? 0.28) };
  });
  let t = 1, clock = 0, t0 = 0, replaying = false, started = false, raf = 0, scrollT = 0;

  // the story at t (0-1): every part set from t alone, so any frame can be drawn in any order
  const paint = s => {
    t = s;
    for (const f of flips) {
      const a = 180 * seg(s, f.at, f.at + 0.14, ease.inOut);
      f.el.style.transform = `rotateY(${a.toFixed(2)}deg)`;
      f.el.dataset.side = a < 90 ? 'front' : 'back';   // the face turned away is not there at all (no text behind text)
    }
    for (const l of logs) l.el.toggleAttribute('data-done', s >= l.at);
    for (const w of swaps) w.el.toggleAttribute('data-on', s >= w.at);
    for (const n of notes) {
      const k = seg(s, n.at, n.at + 0.3);
      const v = n.text.slice(0, Math.round(n.text.length * k));
      if (n.el.textContent !== v) n.el.textContent = v;
    }
    for (const n of nums) {
      if (!n.wheels) { n.el.textContent = s >= n.at + 0.1 ? n.to : n.from; continue; }
      for (const w of n.wheels) {
        const k = seg(s, n.at + w.i * 0.02, n.at + 0.12 + w.i * 0.02, ease.out);
        w.strip.style.transform = `translate3d(0, ${(-lerp(w.d0, w.d1, k)).toFixed(3)}em, 0)`;
      }
    }
    const kb = seg(s, 0.3, 0.46, ease.out);
    for (const b of bars) b.el.style.setProperty('--v', lerp(b.from, b.to, kb).toFixed(1));
  };
  const finish = () => {
    // the finished still, as the markup wrote it
    for (const f of flips) { f.el.style.transform = ''; delete f.el.dataset.side; }
    for (const l of logs) l.el.setAttribute('data-done', '');
    for (const w of swaps) w.el.setAttribute('data-on', '');
    for (const n of notes) n.el.textContent = n.text;
    for (const n of nums) { if (n.wheels) for (const w of n.wheels) w.strip.style.transform = `translate3d(0, ${-w.d1}em, 0)`; else n.el.textContent = n.to; }
    for (const b of bars) b.el.style.setProperty('--v', String(b.to));
    t = 1;
  };
  // the clock: from the moment the stage is held (live) or in view (rest), once; Replay starts it again
  const run = now => {
    raf = 0;
    if (!t0) t0 = now;
    clock = clamp((now - t0) / dur);
    paint(replaying ? clock : Math.max(clock, scrollT));
    if (clock < 1) raf = requestAnimationFrame(run); else replaying = false;
  };
  const play = () => { cancelAnimationFrame(raf); t0 = 0; clock = 0; started = true; raf = requestAnimationFrame(run); };
  if (replay) {
    replay.hidden = reduced();
    replay.addEventListener('click', () => { if (reduced()) return; replaying = true; play(); });
  }
  let live = false, io = null;
  const ctrl = scene(root, {
    hold: clamp(Number(opts.hold) || 1.5, 1, 2.5),
    phone: 'rest',
    enter() { live = true; started = false; scrollT = 0; if (io) { io.disconnect(); io = null; } paint(0); },
    update(p) {
      // the scroll carries the story to its end by 85% of the hold; the clock starts once the stage is held. Once the
      // visitor leaves above the stage the story is armed again, so each arrival from above plays it once
      if (p < 0.01 && started) { cancelAnimationFrame(raf); raf = 0; started = false; replaying = false; clock = 0; }
      scrollT = seg(p, 0, 0.85);
      if (!started && p > 0.02) play();   // (armed below 1% of the hold, started past 2%: the visitor is in the hold)
      if (!raf) paint(replaying ? clock : Math.max(clock, scrollT));
    },
    rest() {
      live = false; cancelAnimationFrame(raf); raf = 0; replaying = false; scrollT = 0;
      finish();
      // a phone or a short screen: the finished still, which plays the story once when it comes into view
      if (!reduced() && !io && 'IntersectionObserver' in window) {
        io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !live) { io.disconnect(); io = null; paint(0); play(); } }, { threshold: 0.5 });
        io.observe(grid);
      }
    },
  });
  return { destroy() { cancelAnimationFrame(raf); io && io.disconnect(); ctrl && ctrl.destroy(); } };
}
