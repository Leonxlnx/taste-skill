/*
  taste-skill heroes-a.js - the small script of the full-bleed and frame heroes (heroes-a.css).
  1. The header over a full-bleed picture: clear while the hero is under it, the kit's opaque bar
     (data-solid) once the hero has scrolled away.
*/
const hero = document.querySelector('main > .hero:first-child');
const nav = document.querySelector('body > .nav, body > header.nav');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (hero && nav && hero.querySelector(':scope > .hero__bg')) {
  let solid = null;
  const set = () => {
    const now = hero.getBoundingClientRect().bottom <= nav.offsetHeight + 1;
    if (now !== solid) { solid = now; nav.toggleAttribute('data-solid', now); }
  };
  set();
  addEventListener('scroll', set, { passive: true });
  addEventListener('resize', set);
}

export { hero, nav, reduced };
