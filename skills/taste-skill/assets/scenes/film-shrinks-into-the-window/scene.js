/*
  film-shrinks-into-the-window - the product's output fills the screen first: its film, its finished chart or
  its slide, edge to edge. Under the scroll it shrinks into its own slot inside the product's window while the
  window's bar and side panels come in around it, so the visitor sees what the product makes and then where it
  is made, in one move. Ends on a calm frame: the heading over the whole window, the output in its slot.

  <section class="sc" data-big-scene="film-shrinks-into-the-window" data-big-scene-opts='{"hold":2}' style="--h: 1" aria-labelledby="fw-h">
    <div class="sc__stage">
      <div class="fw__head"><h2 id="fw-h">…</h2><p class="fw__lead">…</p></div>     a plain sentence, two lines at most
      <div class="fw__win" data-ui role="img" aria-label="…">                                the product's window, built in HTML
        <div class="fw__bar">…</div>  <aside class="fw__side">…</aside>                 parts that come in around the output
        <div class="fw__slot"><div class="fw__film">…</div></div>                     the output: HTML, an <img> or a muted <video>
        <aside class="fw__insp">…</aside>
      </div>
    </div>
  </section>

  Options: hold 2 (1.5-2.5) screens of scroll; cover 1.02 (1-1.2), how far past the screen's edges the output
  starts; phone 'rest' or the default light version (the output shrinking into the window's slot with only the
  window's bar around it, hold 1).
*/
import { scene, seg, ease, lerp, clamp } from '../lib.js';

export default function mount(root, opts = {}) {
  const film = root.querySelector('.fw__film'), slot = root.querySelector('.fw__slot');
  const head = root.querySelector('.fw__head'), win = root.querySelector('.fw__win');
  if (!film || !slot || !win) { root.classList.add('sc', 'is-rest'); return { destroy() {} }; }
  const parts = [...root.querySelectorAll('.fw__bar, .fw__side, .fw__insp')];
  const cover = clamp(Number(opts.cover) || 1.02, 1, 1.2);
  let box = null, ground = null, radius = 10;
  const clear = () => {
    for (const el of [film, head, ...parts]) if (el) { el.style.transform = ''; el.style.opacity = ''; el.style.borderRadius = ''; el.style.visibility = ''; }
  };
  const ctrl = scene(root, {
    hold: clamp(Number(opts.hold) || 2, 1, 3),
    phone: opts.phone === 'rest' ? 'rest' : { hold: 1 },
    enter() {
      // the window's own ground, one empty layer that comes in with its parts (a per-frame value on the window itself
      // would restyle every part in it)
      if (!ground) { ground = document.createElement('i'); ground.className = 'fw__ground'; ground.setAttribute('aria-hidden', 'true'); win.prepend(ground); }
    },
    measure(ctx) {
      clear();
      const st = ctx.stage.getBoundingClientRect(), f = film.getBoundingClientRect();
      box = { x: f.left - st.left, y: f.top - st.top, w: f.width, h: f.height, vw: st.width, vh: st.height };
      radius = parseFloat(getComputedStyle(film).getPropertyValue('--fw-radius')) || 10;
    },
    update(p, ctx) {
      if (!box) return;
      // 0-0.12 the output holds the whole screen; 0.12-0.7 it shrinks into its slot; the window's ground and parts
      // come in 0.38-0.82 and the heading 0.62-0.86; the rest of the hold is the finished frame
      const k = seg(p, 0.12, 0.7, ease.inOut);
      const s0 = (ctx.phone ? box.vw / box.w : Math.max(box.vw / box.w, box.vh / box.h)) * cover;   // a phone: edge to edge across, the whole output in view
      const s = lerp(s0, 1, k);
      const dx = (box.vw / 2 - (box.x + box.w / 2)) * (1 - k), dy = (box.vh / 2 - (box.y + box.h / 2)) * (1 - k);
      film.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      film.style.borderRadius = (radius * k / s).toFixed(2) + 'px';
      parts.forEach((el, i) => {
        const a = seg(p, 0.42 + i * 0.05, 0.72 + i * 0.05, ease.out);
        el.style.opacity = a.toFixed(3);
        el.style.transform = el.classList.contains('fw__bar') ? `translate3d(0, ${((1 - a) * -16).toFixed(1)}px, 0)` : `translate3d(${((1 - a) * (el.classList.contains('fw__side') ? -24 : 24)).toFixed(1)}px, 0, 0)`;
      });
      if (ground) ground.style.opacity = seg(p, 0.38, 0.7, ease.out).toFixed(3);
      if (head) {
        const h = seg(p, 0.62, 0.86, ease.out);
        head.style.opacity = h.toFixed(3);
        head.style.visibility = h > 0 ? '' : 'hidden';   // under the full-screen output the heading is not there at all
        head.style.transform = `translate3d(0, ${((1 - h) * 24).toFixed(1)}px, 0)`;
      }
    },
    rest() { clear(); if (ground) { ground.remove(); ground = null; } box = null; },
  });
  // a film in the slot plays only while the section is near (no sound, never a second loop on the page)
  const video = film.querySelector('video');
  let io = null;
  if (video) {
    video.muted = true; video.playsInline = true;
    io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(() => {}); else video.pause(); });
    io.observe(root);
  }
  return { destroy() { io && io.disconnect(); ctrl && ctrl.destroy(); } };
}
