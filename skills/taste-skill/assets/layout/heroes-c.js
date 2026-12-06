/*
  taste-skill heroes-c.js - the small motions of the type-led heroes (heroes-c.json). Load it after system.js:
  <script type="module" src="assets/layout/heroes-c.js"></script>
  Everything here ends in the finished picture the HTML already holds: without this file, under reduced motion
  and on a hidden tab nothing changes.

  - .hero--number-led [data-count]: the figure counts up once from zero to the number in the markup over 1.1 s
    (ease-out, tabular figures, the same decimals), and the bars grow with it. Tech kinds only: on kind other
    and on a place it stands finished.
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
