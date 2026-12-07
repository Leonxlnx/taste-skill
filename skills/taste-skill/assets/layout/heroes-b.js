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
    [data-hb-scatter-field]     centred-scatter: the tiles come in (data-hb-scatter="in": the CSS animation, 900ms
                                ease-out, each after its own --d) and drift with the pointer by depth (--mx, --my
                                eased towards the pointer's place over the hero, -1 to 1); otherwise "still"
    [data-hb-fit="560"]         giant-word-behind: the word's size is set so it spans its box exactly, at most the
                                attribute's px; again when the fonts load and on resize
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

function scatter(field) {
  if (reduced() || shot()) { field.dataset.hbScatter = 'still'; return; }
  field.dataset.hbScatter = 'in';
  const hero = field.closest('.hero') || field.parentElement;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  const tick = () => {
    x += (tx - x) * .08; y += (ty - y) * .08;
    field.style.setProperty('--mx', x.toFixed(3)); field.style.setProperty('--my', y.toFixed(3));
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .002 ? requestAnimationFrame(tick) : 0;
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2; go();
  });
  hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; go(); });
}

function fit(word) {
  const box = word.parentElement;
  const max = parseFloat(word.dataset.hbFit) || 560;
  const run = () => {
    word.style.fontSize = '100px';
    const w = word.scrollWidth, cs = getComputedStyle(box);
    const room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    word.style.fontSize = w > 0 && room > 0 ? Math.min(max, 100 * room / w).toFixed(2) + 'px' : '';
  };
  run();
  if (document.fonts) document.fonts.ready.then(run);
  let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(run, 100); });
}

function init() {
  fill();
  document.querySelectorAll('select[data-hb-note]').forEach(note);
  document.querySelectorAll('[data-hb-fit]').forEach(fit);
  document.querySelectorAll('[data-hb-scatter-field]').forEach(scatter);
  if (reduced() || shot()) return;
  document.querySelectorAll('[data-hb-turn]').forEach(turn);
  document.querySelectorAll('[data-hb-type]').forEach(type);
  document.querySelectorAll('[data-hb-arc]').forEach(arc);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
