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
  - fitted type: the giant heroes size the h1 from --hc-n (the characters of its longer line) and --hc-em (the
    face's average character width in em). This measures the h1's lines in the page's own face and case and writes
    both on the section and the h1, so any headline and pairing fit without numbers to guess; it measures again
    when the words change. Without script the values written in the markup stand.
*/
/* ---------------------------------------------------------------- fitted type */
const FITTED = '.hero--giant-left-type, .hero--stepped-type, .hero--type-over-panel, .hero--wordmark-poster, .hero--wordmark-top, .hero--masthead, .hero--marquee-name, .hero--side-spine, .hero--number-led';
// the h1's lines as written: split at <br>, the stepped hero's two spans, else one line (a name set as lettering)
function linesOf(hero, h1) {
  if (h1.querySelector('br')) {
    const out = ['']; for (const n of h1.childNodes) { if (n.nodeName === 'BR') out.push(''); else out[out.length - 1] += n.textContent; }
    return out.map(t => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
  }
  if (hero.matches('.hero--stepped-type') && h1.children.length > 1) return [...h1.children].map(c => c.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
  return [h1.textContent.replace(/\s+/g, ' ').trim()];
}
function fit(hero) {
  const h1 = hero.querySelector('h1');
  if (!h1 || !h1.textContent.trim()) return;
  const cs = getComputedStyle(h1), size = parseFloat(cs.fontSize) || 16;
  // a probe outside the h1 (the h1's own words stay untouched) in the h1's face, size, tracking and case
  const probe = document.createElement('span');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;left:0;top:0;pointer-events:none;';
  for (const k of ['font-family', 'font-weight', 'font-style', 'font-stretch', 'font-size', 'letter-spacing', 'text-transform', 'font-variation-settings', 'font-feature-settings', 'font-variant-numeric', 'font-kerning', 'font-optical-sizing']) probe.style.setProperty(k, cs.getPropertyValue(k));
  document.body.append(probe);
  const width = text => { probe.textContent = text; return probe.getBoundingClientRect().width / size; };
  const lines = linesOf(hero, h1);
  const longest = lines.reduce((a, b) => (width(b) > width(a) ? b : a), lines[0] || '');
  let em = width(longest);
  // the figure's unit stands on its baseline at .45em (heroes-c.css .hero--number-led h1[data-unit]::after)
  const unit = h1.getAttribute('data-unit');
  if (hero.matches('.hero--number-led') && unit) em += .45 * width(unit) + .06;
  const word = longest.split(' ').reduce((a, b) => (b.length > a.length ? b : a), '');
  const emWord = word ? width(word) : 0;
  probe.remove();
  const n = Math.max(1, longest.length);
  if (!(em > 0)) return;
  for (const el of [hero, h1]) {
    el.style.setProperty('--hc-n', String(n));
    el.style.setProperty('--hc-em', (em / n).toFixed(4));
    if (hero.matches('.hero--wordmark-poster') && word) el.style.setProperty('--hc-np', String(+(emWord / (em / n)).toFixed(2)));
  }
  // the lettered name across the top spreads its letters from line to line only while the gaps stay under a third
  // of its size: a narrow face held by the height cap stands from the left line instead of in wide-spaced capitals
  // the lettered name's glyph box (ascent and descent, which the gate reads) as a share of its size: the name's
  // height cap divides by it, so a face with tall metrics keeps the picture above the middle of the screen
  if (hero.matches('.hero--wordmark-top, .hero--wordmark-poster, .hero--masthead')) {
    const p2 = document.createElement('span');
    p2.setAttribute('aria-hidden', 'true');
    p2.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;left:0;top:0;pointer-events:none;line-height:normal;';
    p2.style.fontFamily = cs.fontFamily; p2.style.fontSize = '100px'; p2.style.fontWeight = cs.fontWeight; p2.style.fontStretch = cs.fontStretch;
    p2.textContent = longest; document.body.append(p2);
    const rg = document.createRange(); rg.selectNodeContents(p2);
    const ca = rg.getBoundingClientRect().height / 100;
    p2.remove();
    if (ca > .5 && ca < 3) hero.style.setProperty('--hc-ca', ca.toFixed(3));
  }
  if (hero.matches('.hero--wordmark-top') && n > 1) {
    const set = parseFloat(getComputedStyle(h1).fontSize) || size, gap = (h1.clientWidth - em * set) / (n - 1);
    hero.dataset.spread = gap <= set * .33 ? 'on' : 'off';
  }
}
function fitAll() { document.querySelectorAll(FITTED).forEach(fit); }
fitAll();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
// a headline that changes after load (an edit, a translation) is measured again
document.querySelectorAll(FITTED).forEach(hero => {
  const h1 = hero.querySelector('h1');
  if (!h1) return;
  let queued = false;
  new MutationObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; fit(hero); }); })
    .observe(h1, { childList: true, characterData: true, subtree: true });
});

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
