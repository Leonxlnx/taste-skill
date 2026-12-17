/*
  window-steps-through-states - one product window holds still beside three to five short steps; each step the
  scroll reaches puts the window into that step's state (a panel opens, the list regroups, a status turns done),
  with the rows moving to their new places, and a rail beside the steps fills as the visitor goes. The window is
  the product doing each thing, never a cross-fade of screenshots.

  <section class="sc" data-big-scene="window-steps-through-states" data-big-scene-opts='{"hold":2}' style="--h: 1" aria-labelledby="ws-h">
    <div class="sc__stage">
      <div class="ws__text"><h2 id="ws-h">…</h2>
        <ol class="ws__steps"><li data-for="list"><h3>…</h3><p>…</p></li> …</ol></div>      3-5 steps, each naming a window state
      <div class="ws__win" data-state="<the last step's state>" data-ui role="img" aria-label="…">…</div>
    </div>
  </section>

  The window's markup holds every state at once: CSS shows each part by [data-state] on .ws__win (the page writes
  the last state, which is the finished composition). Parts marked data-flip glide to their new places when a state
  moves them (a list that regroups, a row that rises). Options: hold 2 (one half to one screen a step: 1.5-3);
  phone 'rest' (default: the finished composition, the steps under the window) or { "hold": 1.6 }.
*/
import { scene, clamp } from '../lib.js';

export default function mount(root, opts = {}) {
  const win = root.querySelector('.ws__win');
  const steps = [...root.querySelectorAll('.ws__steps > li[data-for]')];
  if (!win || steps.length < 2) { root.classList.add('sc', 'is-rest'); return { destroy() {} }; }
  const states = steps.map(li => li.dataset.for);
  const last = win.dataset.state || states[states.length - 1];
  const list = root.querySelector('.ws__steps');
  let rail = null, fill = null, at = -1;
  // the parts a state moves glide from where they were (first, last, invert, play), 320ms, never a bounce
  const flip = change => {
    const els = [...win.querySelectorAll('[data-flip]')];
    const before = new Map(els.map(e => [e, e.getBoundingClientRect().top]));
    change();
    for (const e of els) {
      const dy = before.get(e) - e.getBoundingClientRect().top;
      if (Math.abs(dy) > 1 && e.animate) e.animate([{ transform: `translate3d(0, ${dy.toFixed(1)}px, 0)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
  };
  const show = (i, glide) => {
    if (i === at) return;
    at = i;
    if (glide) flip(() => { win.dataset.state = states[i]; }); else win.dataset.state = states[i];
    steps.forEach((li, j) => { li.toggleAttribute('data-on', j === i); li.toggleAttribute('data-past', j < i); });
  };
  const hold = clamp(Number(opts.hold) || Math.max(1.5, Math.min(3, steps.length * 0.5)), 1.5, 3);
  const ctrl = scene(root, {
    hold,
    phone: opts.phone && typeof opts.phone === 'object' ? { hold: clamp(Number(opts.phone.hold) || 1.6, 1, 2) } : 'rest',
    enter() {
      if (!rail && list) {
        rail = document.createElement('i'); rail.className = 'ws__rail'; rail.setAttribute('aria-hidden', 'true');
        fill = document.createElement('i'); rail.appendChild(fill);
        list.prepend(rail);
      }
      at = -1;
    },
    update(p, ctx) {
      // each step holds an equal share of the hold; the rail fills with the scroll; the window rises a tenth of
      // its height and grows from 0.86 to its own size over the run, so the whole stage moves even where a state changes
      // little inside the window. A jump across the hold (a link, the scrollbar, a
      // key) lands on its state at once: nothing glides through the states it skipped
      const jump = Math.abs(ctx.v || 0) > 1.5;
      root.classList.toggle('ws-jump', jump);
      show(Math.min(steps.length - 1, Math.floor(clamp(p) * steps.length * 0.9999)), !jump);
      if (fill) fill.style.transform = `scaleY(${clamp(p).toFixed(4)})`;
      const e = clamp(p);
      win.style.transform = `translate3d(0, ${((1 - e) * 0.1 * win.offsetHeight).toFixed(1)}px, 0) scale(${(0.86 + 0.14 * e).toFixed(4)})`;
    },
    rest() {
      if (rail) { rail.remove(); rail = fill = null; }
      win.dataset.state = last; at = -1; win.style.transform = ''; root.classList.remove('ws-jump');
      steps.forEach(li => { li.removeAttribute('data-on'); li.removeAttribute('data-past'); });
    },
  });
  return { destroy() { ctrl && ctrl.destroy(); } };
}
