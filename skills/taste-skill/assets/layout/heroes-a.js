/*
  taste-skill heroes-a.js - the small script of the full-bleed and frame heroes (heroes-a.css).
  1. The header over a full-bleed picture: clear while the hero is under it, the kit's opaque bar
     (data-solid) once the hero has scrolled away.
*/
const hero = document.querySelector('main > .hero:first-child');
const nav = document.querySelector('body > .nav, body > header.nav');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (hero && nav && hero.querySelector(':scope > .hero__bg')) {
  // a hero over a made ground (a duotone or halftone .hero__bg): its header stays in the page's ink (heroes-a.css)
  if (hero.querySelector(':scope > .hero__bg:is([data-ground="duotone"], [data-ground="halftone"])')) hero.dataset.heroGround = 'made';
  let solid = null;
  const set = () => {
    const now = hero.getBoundingClientRect().bottom <= nav.offsetHeight + 1;
    if (now !== solid) { solid = now; nav.toggleAttribute('data-solid', now); }
  };
  set();
  addEventListener('scroll', set, { passive: true });
  addEventListener('resize', set);
}

/* 2. hero--wordmark-foot: the name fitted from line to line (its letters' ink, not their advance) */
const mark = hero?.querySelector('.hero__wordmark');
if (mark) {
  const fit = () => {
    const room = mark.parentElement.clientWidth;
    if (!room) return;
    mark.style.removeProperty('--wm-size');
    const size = parseFloat(getComputedStyle(mark).fontSize);
    const range = document.createRange(); range.selectNodeContents(mark);
    const ink = range.getBoundingClientRect().width;
    if (ink > 0) mark.style.setProperty('--wm-size', (size * room / ink).toFixed(2) + 'px');
  };
  fit();
  document.fonts?.ready.then(fit);
  new ResizeObserver(fit).observe(mark.parentElement);
}

export { hero, nav, reduced };
