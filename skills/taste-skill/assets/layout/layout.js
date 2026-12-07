/*
  taste-skill layout.js - the small moments of the layout v4 heroes (references/layout-v4.md, section 3).
  Load it once, after system.js:  <script type="module" src="assets/layout/layout.js"></script>
  Every loop runs through ui.loop (it rests off screen, carries the kit's pause button and restarts
  when the pointer enters its box); on a phone (under 640px), on kind other and on a place, and under
  reduced motion each shows its finished picture and holds.

  - h1[data-ly-letters] (hero--word, hero--editorial): letters near the pointer take a heavier weight
    (+200), and a wider width (+10%) with data-ly-letters="wdth" on a face with a wdth axis (type.json
    "letters"). Fine pointers only; the h1 keeps one aria-label.
  - Lines locked: an h1 with responsive letters keeps the lines it has at rest (a break where each
    line ends, then no wrapping), measured again on resize; a wider letter never re-breaks a line.
  - .ly-collage with two to four .ly-collage__set (hero--triptych): the sets crossfade every 2.8 s;
    nothing moves inside a set.
  - [data-ly-steps] on a box (a chat, a list, a status): it shows the finished picture; once, when it
    comes on screen, its last [data-step] steps back and arrives again (0.38 s, then the step time:
    data-ly-steps="900"), and it rests on the finished picture. The pointer entering plays it again.
    (It used to empty the whole box every few seconds and refill it, forever, so a reader lost what
    they were reading.)
  - .ly-pic in an h1 (hero--editorial): a photograph set in the headline as a pill, whole on the first
    frame (layout.css), so nothing here; letters() leaves it whole.
  - .ly-spot (hero--product): the disc opens its spec card on a tap or Enter; hover and focus open it
    in CSS. Escape or a tap elsewhere closes it.
  - .ly-play[data-film="film.mp4"] (hero--film): plays the film in its frame with controls. Without
    data-film a <button> control is hidden; an <a class="ly-play" href> goes to the film's page.
  - .hero[data-view="world"] > svg.hero__bg[data-focus="x y"] (the world hero, a drawing in a viewBox with
    preserveAspectRatio slice): the point x y (fractions of the drawing, 0 to 1; the subject: the knight, the stall)
    stays in view at every width. The drawing's slice is cut round that point, never past its edges, so a phone's
    narrow crop shows the subject, not the middle of the scene (r8: the world hero hid its knight at 390). Without
    data-focus, or with no script, the drawing keeps its centred slice.
*/
import ui from '../ui/ui.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = () => innerWidth < 640;
// kind other (a cafe, a shop, a studio) and a place: nothing moves by itself (MO-07); the first word,
// the first set and the finished steps show, still
const other = () => { const m = document.querySelector('meta[name="site-kind"]'); return document.documentElement.dataset.type === 'place' || (!!m && m.content.trim().toLowerCase() === 'other'); };

/* ---------------------------------------------------------------- letters that answer the pointer */
function letters(h1) {
  if (document.documentElement.dataset.temper !== 'loud' || reduced() || !matchMedia('(pointer: fine)').matches) return;
  const axis = h1.dataset.lyLetters === 'wdth';
  const cs = getComputedStyle(h1);
  const base = parseFloat(cs.fontWeight) || 400;
  const heavy = Math.min(900, base + 200);
  const baseW = parseFloat(cs.fontStretch) || 100;
  const label = h1.getAttribute('aria-label') || h1.textContent.replace(/\s+/g, ' ').trim();
  const walk = node => {
    for (const n of [...node.childNodes]) {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        for (const part of n.textContent.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); continue; }
          const wd = document.createElement('span');
          wd.style.whiteSpace = 'nowrap';
          for (const ch of part) { const l = document.createElement('span'); l.className = 'ly-l'; l.textContent = ch; wd.append(l); }
          frag.append(wd);
        }
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.matches('.ly-word, .ly-mark, .ly-pic')) walk(n);
    }
  };
  walk(h1);
  h1.classList.add('ly-letters');
  h1.setAttribute('aria-label', label);
  [...h1.childNodes].forEach(c => { if (c.nodeType === 1) c.setAttribute('aria-hidden', 'true'); });
  const ls = [...h1.querySelectorAll('.ly-l')];
  let px = 0, py = 0, raf = 0, on = false, boxes = null;
  const measure = () => { boxes = ls.map(l => { const r = l.getBoundingClientRect(); return [r.left + r.width / 2 + scrollX, r.top + r.height / 2 + scrollY]; }); };
  const draw = () => {
    raf = 0;
    if (!boxes) measure();
    const reach = parseFloat(getComputedStyle(h1).fontSize) * 2.4;
    ls.forEach((l, i) => {
      const d = on ? Math.hypot(px + scrollX - boxes[i][0], py + scrollY - boxes[i][1]) : Infinity;
      const k = Math.max(0, 1 - d / reach), e = k * k * (3 - 2 * k);
      l.style.setProperty('--w', Math.round(base + (heavy - base) * e));
      if (axis) l.style.setProperty('--wd', (baseW + 10 * e).toFixed(1) + '%');
    });
  };
  addEventListener('resize', () => { boxes = null; });
  document.fonts?.ready.then(() => { boxes = null; });
  const host = h1.closest('.hero') || h1;
  host.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; on = true; px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(draw); });
  host.addEventListener('pointerleave', () => { on = false; boxes = null; if (!raf) raf = requestAnimationFrame(draw); });
}

/* ---------------------------------------------------------------- lines locked */
// The h1's words as units: a text word becomes a nowrap span (letters() already made them); the live
// word, the mark and a pill are units of their own. At rest it reads where each line starts, puts a
// <br class="ly-br"> there and stops wrapping (h1.ly-locked); on resize it unlocks, waits a frame and
// reads again. Nothing moves when it locks: the breaks are where the browser had them.
function lockLines(h1) {
  const units = () => {
    const out = [];
    const walk = node => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) {
          if (!n.textContent.trim()) continue;
          const frag = document.createDocumentFragment();
          for (const part of n.textContent.split(/(\s+)/)) {
            if (!part) continue;
            if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); continue; }
            const w = document.createElement('span'); w.className = 'ly-u'; w.style.whiteSpace = 'nowrap'; w.textContent = part; frag.append(w);
          }
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          if (n.matches('.ly-word, .ly-mark, .ly-pic, .ly-u, br')) { if (!n.matches('br')) out.push(n); continue; }
          if (n.style.whiteSpace === 'nowrap' && n.querySelector('.ly-l')) { out.push(n); continue; }   // a word of letters()
          walk(n);
        }
      }
    };
    walk(h1);
    return out.length ? out : [...h1.querySelectorAll('.ly-u, .ly-word, .ly-mark, .ly-pic')];
  };
  let list = units();
  const unlock = () => { h1.querySelectorAll('br.ly-br').forEach(b => b.remove()); h1.classList.remove('ly-locked'); };
  const lock = () => {
    unlock();
    list = list.filter(u => u.isConnected);
    let top = null;
    const fs = parseFloat(getComputedStyle(h1).fontSize) || 16;
    for (const u of list) {
      const t = u.getBoundingClientRect().top;
      if (top !== null && t - top > fs * 0.5) { const br = document.createElement('br'); br.className = 'ly-br'; u.before(br); }
      top = t;
    }
    h1.classList.add('ly-locked');
    // a lock that no longer fits (read before the web font or the phone width arrived) is let go
    if (h1.scrollWidth > h1.clientWidth + 1) unlock();
  };
  // read the lines at rest: after the fonts, and after the pills in the line have opened to their width
  const opened = () => Promise.all([...h1.querySelectorAll('.ly-pic, .ly-pic > img')].flatMap(p => (p.getAnimations ? p.getAnimations() : []).map(a => a.finished.catch(() => {}))));
  const ready = document.fonts ? document.fonts.ready : Promise.resolve();
  ready.then(opened).then(() => requestAnimationFrame(lock));
  // the h1 changing width (a resize, the phone width arriving after the first paint) reads the lines again,
  // after the fonts; a phone's bars sliding (height only) changes nothing
  let t = 0, lastW = h1.clientWidth;
  const again = () => {
    if (h1.clientWidth === lastW) return;
    lastW = h1.clientWidth;
    clearTimeout(t); unlock();
    t = setTimeout(() => ready.then(() => requestAnimationFrame(lock)), 150);
  };
  if (typeof ResizeObserver === 'function') new ResizeObserver(again).observe(h1); else addEventListener('resize', again);
}

/* ---------------------------------------------------------------- the collage */
function collage(box) {
  const sets = [...box.querySelectorAll(':scope > .ly-collage__set')];
  if (!sets.length) return;
  const show = i => sets.forEach((s, k) => { s.classList.toggle('is-on', k === i); s.toggleAttribute('inert', k !== i); s.setAttribute('aria-hidden', String(k !== i)); });
  show(0);
  if (sets.length < 2 || phone() || other()) return;
  box.setAttribute('data-ui-pause-host', '');
  ui.loop(box, async api => {
    for (let n = 1; n <= sets.length; n++) { await api.wait(2800); box.classList.add('is-cycling'); show(n % sets.length); await api.wait(700); }
  }, { still: () => show(0), rest: 600 });
}

/* ---------------------------------------------------------------- steps inside a piece of UI */
function steps(box) {
  // data-step-at="n" puts a step at that place in the order (0 is first); the rest keep document order
  const items = [...box.querySelectorAll('[data-step]')]
    .map((el, i) => ({ el, at: el.dataset.stepAt != null ? parseFloat(el.dataset.stepAt) : i }))
    .sort((a, b) => a.at - b.at).map(o => o.el);
  if (!items.length) return;
  // house rule: the loops inside cards a little faster, and repeating. The first picture is the
  // finished one (a shot or a first look never meets an empty card); then it plays and holds again.
  const every = parseInt(box.dataset.lySteps, 10) || 700;
  const hold = parseInt(box.dataset.lyHold, 10) || 1800;
  const set = n => items.forEach((s, k) => s.classList.toggle('is-off', k >= n));
  const done = () => set(items.length);
  done();
  if (reduced() || phone() || other()) return;
  // once on arrival: the box stays whole, only its last step arrives (motion-audit-2: emptying and refilling the box
  // forever took away what the reader was reading)
  ui.loop(box, async api => {
    set(items.length - 1);
    await api.wait(Math.min(every, 900));
    set(items.length);
    await api.wait(hold);
  }, { still: done, rest: 400, cycles: 1 });
}

/* ---------------------------------------------------------------- hotspots */
function spot(el) {
  const btn = el.querySelector(':scope > button');
  if (!btn) return;
  const card = el.querySelector('.ly-spot__card');
  const stage = el.closest('.hero__stage') || el.parentElement;
  // the card opens on the side with room: a disc right of the middle opens it to its left (desktop);
  // on a phone it opens under the disc, nudged (--dx) to stay 16px inside the stage
  const place = () => {
    if (!card) return;
    const x = parseFloat(getComputedStyle(el).getPropertyValue('--x')) || 0;
    if (!el.dataset.lySide) el.classList.toggle('ly-spot--left', x > 50);
    el.style.setProperty('--dx', '0px');
    if (!phone()) return;
    const s = stage.getBoundingClientRect(), d = el.getBoundingClientRect();
    const w = card.offsetWidth, mid = d.left + d.width / 2, m = 16;
    const left = mid - w / 2, right = mid + w / 2;
    const dx = left < s.left + m ? s.left + m - left : right > s.right - m ? s.right - m - right : 0;
    el.style.setProperty('--dx', Math.round(dx) + 'px');
  };
  if (el.classList.contains('ly-spot--left')) el.dataset.lySide = 'left';
  place();
  addEventListener('resize', place);
  const set = on => { if (on) place(); el.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', String(on)); };
  set(false);
  el.addEventListener('pointerenter', place);
  el.addEventListener('focusin', place);
  btn.addEventListener('click', () => set(!el.classList.contains('is-open')));
  document.addEventListener('pointerdown', e => { if (!el.contains(e.target)) set(false); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') { set(false); btn.focus(); } });
}

/* ---------------------------------------------------------------- the film */
function film(btn) {
  const src = btn.dataset.film;
  if (!src) { if (btn.tagName === 'BUTTON') btn.hidden = true; return; }
  btn.addEventListener('click', () => {
    const media = btn.closest('.hero__media');
    const v = document.createElement('video');
    Object.assign(v, { src, controls: true, autoplay: true, playsInline: true });
    const poster = media.querySelector('img');
    if (poster) v.poster = poster.currentSrc || poster.src;
    media.querySelectorAll('img, .ly-play').forEach(n => n.remove());
    media.append(v);
    v.focus();
  });
}

// A local booking bar hands the chosen fields to the full form at the close, wherever its dealt place puts it (the
// hero's foot or words column, a band after the hero, the nav's panel, the bar that rides under the nav).
// An action pointing at a booking service keeps its native GET or POST.
function bookingBar(bar) {
  const action = bar.getAttribute('action');
  const target = action?.startsWith('#') ? document.getElementById(action.slice(1)) : null;
  const form = target?.matches('form') ? target : target?.querySelector('form');
  const hero = bar.closest('.hero');
  // outside the hero (a band, the nav's panel, the riding bar) only the hand-over: its own CSS shows its link on phones
  if (!hero) { if (form) handOver(bar, form, action); return; }
  const label = bar.querySelector('button[type="submit"],input[type="submit"],button:not([type])');
  const labelText = label?.textContent.trim() || label?.value || bar.getAttribute('aria-label') || 'Book';
  if (!form) {
    // An independent booking endpoint keeps its original form, fields and submission method.
    // On phones the same form opens in a short band immediately below the hero.
    if (bar.nextElementSibling?.matches('.hero-book-link')) return;
    const home = document.createComment('hero booking form');
    bar.before(home);
    const band = document.createElement('details'), summary = document.createElement('summary');
    band.className = 'booking-band';
    summary.textContent = labelText;
    band.append(summary);
    const phone = matchMedia('(max-width: 639px)');
    const placeForm = () => {
      if (phone.matches) { hero.after(band); band.append(bar); }
      else { home.after(bar); band.remove(); }
    };
    placeForm();
    phone.addEventListener('change', placeForm);
    return;
  }
  let link = [...hero.querySelectorAll('a[href]')].find(a => a.getAttribute('href') === action);
  if (!link) {
    link = document.createElement('a');
    link.className = 'btn btn--primary hero-book-link';
    link.href = action;
    link.textContent = labelText;
    bar.after(link);
  }
  bar.dataset.phoneLink = '';
  handOver(bar, form, action);
}
function handOver(bar, form, action) {
  bar.addEventListener('submit', event => {
    event.preventDefault();
    for (const [name, value] of new FormData(bar)) {
      const field = form.elements.namedItem(name);
      if (!field || typeof value !== 'string' || !('value' in field)) continue;
      field.value = value;
      const control = field instanceof RadioNodeList ? [...field].find(input => input.checked) : field;
      control?.dispatchEvent(new Event('input', { bubbles: true }));
      control?.dispatchEvent(new Event('change', { bubbles: true }));
    }
    bar.closest('details.nav-book')?.removeAttribute('open');   // the nav's panel closes on the way to the form
    location.hash = action;
    const next = Array.from(form.elements).find(field => field.willValidate && !field.validity.valid);
    (next || form.querySelector('[type="submit"]'))?.focus();
  });
}

// the world hero's focus: a viewBox with the hero's own shape, round the drawing's subject, inside the drawing
// the booking bar that rides under the nav (main > .book-ride, deal.mjs "ride") steps aside while the visitor reads on:
// scrolling down it slides up behind the nav, scrolling back up toward the action it returns; right after the hero it
// stands in its place. A bar riding over running text is what the gate's bar-covers fails (r13 osteria at 1440).
function ride(bar) {
  const hero = bar.previousElementSibling;
  if (!hero) return;
  let last = scrollY, raf = 0;
  const update = () => {
    raf = 0;
    const cs = getComputedStyle(bar), y = scrollY;
    const stuck = cs.position === 'sticky' && hero.getBoundingClientRect().bottom <= (parseFloat(cs.top) || 0) + 1;
    if (!stuck) bar.removeAttribute('data-ride');
    else if (y > last + 2) bar.dataset.ride = 'away';
    else if (y < last - 2) bar.dataset.ride = 'back';
    last = y;
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  update();
}
function worldFocus(svg) {
  const [fx, fy] = (svg.getAttribute('data-focus') || '').trim().split(/[\s,]+/).map(Number);
  const vb = (svg.dataset.viewBox || svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
  if (!(fx >= 0 && fx <= 1 && fy >= 0 && fy <= 1) || vb.length !== 4 || vb.some((v) => !Number.isFinite(v)) || vb[2] <= 0 || vb[3] <= 0) return;
  svg.dataset.viewBox = vb.join(' ');
  const fit = () => {
    const r = svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const [x0, y0, w0, h0] = vb, box = r.width / r.height;
    const w = Math.min(w0, h0 * box), h = Math.min(h0, w0 / box);
    const x = Math.min(Math.max(x0 + fx * w0 - w / 2, x0), x0 + w0 - w), y = Math.min(Math.max(y0 + fy * h0 - h / 2, y0), y0 + h0 - h);
    svg.setAttribute('viewBox', [x, y, w, h].map((v) => +v.toFixed(3)).join(' '));
  };
  fit();
  if (typeof ResizeObserver === 'function') new ResizeObserver(fit).observe(svg); else addEventListener('resize', fit);
}

function init() {
  document.querySelectorAll('.hero[data-view="world"] > svg.hero__bg[data-focus]').forEach(worldFocus);
  const title = document.querySelector('.hero--place h1');
  if (title) title.toggleAttribute('data-long-title', title.textContent.trim().split(/\s+/).length >= 7);
  document.querySelectorAll('form.hero-book').forEach(bookingBar);
  document.querySelectorAll('main > .book-ride').forEach(ride);

  document.querySelectorAll('h1[data-ly-letters]').forEach(letters);
  document.querySelectorAll('h1.ly-letters').forEach(lockLines);
  document.querySelectorAll('.ly-collage').forEach(collage);
  document.querySelectorAll('[data-ly-steps]').forEach(steps);
  document.querySelectorAll('.ly-spot').forEach(spot);
  document.querySelectorAll('.ly-play').forEach(film);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
else init();

export default { init };
