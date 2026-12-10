/*
  taste-skill heroes-a.js - the small script of the full-bleed and frame heroes (heroes-a.css).
  1. The header over a full-bleed picture: clear while the picture alone is under it; it steps aside (data-aside: it
     slides up) the moment the hero's words reach it, and comes back as the kit's opaque bar (data-solid) once the hero
     has scrolled away (clean-4 item 4, r22 Osteria f2: the links stood on the headline). A hero over a made ground
     (a duotone or halftone .hero__bg) is marked data-hero-ground="made": its header stays in the page's ink.
*/
const hero = document.querySelector('main > .hero:first-child');
const nav = document.querySelector('body > .nav, body > header.nav');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (hero && nav && hero.querySelector(':scope > .hero__bg')) {
  if (hero.querySelector(':scope > .hero__bg:is([data-ground="duotone"], [data-ground="halftone"])')) hero.dataset.heroGround = 'made';
  const words = [...hero.querySelectorAll('h1, h2, p, .btn, .hero__wordmark, .hero__facts')];
  let state = null;
  const set = () => {
    const bar = nav.offsetHeight, gone = hero.getBoundingClientRect().bottom <= bar + 1;
    const top = Math.min(...words.map((w) => { const r = w.getBoundingClientRect(); return r.height ? r.top : Infinity; }));
    const now = gone ? 'solid' : scrollY > 2 && top <= bar + 8 ? 'aside' : 'clear';
    if (now !== state) { state = now; nav.toggleAttribute('data-solid', now === 'solid'); nav.toggleAttribute('data-aside', now === 'aside'); }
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
