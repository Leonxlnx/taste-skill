/*
  taste-skill heroes-b.js - the hero motion of the group b heroes (heroes-b.json), loaded as a module after
  system.js. Each part starts from the finished hero in the markup: with no script, under reduced motion or in
  a screenshot browser it stays as written. Ease-out curves, 600-1200ms, nothing bounces.
    [data-hb-turn="<before>"]   object-then-words: the icon's number turns once from <before> to its own value
*/
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const shot = () => /HeadlessChrome/.test(navigator.userAgent) || new URLSearchParams(location.search).has('shot');
const EASE = 'cubic-bezier(.2, .7, .2, 1)';

function turn(el) {
  const now = el.querySelector('span');
  if (!now || !el.animate) return;
  const before = now.cloneNode(true);
  before.textContent = el.dataset.hbTurn;
  before.setAttribute('aria-hidden', 'true');
  el.prepend(before);
  const o = { duration: 900, easing: EASE, delay: 450, fill: 'both' };
  before.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-70%)', opacity: 0 }], o).finished.then(() => before.remove(), () => before.remove());
  now.animate([{ transform: 'translateY(70%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], o);
}

function init() {
  if (reduced() || shot()) return;
  document.querySelectorAll('[data-hb-turn]').forEach(turn);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
