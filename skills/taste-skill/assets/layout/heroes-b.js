/*
  taste-skill heroes-b.js - the hero motion of the group b heroes (heroes-b.json), loaded as a module after
  system.js. Each part starts from the finished hero in the markup: with no script, under reduced motion or in
  a screenshot browser it stays as written. Ease-out curves, 600-1200ms, nothing bounces.
    [data-hb-turn="<before>"]   object-then-words: the icon's number turns once from <before> to its own value
    [data-hb-type="a|b|c"]      prompt-centre: the field's placeholder types each example (55ms a letter), holds 2.2s,
                                clears and types the next; it stops for good once the visitor focuses or types.
                                [data-hb-fill] buttons put their words in the field named by the attribute
    [data-hb-arc]               centred-tile-arc: the tiles start stacked on the centre one and open outwards once
                                (--hb-spread 0 to 1, a CSS transition: 1000ms ease-out, 60ms apart from the centre)
    [data-hb-note="#id"]        split-form: a select whose options carry data-note writes the chosen option's note
                                into #id (what follows the choice), the new line fading in over 600ms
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

function type(field) {
  const list = field.dataset.hbType.split('|').map(s => s.trim()).filter(Boolean);
  if (!list.length) return;
  let i = 0, n = 0, dir = 1, timer = 0, stopped = false;
  const stop = () => { stopped = true; clearTimeout(timer); };
  field.addEventListener('focus', stop, { once: true });
  field.addEventListener('input', stop, { once: true });
  const step = () => {
    if (stopped) return;
    const text = list[i];
    n += dir;
    field.placeholder = text.slice(0, n);
    if (dir > 0 && n >= text.length) { dir = -1; timer = setTimeout(step, 2200); return; }
    if (dir < 0 && n <= 0) { dir = 1; i = (i + 1) % list.length; timer = setTimeout(step, 400); return; }
    timer = setTimeout(step, dir > 0 ? 55 : 18);
  };
  n = list[0].length; dir = -1; field.placeholder = list[0];
  timer = setTimeout(step, 2600);
}

function fill() {
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-hb-fill]');
    if (!b) return;
    const field = document.querySelector(b.dataset.hbFill);
    if (!field) return;
    field.value = b.textContent.trim();
    field.dispatchEvent(new Event('input'));
    field.focus();
  });
}

function note(select) {
  const out = document.querySelector(select.dataset.hbNote);
  if (!out) return;
  select.addEventListener('change', () => {
    const text = select.selectedOptions[0]?.dataset.note;
    if (!text || text === out.textContent) return;
    out.textContent = text;
    if (!reduced() && out.animate) out.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: EASE });
  });
}

function arc(row) {
  row.dataset.hbArc = 'closed';
  row.getBoundingClientRect();
  requestAnimationFrame(() => requestAnimationFrame(() => { row.dataset.hbArc = 'open'; }));
}

function init() {
  fill();
  document.querySelectorAll('select[data-hb-note]').forEach(note);
  if (reduced() || shot()) return;
  document.querySelectorAll('[data-hb-turn]').forEach(turn);
  document.querySelectorAll('[data-hb-type]').forEach(type);
  document.querySelectorAll('[data-hb-arc]').forEach(arc);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
