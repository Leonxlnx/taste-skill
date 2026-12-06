/*
  taste-skill heroes-c.js - the small motions of the type-led heroes (heroes-c.json). Load it after system.js:
  <script type="module" src="assets/layout/heroes-c.js"></script>
  Everything here ends in the finished picture the HTML already holds: without this file, under reduced motion
  and on a hidden tab nothing changes.

  - .hero--number-led [data-count]: the figure counts up once from zero to the number in the markup over 1.1 s
    (ease-out, tabular figures, the same decimals), and the bars grow with it. Tech kinds only: on kind other
    and on a place it stands finished.
  - .hero--marquee-name .hero__band: the name band moves with the scroll and turns back with it; on tech kinds it
    also drifts slowly by itself, with the pause button. At rest the name starts on the left line.
*/
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const other = () => { const m = document.querySelector('meta[name="site-kind"]'); return document.documentElement.dataset.type === 'place' || (!!m && m.content.trim().toLowerCase() === 'other'); };

/* ---------------------------------------------------------------- the figure counts up once */
function count(hero) {
  const el = hero.querySelector('[data-count]');
  if (!el || reduced() || other() || document.hidden) return;
  const text = el.textContent.trim(), to = parseFloat(text.replace(',', '.'));
  if (!isFinite(to)) return;
  const decimals = (text.split(/[.,]/)[1] || '').length, comma = text.includes(',');
  const show = v => { const s = v.toFixed(decimals); el.textContent = comma ? s.replace('.', ',') : s; };
  hero.classList.add('is-counting');
  const t0 = performance.now(), ms = 1100;
  const step = now => {
    const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3);
    if (p < 1) { show(to * e); requestAnimationFrame(step); } else el.textContent = text;
  };
  show(0); requestAnimationFrame(step);
}
document.querySelectorAll('.hero--number-led').forEach(count);

/* ---------------------------------------------------------------- the name band (hero--marquee-name)
   The band moves with the page: 0.5px for each pixel scrolled, so it turns back when the scroll does. On tech
   kinds it also drifts by itself, 60px a second, with the kit's pause button; on kind other and on a place it
   never moves by itself. One unit (a name and its dash) wraps round, so the line has no end. */
async function band(hero) {
  const box = hero.querySelector('.hero__band'), run = box && box.querySelector('.hero__run');
  if (!run || reduced() || run.children.length < 2) return;
  let unit = 0, drift = 0, last = 0, live = false, paused = false, seen = true;
  const measure = () => { unit = run.children[1].getBoundingClientRect().left - run.children[0].getBoundingClientRect().left; };
  const place = () => { if (unit > 0) run.style.transform = `translate3d(${-(((scrollY * .5 + drift) % unit) + unit) % unit}px,0,0)`; };
  measure(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); place(); });
  addEventListener('resize', () => { measure(); place(); });
  addEventListener('scroll', place, { passive: true });
  if (other()) return;
  const tick = now => {
    if (!live) return;
    if (!paused && seen && !document.hidden) { drift += Math.min(50, now - last) * .06; place(); }
    last = now; requestAnimationFrame(tick);
  };
  new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(hero);
  live = true; last = performance.now(); requestAnimationFrame(tick);
  try { const ui = (await import('../ui/ui.js')).default; ui.pausable(box, { pause() { paused = true; }, resume() { paused = false; } }); } catch { /* no pause button, no drift */ live = false; }
}
document.querySelectorAll('.hero--marquee-name').forEach(band);
