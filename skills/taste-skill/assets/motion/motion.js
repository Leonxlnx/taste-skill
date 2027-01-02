/* Optional entrances, one section fade and feedback for interactive controls. */
const html = document.documentElement;
const reducedQ = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => reducedQ.matches;
const shot = () => /HeadlessChrome/.test(navigator.userAgent) && html.dataset.motion !== 'live' && window[Symbol.for('taste.visit.motion')] !== true;
const jump = (el, on) => { el.classList.toggle('is-jump', on); };

/* ---------------------------------------------------------------- nav */
function nav() {
  const bar = document.querySelector('.nav');
  const links = bar?.querySelector('.nav__links');
  if (!links || bar.dataset.mNav) return;
  bar.dataset.mNav = '1';   // no pill under the words (ST-08, ST-11): system.css draws their underline

  const phone = matchMedia('(max-width: 1023px)');
  const syncSheet = () => { links.inert = phone.matches && !bar.classList.contains('is-open'); };
  syncSheet();
  new MutationObserver(syncSheet).observe(bar, { attributes: true, attributeFilter: ['class'] });
  phone.addEventListener('change', syncSheet);
  // one menu open: the next word swaps the panel at once (figma.com); leaving the bar closes softly
  let t = 0;
  bar.querySelectorAll('.nav__item').forEach(item => {
    const has = !!item.querySelector('.nav__menu');
    item.addEventListener('pointerenter', () => {
      clearTimeout(t);
      // 150ms: the panel has started to show (motion.css lets it finish its own fade)
      if (has) t = setTimeout(() => bar.classList.add('m-menu-open'), 150);
      else bar.classList.remove('m-menu-open');
    });
  });
  bar.addEventListener('pointerleave', () => { clearTimeout(t); bar.classList.remove('m-menu-open'); });
}

/* ---------------------------------------------------------------- tabs */
function tabs() {
  document.querySelectorAll('.tabs[role="tablist"], [role="tablist"].m-tabs').forEach(list => {
    if (!list.querySelector('[role="tab"]') || list.querySelector(':scope > .m-tab-ind')) return;
    const panels = [...list.querySelectorAll('[aria-controls]')].flatMap(tab =>
      tab.getAttribute('aria-controls').split(/\s+/).map(id => document.getElementById(id)).filter(Boolean));
    const panelParents = new Set(panels.map(panel => panel.parentElement));
    for (const parent of panelParents) {
      if ([...parent.children].every(el => panels.includes(el)) && getComputedStyle(parent).display === 'block') parent.classList.add('m-tab-stack');
    }
    const fades = new MutationObserver(records => {
      for (const { target } of records) {
        if (target.hidden) continue;
        for (const animation of target.getAnimations()) {
          if (animation.constructor.name !== 'Animation' || !animation.effect?.getKeyframes().every(k => 'opacity' in k)) continue;
          animation.effect.updateTiming({ duration: reduced() ? 120 : 180 });
        }
      }
    });
    panels.forEach(panel => fades.observe(panel, { attributes: true, attributeFilter: ['hidden'] }));
    const ind = document.createElement('span');
    ind.className = 'm-tab-ind';
    ind.setAttribute('aria-hidden', 'true');
    list.prepend(ind);
    list.classList.add('m-has-ind');
    let instant = true, at = null;
    const set = (b, sx = 1, sy = 1) => {
      ind.style.setProperty('--x', `${b.x}px`); ind.style.setProperty('--y', `${b.y}px`);
      ind.style.setProperty('--w', `${b.w}px`); ind.style.setProperty('--h', `${b.h}px`);
      ind.style.setProperty('--sx', String(sx)); ind.style.setProperty('--sy', String(sy));
    };
    // the pill travels by transform only: it takes the new tab's size at once, is drawn scaled to the
    // old tab's size at the old place, and settles to scale 1 at the new place (motion.css)
    const place = () => {
      const sel = list.querySelector('[role="tab"][aria-selected="true"]');
      if (!sel) { ind.style.opacity = '0'; return; }
      ind.style.opacity = '';
      const to = { x: sel.offsetLeft, y: sel.offsetTop, w: sel.offsetWidth, h: sel.offsetHeight };
      if (instant || reduced() || !at || !to.w || !to.h) { jump(ind, true); set(to); ind.getBoundingClientRect(); jump(ind, false); }
      else {
        jump(ind, true);
        set({ ...to, x: at.x, y: at.y }, at.w / to.w, at.h / to.h);
        ind.getBoundingClientRect();
        jump(ind, false);
        set(to);
      }
      at = to;
      instant = false;
    };
    place();
    new MutationObserver(place).observe(list, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    new ResizeObserver(() => { instant = true; place(); }).observe(list);
    document.fonts?.ready.then(() => { instant = true; place(); });
  });
}

/* ---------------------------------------------------------------- numbers */
// the first number in the element's text: "8,402", "4.2", "64%", "EUR 1.200", "12k"
// separators: . , and the no-break spaces (U+00A0, U+202F); a plain space ends the number ("12 4 h" is 12)
const NUM = /\d+(?:[.,\u00A0\u202F]\d+)*/;
function parse(text) {
  const m = text.match(NUM);
  if (!m) return null;
  const raw = m[0];
  const seps = raw.match(/[^\d]/g) || [];
  let dec = '', group = '', decimals = 0;
  const lastSep = raw.search(/[^\d](?=\d+$)/);
  if (lastSep >= 0) {
    const tail = raw.length - lastSep - 1;
    // a last separator before exactly three digits groups thousands; otherwise it is the decimal point
    if (tail === 3 && !(seps.length === 1 && raw[lastSep] === '.' && /^0/.test(raw))) group = raw[lastSep];
    else { dec = raw[lastSep]; decimals = tail; group = seps.length > 1 ? seps[0] : ''; }
  }
  const intPart = dec ? raw.slice(0, lastSep) : raw;
  const value = parseFloat(intPart.replace(/[^\d]/g, '') + (dec ? '.' + raw.slice(lastSep + 1) : ''));
  return { index: m.index, raw, value, dec, group, decimals };
}
function format(v, p) {
  let [i, d] = v.toFixed(p.decimals).split('.');
  if (p.group) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, p.group);
  return d ? i + p.dec + d : i;
}
// the web fonts, or 3 s at most: a number measured in the fallback font comes out narrower
const fontsIn = () => Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise(r => setTimeout(r, 3000))]);
function counts(root) {
  const els = [...root.querySelectorAll('[data-m-count]')].filter(el => !el.__mCount);
  if (!els.length || reduced() || shot()) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.__mCount?.hit(); }), { threshold: 0.6 });
  const ro = new ResizeObserver(es => es.forEach(e => e.target.__mCount?.arm()));
  const items = [];
  els.forEach(el => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node, p;
    while ((node = walk.nextNode()) && !(p = parse(node.data))) { /* next */ }
    if (!node || !p) return;
    // the number gets its own span, as wide as the final number and right-aligned, so nothing beside it
    // moves. Until it is measured it shows its own text, never a 0
    const after = node.splitText(p.index);
    after.splitText(p.raw.length);
    const span = document.createElement('span');
    span.className = 'm-count__n';
    span.style.display = 'inline-block';
    span.style.textAlign = 'right';
    span.textContent = p.raw;
    after.replaceWith(span);
    // data-m-count="<final value>" (optional; the checker reads it as the number the count rests on, which the HTML
    // writes too) and data-m-count-ms="<ms>" for how long it counts (r10 Pebble: this read data-m-count as the duration)
    const to = parse(el.dataset.mCount || '');
    const value = to ? to.value : p.value, end = to && to.value !== p.value ? format(to.value, p) : p.raw;
    const ms = +el.dataset.mCountMs || 400;
    let state = 'wait', timer = 0;          // wait (own text) -> armed (0, width held) -> run -> done
    const stop = () => { clearTimeout(timer); io.unobserve(el); ro.unobserve(el); };
    const onScreen = () => {
      const r = span.getBoundingClientRect();
      return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && document.visibilityState === 'visible';
    };
    // the safety net: a stat on screen for 6 s that the observer never reported shows its own text
    const watch = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (state !== 'armed') return;
        if (onScreen()) { state = 'done'; stop(); span.textContent = end; } else watch();
      }, 6000);
    };
    const ctl = {
      /** measure the final number in the page's font and hold its width; false while it has none (hidden) */
      arm() {
        if (state === 'run' || state === 'done') return false;
        span.textContent = end;
        span.style.minWidth = '';
        const w = span.getBoundingClientRect().width;
        if (!w) { state = 'wait'; clearTimeout(timer); return false; }
        span.style.minWidth = `${w}px`;

        if (state !== 'armed') { state = 'armed'; watch(); }
        return true;
      },
      /** print: stop waiting and show the written number */
      show() { if (state === 'done') return; state = 'done'; stop(); span.textContent = end; },
      /** first seen: measure again (a font or a tab that changed since), then tick once */
      hit() {
        if (state === 'run' || state === 'done' || !ctl.arm()) return;
        state = 'run';
        stop();
        const t0 = performance.now();
        const step = now => {
          if (state !== 'run') return;
          const k = reduced() ? 1 : Math.min(1, (now - t0) / ms);
          span.textContent = k < 1 ? format(value * (1 - Math.pow(1 - k, 4)), p) : end;
          if (k < 1) requestAnimationFrame(step); else state = 'done';
        };
        requestAnimationFrame(step);
      },
    };
    el.__mCount = ctl;
    items.push(el);
  });
  // measured only once the fonts are in; the resize observer measures again when a hidden stat shows
  fontsIn().then(() => items.forEach(el => { el.__mCount.arm(); ro.observe(el); io.observe(el); }));
  // a printed page never scrolls the stats into view: each prints its own number
  addEventListener('beforeprint', () => items.forEach(el => el.__mCount.show()));
}

/* ---------------------------------------------------------------- loops inside cards */
const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4.25" y="3.25" width="2.75" height="9.5" rx="0.9"/><rect x="9" y="3.25" width="2.75" height="9.5" rx="0.9"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.25 3.7v8.6c0 .62.68 1 1.2.66l6.5-4.3c.47-.31.47-1 0-1.32l-6.5-4.3c-.52-.34-1.2.04-1.2.66Z"/></svg>';
const boxOf = el => el.closest('.panel__screen, .panel, .frame, .hero__window, [data-media-frame], figure');
const invalidLoop = el => !boxOf(el) || el.matches('.card, .tile, [data-fx]') || el.closest('h1,h2,h3,h4,h5,h6');
const hostOf = el => el.closest('.card, .tile, .menu-card, a') || boxOf(el);

function restart(loop) {
  if (reduced() || loop.classList.contains('is-m-paused')) return;
  // the page's keyframe loops only: a hover transition in the panel (the pause button's) is no cycle.
  // ui.js fragments in the card restart by themselves
  const anims = loop.getAnimations({ subtree: true }).filter(a => typeof CSSAnimation === 'function' && a instanceof CSSAnimation);
  if (!anims.length) return;
  const dur = a => Number(a.effect?.getComputedTiming().duration) || 0;
  const main = anims.reduce((m, a) => (dur(a) > dur(m) ? a : m));
  const d = dur(main), t = Number(main.currentTime) || 0;
  // restart only when the cycle is past its first quarter, so a quick in-and-out never stutters
  if (!d || (t % d) / d > 0.25) anims.forEach(a => { a.currentTime = 0; });
}
function setPaused(box, paused) {
  box.querySelectorAll('[data-m-loop]').forEach(l => l.classList.toggle('is-m-paused', paused));
  if (box.matches('[data-m-loop]')) box.classList.toggle('is-m-paused', paused);
}
function pauseButton(loop) {
  const box = boxOf(loop);
  if (box.querySelector(':scope > .loop-pause')) return;   // ui.js or the page put one there: it is shared
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'loop-pause m-own';
  const show = paused => {
    btn.innerHTML = paused ? ICON_PLAY : ICON_PAUSE;
    btn.setAttribute('aria-label', `${paused ? 'Play' : 'Pause'} animation`);
    btn.title = btn.getAttribute('aria-label');
    btn.classList.toggle('is-paused', paused);
  };
  show(false);
  if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  box.append(btn);
  btn.__show = show;
}
function loops() {
  const els = [...document.querySelectorAll('[data-m-loop]')].filter(el => !el.__mLoop);
  if (!els.length) return;
  for (const el of els.filter(invalidLoop)) {
    el.__mLoop = true;
    el.classList.add('is-m-paused');
  }
  if (reduced() || matchMedia('(max-width: 639px)').matches) return;   // motion.css holds them on their finished picture
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-m-off', !e.isIntersecting)), { rootMargin: '48px' });
  els.filter(el => !el.__mLoop).forEach(el => {
    el.__mLoop = true;
    io.observe(el);
    pauseButton(el);
    hostOf(el).addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') restart(el); });   // a mouse or pen, never a tap
    hostOf(el).addEventListener('focusin', e => { if (!e.target.closest('.loop-pause')) restart(el); });
  });
}
// one listener for every pause button: its own (m-own) toggles; a ui.js one is mirrored after ui.js ran
document.addEventListener('click', e => {
  const btn = e.target.closest('.loop-pause');
  if (!btn) return;
  const box = btn.parentElement;
  if (btn.classList.contains('m-own')) {
    const paused = !btn.classList.contains('is-paused');
    btn.__show(paused);
    setPaused(box, paused);
    box.querySelectorAll('[data-ui]').forEach(r => { try { paused ? r.__ui?.pause() : r.__ui?.resume(); } catch { /* none */ } });
  } else setPaused(box, btn.classList.contains('is-paused'));
});

/* ---------------------------------------------------------------- switches */
document.addEventListener('click', e => {
  const sw = e.target.closest('.m-switch');
  if (!sw || e.defaultPrevented) return;
  sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
});

/* The hero's media: the picture, window or stage an entrance treats as one part (the layout heroes' own names after
   the kit's: news-front's lead picture, editorial's study photograph, index-first's grid, live-demo's board). The
   heroes that move their own picture on load (centred-scatter, tile-arc, horizontal-reel, map-ground, number-led)
   name none, so the entrance moves their words and leaves the picture to its own motion. */
const ENTER_MEDIA = '[data-enter-media], .hero__bg, .hero__media, .hero__stage, .hero__art, .hero__window, .hero-visual, .ly-collage, .nf-lead-pic, .study-photo, .ix-grid, .ld-board';
const ease = () => getComputedStyle(html).getPropertyValue('--m-ease').trim() || 'cubic-bezier(.4, 0, .2, 1)';
const time = name => parseFloat(getComputedStyle(html).getPropertyValue(name)) || 0;

function reveals() {
  const block = document.querySelector('main section[data-reveal="fade"], main section [data-reveal="fade"]');
  if (!block || block.dataset.mRvDone || reduced() || shot() || !window.IntersectionObserver) return;
  block.dataset.mRvDone = '1';
  if (block.closest('[data-still], .hero, [data-moment], [data-big-scene]') ||
      block.matches('h1,h2,h3,img,picture,video,figure,li,article.card,.card,.tile') ||
      block.getBoundingClientRect().top < innerHeight) return;
  const bounds = block.getBoundingClientRect();
  if (!bounds.height || bounds.height / 3 > innerHeight || block.matches(':target, :focus-within')) return;
  const observer = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting && e.intersectionRatio >= 1/3)) finish(true);
  }, { threshold: 1/3 });
  // Only hide a reachable block below the fold after its observer is ready.
  function finish(animate = false) {
    observer.disconnect();
    block.classList.remove('m-reveal-wait');
    block.removeEventListener('focusin', show);
    removeEventListener('beforeprint', show);
    removeEventListener('resize', resize);
    removeEventListener('scroll', checkScroll);
    clearTimeout(fallback);
    reducedQ.removeEventListener('change', show);
    if (animate === true && !reduced() && !block.matches(':focus-within')) {
      block.animate([{ opacity: 0 }, { opacity: 1 }], { duration: time('--m-reveal'), easing: ease() });
    }
  }
  let fallback = 0;
  function checkScroll() {
    clearTimeout(fallback);
    fallback = setTimeout(() => {
      const r = block.getBoundingClientRect();
      if (Math.min(r.bottom, innerHeight) - Math.max(0, r.top) >= r.height / 3) show();
    }, 420);
  }
  function show() { finish(); }
  function resize() { if (block.getBoundingClientRect().height / 3 > innerHeight) show(); }
  addEventListener('scroll', checkScroll, { passive: true });
  block.addEventListener('focusin', show);
  addEventListener('beforeprint', show);
  addEventListener('resize', resize);
  reducedQ.addEventListener('change', show);
  observer.observe(block);
  block.classList.add('m-reveal-wait');
}

/* ---------------------------------------------------------------- swatches that change the photograph */
// [data-m-swatches="<img selector>"] holds buttons with data-src and data-alt.
// The visible photo, its accessible name and its selection change together.
const photoLoads = new WeakMap();
function swatches() {
  document.querySelectorAll('[data-m-swatches]').forEach(group => {
    if (group.__mSw) return;
    group.__mSw = 1;
    group.addEventListener('click', e => {
      const button = e.target.closest('[data-src]');
      if (!button?.dataset.src || button.closest('[data-m-swatches]') !== group) return;
      const target = group.dataset.mSwatches.trim();
      let img;
      if (target) {
        try { img = document.querySelector(target); } catch { return; }
      } else img = group.closest('section, article, .card')?.querySelector('img');
      if (img instanceof HTMLImageElement) swapPhoto(img, button, group);
    });
  });
}
async function swapPhoto(img, button, group) {
  // Cancel even when the visitor returns to the photo still on screen.
  photoLoads.get(img)?.();
  const { src, alt } = button.dataset;
  const error = group.querySelector('[data-m-swatch-error]');
  if (error) error.hidden = true;
  function show() {
    if (img.getAttribute('src') !== src) {
      img.removeAttribute('srcset');
      img.src = src;
    }
    if (alt !== undefined) img.alt = alt;
    for (const b of group.querySelectorAll('[data-src]')) {
      if (b.closest('[data-m-swatches]') === group) b.setAttribute('aria-pressed', String(b === button));
    }
  }
  if (img.getAttribute('src') === src && img.naturalWidth) return show();

  const over = new Image();
  let flight, restore;
  const active = () => photoLoads.get(img) === cancel;
  function cancel() {
    photoLoads.delete(img);
    group.removeAttribute('aria-busy');
    flight?.cancel();
    over.remove();
    restore?.();
  }
  photoLoads.set(img, cancel);
  group.setAttribute('aria-busy', 'true');
  try {
    const loaded = !over.decode && new Promise((resolve, reject) => {
      over.onload = resolve;
      over.onerror = reject;
    });
    over.src = src;
    await (loaded || over.decode());
    if (!active() || !img.isConnected || !group.contains(button)) return;
    const box = img.parentElement;
    const duration = time('--m-state');
    if (!reduced() && box && img.offsetWidth && duration > 0 && over.animate) {
      if (getComputedStyle(box).position === 'static') {
        const original = box.style.position;
        box.style.position = 'relative';
        restore = () => { if (box.style.position === 'relative') box.style.position = original; };
      }
      const style = getComputedStyle(img);
      over.alt = '';
      over.setAttribute('aria-hidden', 'true');
      Object.assign(over.style, {
        position: 'absolute', left: img.offsetLeft + 'px', top: img.offsetTop + 'px',
        width: img.offsetWidth + 'px', height: img.offsetHeight + 'px', margin: '0',
        pointerEvents: 'none', objectFit: style.objectFit, objectPosition: style.objectPosition,
        borderRadius: style.borderRadius
      });
      box.append(over);
      flight = over.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: ease() });
      await flight.finished;
      if (!active() || !img.isConnected || !group.contains(button)) return;
    }
    show();
    if (flight && img.decode) await img.decode().catch(() => {});
  } catch {
    if (active() && error) error.hidden = false;
  } finally {
    if (active()) cancel();
  }
}

/* ---------------------------------------------------------------- open now */
// system.js writes the open-now line; while it says "Open now" the line wears a dot that sends out a soft ring twice
// the first time it is seen (motion.css)
function openNow() {
  document.querySelectorAll('[data-open-now]').forEach(el => {
    if (el.__mOpen) return;
    el.__mOpen = 1;
    const set = () => el.classList.toggle('m-open', /^open\b/i.test(el.textContent.trim()));
    set();
    new MutationObserver(set).observe(el, { childList: true, characterData: true, subtree: true });
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { el.classList.add('is-seen'); io.disconnect(); } }, { threshold: 1 });
    io.observe(el);
  });
}

/* ---------------------------------------------------------------- small content elements */
const progressItems = new Set();
const drawn = new WeakSet();
const drawing = new Map();
let progressFrame = 0;
function updateProgress() {
  progressFrame = 0;
  for (const el of progressItems) {
    if (!el.isConnected) { progressItems.delete(el); continue; }
    const rect = el.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (innerHeight - rect.top) / (innerHeight + rect.height)));
    const value = progress.toFixed(4);
    if (el.style.getPropertyValue('--p') !== value) el.style.setProperty('--p', value);
  }
}
function queueProgress() {
  if (!progressFrame && progressItems.size) progressFrame = requestAnimationFrame(updateProgress);
}
// data-m-progress="#id": --p follows the visitor's own control instead of the scroll (a signature move driven by a
// slider or a row of buttons, r8). The id names a range or number input or a select (--p is its value between min and
// max, or the chosen option's place), or a group of buttons with data-m-value="0".."1" (the pressed one sets --p and
// carries aria-pressed). It answers at once, never tweened by script: reduced motion and the gate's still shots see the
// control's own state, and with no script the view stays at the CSS fallback var(--p, 1), its complete state.
const controlled = new WeakMap();
const progressWarned = new Set();
function controlValue(src) {
  if (src.matches('select')) return src.options.length > 1 ? src.selectedIndex / (src.options.length - 1) : 1;
  const min = Number.isFinite(parseFloat(src.min)) ? parseFloat(src.min) : 0;
  const max = Number.isFinite(parseFloat(src.max)) ? parseFloat(src.max) : 100;
  const v = parseFloat(src.value);
  return max > min && Number.isFinite(v) ? (v - min) / (max - min) : 1;
}
function bindProgress(el) {
  const ref = el.getAttribute('data-m-progress').trim();
  let src = null;
  try { src = ref.startsWith('#') ? document.querySelector(ref) : null; } catch { src = null; }
  if (!src) {
    if (!progressWarned.has(ref)) { progressWarned.add(ref); console.warn('motion.js: data-m-progress="' + ref + '" names no control on the page (an #id of a range, a select or a group of buttons with data-m-value); left at its CSS fallback'); }
    return;
  }
  const set = v => {
    const value = Math.min(1, Math.max(0, Number(v))).toFixed(4);
    if (el.style.getPropertyValue('--p') !== value) el.style.setProperty('--p', value);
  };
  const old = controlled.get(el);
  if (old && old.src === src) { old.sync(); return; }
  if (old) old.off();
  let sync, off;
  if (src.matches('input, select')) {
    sync = () => set(controlValue(src));
    src.addEventListener('input', sync); src.addEventListener('change', sync);
    off = () => { src.removeEventListener('input', sync); src.removeEventListener('change', sync); };
  } else {
    const buttons = () => src.matches('[data-m-value]') ? [src] : [...src.querySelectorAll('[data-m-value]')];
    sync = () => { const on = buttons().find(b => b.getAttribute('aria-pressed') === 'true'); set(on ? parseFloat(on.dataset.mValue) : 1); };
    const click = event => {
      const b = event.target.closest('[data-m-value]');
      if (!b || !src.contains(b) && b !== src) return;
      for (const x of buttons()) x.setAttribute('aria-pressed', String(x === b));
      set(parseFloat(b.dataset.mValue));
    };
    src.addEventListener('click', click);
    off = () => src.removeEventListener('click', click);
  }
  controlled.set(el, { src, sync, off });
  sync();
}
const lineObserver = typeof IntersectionObserver === 'function' && new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const line = entry.target;
    lineObserver.unobserve(line); drawn.add(line);
    const length = line.pathLength.baseVal.value || line.getTotalLength();
    if (!length || reduced()) continue;
    const animation = line.animate([
      { strokeDasharray: String(length), strokeDashoffset: String(length) },
      { strokeDasharray: String(length), strokeDashoffset: '0' },
    ], { duration: time('--m-reveal'), easing: ease() });
    drawing.set(line, animation);
    animation.finished.then(() => drawing.delete(line), () => drawing.delete(line));
  }
});
function contentMotion() {
  const still = reduced() || shot() || html.dataset.motion === 'off';
  removeEventListener('scroll', queueProgress); removeEventListener('resize', queueProgress);
  if (progressFrame) cancelAnimationFrame(progressFrame);
  progressFrame = 0; progressItems.clear();
  for (const el of document.querySelectorAll('[data-m-progress]')) {
    // bound to a control: the visitor's own input moves it, with or without reduced motion
    if (el.getAttribute('data-m-progress').trim()) { bindProgress(el); continue; }
    if (el.getElementsByTagName('*').length > 20) { el.style.removeProperty('--p'); continue; }
    if (still) el.style.setProperty('--p', '1'); else progressItems.add(el);
  }
  if (progressItems.size) {
    addEventListener('scroll', queueProgress, { passive: true });
    addEventListener('resize', queueProgress); updateProgress();
  }
  if (!lineObserver) return;
  if (still) {
    lineObserver.disconnect();
    for (const animation of drawing.values()) animation.cancel();
  }
}
document.addEventListener('click', event => {
  const control = event.target.closest('button, input, select, summary, [role="tab"], [data-m-run]');
  const section = control?.closest('[data-own], [data-media-frame]');
  if (!section || reduced() || html.dataset.motion === 'off') return;
  counts(section);
  for (const line of section.querySelectorAll('path[data-m-draw], polyline[data-m-draw]')) {
    if (!drawn.has(line)) lineObserver?.observe(line);
  }
});
reducedQ.addEventListener('change', contentMotion);

/* ---------------------------------------------------------------- page motion (references/motion.md)
   One runtime for the contract's moves: the hero stagger, reveals as content arrives, the scroll-driven parts and
   hover. Every hidden or moved state is armed under html.m-live, which this script sets only when motion runs
   (no reduced motion, not a still shot, not data-motion="off"); without it every part sits in its finished place. */
// the page's curve: <html data-curve="out | soft | ease"> sets --m-out-ease (motion.css), read once when the page motion starts
let OUT = 'cubic-bezier(.16, 1, .3, 1)';
const SOFT = 'cubic-bezier(.22, 1, .36, 1)';
// travel 16px (the studied reveals: 17px at the median); what arrives together is at most BATCH ms apart in all, so
// nothing waits invisible on a screen the visitor already reads
const SHOW = 800, STAGGER = 75, TRAVEL = 16, BATCH = 240;
const live = () => html.classList.contains('m-live');
const desk = matchMedia('(min-width: 1024px)');

// words wrapped in masks, grouped by the line the browser set them on; restore() puts the heading back as it was
function splitLines(el, open = false) {
  if (el.querySelector('svg, img, .m-w')) return null;
  const own = document.createDocumentFragment();
  own.append(...el.childNodes);
  const copy = own.cloneNode(true);
  const words = [];
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 1) return walk(n);
    if (n.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(part); return; }
      const w = document.createElement('span'), i = document.createElement('span');
      w.className = 'm-w'; i.className = 'm-w__in'; i.textContent = part;
      w.setAttribute('aria-hidden', 'true');
      w.append(i); frag.append(w); words.push(w);
    });
    n.replaceWith(frag);
  });
  walk(copy);
  const label = el.hasAttribute('aria-label');
  if (!label) el.setAttribute('aria-label', own.textContent.replace(/\s+/g, ' ').trim());
  el.classList.add('m-split');
  el.classList.toggle('m-split--open', open);
  el.append(copy);
  const lines = [];
  let top = null;
  words.forEach(w => { const t = w.getBoundingClientRect().top; if (top === null || Math.abs(t - top) > 3) { lines.push([]); top = t; } lines.at(-1).push(w.firstChild); });
  return { lines, restore() { el.replaceChildren(own); el.classList.remove('m-split', 'm-split--open'); if (!label) el.removeAttribute('aria-label'); } };
}
// Finish only animations started by this module. The page can have a player
// or an independent Web Animation on the same element.
const entrances = new Set();
function entrance(el, frames, options) {
  const animation = el.animate(frames, options);
  entrances.add(animation);
  const forget = () => entrances.delete(animation);
  animation.finished.then(forget, forget);
  return animation;
}
// headline lines rise from their masks, one line after the other; resolves when the last has landed
function riseLines(el, delay = 0) {
  const split = splitLines(el);
  if (!split) return { end: delay, done: entrance(el, [{ opacity: 0, translate: `0 ${TRAVEL}px` }, { opacity: 1, translate: '0 0' }], { duration: SHOW, delay, easing: OUT, fill: 'backwards' }).finished };
  const anims = [];
  split.lines.forEach((words, i) => words.forEach(w => anims.push(entrance(w, [{ translate: '0 105%' }, { translate: '0 0' }], { duration: 900, delay: delay + i * 90, easing: OUT, fill: 'backwards' }))));
  const done = Promise.allSettled(anims.map(a => a.finished)).then(() => split.restore());
  return { end: delay + split.lines.length * 90, done };
}
const rise = (el, delay) => entrance(el, [{ opacity: 0, translate: `0 ${TRAVEL}px` }, { opacity: 1, translate: '0 0' }], { duration: SHOW, delay, easing: OUT, fill: 'backwards' });

/* ---------------------------------------------------------------- the hero entrance (references/motion.md)
   <section class="hero" data-enter="...">, one of a dealt deck. Every dealt one moves the picture or window and the
   words, starts with the picture (the largest thing on the screen never comes last), takes every visible part of the
   hero along (a booking bar, a form, a second column, a background layer) and is over in 900 to 1200ms, on the
   page's curve, without a bounce. The picture's move (mediaIn): a photograph settles from 1.07 as it fades in, a
   product window slides up 72px into place, aperture opens it from a window in its middle, unveil uncovers it from
   its lower edge. (2.5.4 fix-25: four of six r13 heroes were a 0.5s fade and one stood still)
     rise             the picture moves; the headline and each block after it rise, 60ms apart
     words            the picture moves; the headline arrives word by word; the lead and actions follow
     stagger          the picture moves; the headline's lines rise from masks, then the blocks after it
     settle           the picture settles from 1.08 over 1200ms, the largest move; the words rise under it
     aperture         the picture opens from a rounded window in its middle; the words rise
     unveil           the picture is uncovered from its lower edge up; the headline rises line by line
     product-at-work  the window slides up into place and its [data-enter-step] parts land one after another
     set-type, line-blocks   the two loud ones
     fade, still      kept for older pages and a template's own entrance, never dealt: fade moves every part
                      together, 600ms, the picture settling from 1.04; still moves nothing */
const HERO_ENTRANCES = ['fade', 'rise', 'words', 'stagger', 'settle', 'aperture', 'unveil', 'product-at-work', 'set-type', 'line-blocks'];
const FADE = [{ opacity: 0 }, { opacity: 1 }];
const RISE = px => [{ opacity: 0, translate: `0 ${px}px` }, { opacity: 1, translate: '0 0' }];
// the id tells the motion audit this is the kit's dealt entrance, which may move a picture or window past a reveal's 16px
const heroAnim = (el, frames, o) => entrance(el, frames, { id: 'kit-hero-entrance', easing: OUT, fill: 'backwards', ...o });
// HERO_RISE: the headline's travel in the entrance (a reveal keeps 16px); the blocks after it rise 20px
const HERO_RISE = 28, BLOCK_RISE = 20;
const painted = el => {
  const c = getComputedStyle(el);
  return c.backgroundImage !== 'none' || c.boxShadow !== 'none' || c.backdropFilter && c.backdropFilter !== 'none' ||
    !/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(c.backgroundColor) || parseFloat(c.borderTopWidth) + parseFloat(c.borderBottomWidth) > 0;
};
// every visible part of the hero, in reading order: the blocks beside the h1 in its column, then what stands beside
// that column on the way up to the hero (a booking bar, a form, a second column), the media, and the boxes (a card or
// panel that holds the headline: it fades as one surface while its words move)
function heroParts(hero, h1) {
  const found = hero.querySelector(ENTER_MEDIA);
  const media = found && !found.contains(h1) ? found : null;
  const seen = el => !/^(script|style|template|link)$/.test(el.localName) && el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
  const blocks = [], boxes = [];
  const take = el => {
    if (el === media || !seen(el)) return;
    if (media && el.contains(media)) { [...el.children].forEach(take); return; }
    blocks.push(el);
  };
  const col = h1.closest('[data-enter-copy]') || h1.parentElement;
  [...col.children].filter(c => c !== h1).forEach(take);
  for (let node = col; node && node !== hero; node = node.parentElement) {
    if (painted(node)) boxes.push(node);
    if (node.parentElement) [...node.parentElement.children].filter(c => c !== node).forEach(take);
  }
  blocks.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  const r = media?.getBoundingClientRect(), t = h1.getBoundingClientRect();
  // the type stands on the picture: a full-bleed photograph under the headline
  const under = !!r && r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top;
  const pic = media?.querySelector('img, video') || null;
  // a product window: the hero's window, a drawn screen, or a frame that is mostly a drawn screen
  const ui = media?.querySelector('[data-ui], .hero__window');
  const win = !!media && (media.matches('.hero__window, [data-ui], [data-window]') || !!ui && area(ui) >= area(media) / 2);
  return { media, blocks, boxes, under, pic, win };
}
// a move from where the template already set the part: its own scale or translate is the end of the move, so nothing
// jumps when the entrance lets go (heroes-a's inset frame crops its phone photograph with scale)
const own = (el, prop) => { const v = getComputedStyle(el)[prop]; return v && v !== 'none' ? v : ''; };
const settleFrames = (el, from) => { const b = parseFloat(own(el, 'scale')) || 1; return [{ scale: String(b * from) }, { scale: String(b) }]; };
const slideFrames = (el, px) => {
  const [x = '0px', y = '0px'] = own(el, 'translate').split(' ').filter(Boolean);
  return [{ opacity: 0, translate: `${x} calc(${y} + ${px}px)` }, { opacity: 1, translate: `${x} ${y}` }];
};
// a hero part rises from its own place: prompt-centre's bar, centred with translate: -50%, jumped sideways at the end
// the picture's move, the first thing of every dealt entrance. how: settle | open (aperture) | unveil. A product window
// slides up into place instead of a settle; a frame that keeps a shape of its own (an arch, a mask) is never clipped,
// it settles; the clips end past the frame's edges, so a shadow is never cut and nothing appears at the end
function mediaIn({ media, pic, win, under }, how = 'settle', from = 1.07) {
  if (!media) return 0;
  const c = getComputedStyle(media);
  const shaped = c.clipPath !== 'none' || c.maskImage && c.maskImage !== 'none' || c.webkitMaskImage && c.webkitMaskImage !== 'none';
  const inner = pic && pic !== media && !(win && !under) ? pic : null;
  if (how === 'open' && !shaped) {
    heroAnim(media, [{ clipPath: 'inset(16% 20% round 20px)' }, { clipPath: 'inset(-48px round 0px)' }], { duration: 900 });
    heroAnim(inner || media, settleFrames(inner || media, 1.05), { duration: 1000 });
    return 1000;
  }
  if (how === 'unveil' && !shaped) {
    heroAnim(media, [{ clipPath: 'inset(100% -48px -48px -48px)' }, { clipPath: 'inset(-48px -48px -48px -48px)' }], { duration: 1000 });
    if (!win) heroAnim(inner || media, settleFrames(inner || media, 1.05), { duration: 1000 });
    return 1000;
  }
  // a window slides up into place; one that lies under the headline (a full-bleed board) settles like a photograph
  // 40px: the studied entrances rise 10 to 50px (26px at the median); a window further off reads as a slide-in
  if (win && !under) { heroAnim(media, slideFrames(media, 40), { duration: 1000 }); return 1000; }
  heroAnim(media, FADE, { duration: 600, easing: SOFT });
  heroAnim(inner || media, settleFrames(inner || media, from), { duration: 1000 });
  return 1000;
}
// the headline's lines rise one after the other, 90ms apart, each fading up half its height (no mask: unveil)
function lineRise(h1, split, delay) {
  const anims = [];
  split.lines.forEach((words, i) => words.forEach(w => anims.push(heroAnim(w, [{ opacity: 0, translate: '0 .5em' }, { opacity: 1, translate: '0 0' }], { duration: 750, delay: delay + Math.min(i, 3) * 90 }))));
  return { anims, end: delay + Math.min(split.lines.length, 3) * 90 + 60 };
}
// an h1 another script reworks (layout.js: a live word, letters, a picture in the line) moves whole
const wholeH1 = h1 => h1.matches('[data-ly-letters], [data-enter-whole]') || !!h1.querySelector('.ly-word, .ly-pic, .ly-mark, svg, img');
function enterHero(hero) {
  const variant = hero.dataset.enter, h1 = hero.querySelector('h1');
  if (!h1 || !HERO_ENTRANCES.includes(variant)) return;
  if (['set-type', 'line-blocks'].includes(variant) && html.dataset.temper !== 'loud') return;
  const P = heroParts(hero, h1);
  const { blocks } = P;
  // the blocks after the headline, 60ms apart; the last one starts 300ms in at the latest, so all is in by 0.9s (the load
  // sequence stays under a second: picture first, then the headline, then the rest in reading order)
  const follow = (start, px = BLOCK_RISE) => blocks.forEach((b, i) => heroAnim(b, slideFrames(b, px), { duration: 600, delay: Math.min(start + i * 60, 300) }));
  P.boxes.forEach(b => heroAnim(b, FADE, { duration: 400, easing: SOFT }));
  if (variant === 'fade') {
    [h1, ...blocks].forEach(el => heroAnim(el, FADE, { duration: 600, easing: SOFT }));
    mediaIn(P, 'settle', 1.04);
    return;
  }
  // the picture moves first, at 0ms; a headline on the picture waits until the picture is mostly there
  const media = mediaIn(P, variant === 'aperture' ? 'open' : variant === 'unveil' ? 'unveil' : 'settle', variant === 'settle' ? 1.06 : 1.05);
  const after = media && (P.under || variant === 'settle') ? 160 : 0;
  if (['rise', 'settle', 'aperture'].includes(variant) || wholeH1(h1)) { heroAnim(h1, slideFrames(h1, HERO_RISE), { duration: 800, delay: after }); follow(after + 80); return; }
  if (variant === 'product-at-work') {
    // the window slides into place; its marked parts (two to four) land one after another once it stands: the product is live
    heroAnim(h1, slideFrames(h1, HERO_RISE), { duration: 800 });
    follow(80);
    const steps = [...hero.querySelectorAll('[data-enter-step]')].slice(0, 6);
    steps.forEach((s, i) => heroAnim(s, slideFrames(s, 10), { duration: 400, delay: 440 + i * Math.min(110, 330 / Math.max(1, steps.length - 1)) }));
    return;
  }
  const split = splitLines(h1, variant === 'words' || variant === 'unveil');
  if (!split) { heroAnim(h1, slideFrames(h1, HERO_RISE), { duration: 800, delay: after }); follow(after + 80); return; }
  let anims = [];
  let end = 0;
  if (variant === 'unveil') ({ anims, end } = lineRise(h1, split, P.under ? 200 : 100));
  else if (variant === 'words') {
    // one word after the other, each fading up a third of its height; the whole headline is in within 450ms + 600ms
    const all = split.lines.flat(), step = Math.min(45, 450 / Math.max(1, all.length - 1));
    all.forEach((w, i) => anims.push(heroAnim(w, [{ opacity: 0, translate: '0 .35em' }, { opacity: 1, translate: '0 0' }], { duration: 600, delay: after + i * step })));
    end = after + 160;
  } else if (variant === 'line-blocks') {
    for (const [i, words] of split.lines.entries()) {
      const first = words[0].parentElement.getBoundingClientRect(), last = words.at(-1).parentElement.getBoundingClientRect(), box = h1.getBoundingClientRect();
      const block = document.createElement('span');
      block.className = 'm-block';
      block.setAttribute('aria-hidden', 'true');
      Object.assign(block.style, { left: first.left - box.left + 'px', top: first.top - box.top + 'px', width: last.right - first.left + 'px', height: first.height + 'px' });
      h1.append(block);
      anims.push(entrance(block, [{ scale: '1 1' }, { scale: '0 1' }], { duration: 300, delay: Math.min(i, 3) * 20, easing: ease(), fill: 'both' }));
    }
    end = 300 + Math.min(split.lines.length - 1, 3) * 20;
  } else {
    // stagger and set-type: the lines rise from their masks, 80ms apart, 800ms each (three lines are in by 1.04s)
    const loud = variant === 'set-type';
    split.lines.forEach((words, i) => words.forEach(w => anims.push(entrance(w, [{ translate: '0 105%' }, { translate: '0 0' }],
      { duration: loud ? 300 : 800, delay: after + Math.min(i, 3) * (loud ? 20 : 80), easing: loud ? ease() : OUT, fill: 'backwards' }))));
    end = after + (loud ? 300 + Math.min(split.lines.length - 1, 3) * 20 : Math.min(split.lines.length, 3) * 80 + 40);
  }
  Promise.allSettled(anims.map(a => a.finished)).then(() => split.restore());
  follow(end);
}

/* reveals: data-reveal="heading" (a section heading, the way the page's data-heading-reveal says), "lines", "words",
   "chars" or "blur" (a heading or statement), "up" (one block), "stagger" (its children), "clip" or "scale" (a picture
   frame), "count" (a number). Armed only below the fold; what arrives together goes in reading order, 75ms apart */
function armCount(el) {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node, p;
  while ((node = walk.nextNode()) && !(p = parse(node.data))) { /* next */ }
  if (!node || !p) return null;
  const after = node.splitText(p.index);
  after.splitText(p.raw.length);
  const span = document.createElement('span');
  span.className = 'm-count__n';
  span.textContent = p.raw;
  after.replaceWith(span);
  span.style.minWidth = span.getBoundingClientRect().width + 'px';
  span.textContent = format(0, p);
  return { run(delay) {
    const t0 = performance.now() + delay, ms = +el.dataset.mCountMs || 1400;
    const step = now => {
      const k = !live() ? 1 : Math.max(0, Math.min(1, (now - t0) / ms));
      span.textContent = k < 1 ? format(p.value * (1 - Math.pow(1 - k, 4)), p) : p.raw;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, show() { span.textContent = p.raw; } };
}
// a section heading says data-reveal="heading" and the page decides once how its headings arrive:
// <html data-heading-reveal="lines | words | blur | fade | none">, dealt by the plan. A copied kit section no longer
// decides the look; a page without the attribute gets the plain fade-up
const HEADING_REVEALS = ['lines', 'words', 'blur', 'fade', 'none'];
// a picture move is the plan's one motion idea or nothing (clean-1 item 1, r20: clip wipes, scale-ins and parallax dealt
// for variety read as random): data-reveal="clip" or "scale" and data-scroll="parallax" or "drift" play only on an
// element marked data-move (the dealt move, references/motion.md) or inside one; every other picture takes the quiet fade
const named = el => !!el.closest('[data-move]');
const PICTURE_MOVES = ['clip', 'scale'];
const kindOf = el => {
  const k = el.dataset.reveal !== 'heading' ? el.dataset.reveal : HEADING_REVEALS.includes(html.dataset.headingReveal) ? html.dataset.headingReveal : 'fade';
  return PICTURE_MOVES.includes(k) && !named(el) ? 'picture' : k;
};
// words (or letters) arrive one after the other, each fading up a third of its height; all are on their way within 400ms
function riseWords(el, delay, chars) {
  const split = splitLines(el, true);
  if (!split) { rise(el, delay); return; }
  let parts = split.lines.flat();
  if (chars && el.textContent.length <= 60) parts = parts.flatMap(w => {
    const cs = [...w.textContent].map(c => { const s = document.createElement('span'); s.className = 'm-c'; s.textContent = c; return s; });
    w.replaceChildren(...cs);
    return cs;
  });
  const step = Math.min(chars ? 22 : 45, 400 / Math.max(1, parts.length - 1));
  const anims = parts.map((p, i) => entrance(p, [{ opacity: 0, translate: '0 .35em' }, { opacity: 1, translate: '0 0' }], { duration: 600, delay: delay + i * step, easing: OUT, fill: 'backwards' }));
  Promise.allSettled(anims.map(a => a.finished)).then(() => split.restore());
}
let revealIO = null;
const armed = new Set();
// every picture appears quietly (clean-1 item 1): a picture or product window that reveals fades in with a 14px rise,
// 600ms, once, on an ease-out; no clip, no scale. <html data-picture-reveal="fade"> (or none) is that default; the older
// larger reveals stay only by name: "rise", 40px as it settles from .97; "clip", uncovered from its lower edge up, the
// photograph inside settling from 1.06 where its frame crops it. A picture is an img, video, canvas or drawn screen
// ([data-ui]), or a block one of them fills (55% of it)
const PICTURE_REVEALS = ['rise', 'clip'];
const QUIET = 'cubic-bezier(.25, 1, .5, 1)', QUIET_MS = 600, QUIET_RISE = 14;
const area = el => { const r = el.getBoundingClientRect(); return r.width * r.height; };
function isPicture(el) {
  if (el.matches('img, video, picture, canvas, [data-ui]')) return true;
  const a = area(el);
  if (!a || el.getBoundingClientRect().height < 140) return false;
  return [...el.querySelectorAll('img, video, canvas, [data-ui]')].some(p => area(p) >= a * .55);
}
function revealPicture(el, delay) {
  const how = PICTURE_REVEALS.includes(html.dataset.pictureReveal) ? html.dataset.pictureReveal : 'fade';
  const [x = '0px', y = '0px'] = own(el, 'translate').split(' ').filter(Boolean), b = parseFloat(own(el, 'scale')) || 1;
  if (how === 'fade') {
    entrance(el, [{ opacity: 0, translate: `${x} calc(${y} + ${QUIET_RISE}px)` }, { opacity: 1, translate: `${x} ${y}` }],
      { id: 'kit-picture-reveal', duration: QUIET_MS, delay, easing: QUIET, fill: 'backwards' });
    return;
  }
  if (how === 'clip' && getComputedStyle(el).clipPath === 'none') {
    entrance(el, [{ clipPath: 'inset(100% -40px -40px -40px)' }, { clipPath: 'inset(-40px -40px -40px -40px)' }], { id: 'kit-picture-reveal', duration: 1000, delay, easing: OUT, fill: 'backwards' });
    const pic = el.matches('img, video') ? null : el.querySelector('img, video');
    const crops = pic && pic.parentElement && getComputedStyle(pic.parentElement).overflowX !== 'visible';
    if (crops) entrance(pic, settleFrames(pic, 1.06), { id: 'kit-picture-reveal', duration: 1200, delay, easing: OUT, fill: 'backwards' });
    return;
  }
  entrance(el, [{ opacity: 0, translate: `${x} calc(${y} + 40px)`, scale: String(b * .97) }, { opacity: 1, translate: `${x} ${y}`, scale: String(b) }],
    { id: 'kit-picture-reveal', duration: 1000, delay, easing: OUT, fill: 'backwards' });
}
const riseOrPicture = (el, delay) => (isPicture(el) ? revealPicture(el, delay) : rise(el, delay));
function play(el, delay) {
  const kind = kindOf(el);
  el.classList.add('is-in');
  if (kind === 'words' || kind === 'chars') { riseWords(el, delay, kind === 'chars'); return delay + 160; }
  if (kind === 'blur') { entrance(el, [{ opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 700, delay, easing: SOFT, fill: 'backwards' }); return delay + STAGGER; }
  if (kind === 'fade') { entrance(el, RISE(14), { duration: 700, delay, easing: SOFT, fill: 'backwards' }); return delay + STAGGER; }
  if (kind === 'lines') return riseLines(el, delay).end + 120;
  if (kind === 'picture') { revealPicture(el, delay); return delay + STAGGER; }
  if (kind === 'stagger') { [...el.children].forEach((c, i) => riseOrPicture(c, delay + Math.min(i * STAGGER, BATCH))); return delay + el.children.length * STAGGER; }
  if (kind === 'scale') {
    const pic = el.querySelector('img, video, picture') || el;
    entrance(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay, easing: SOFT, fill: 'backwards' });
    entrance(pic, [{ scale: 1.12 }, { scale: 1 }], { duration: 1200, delay, easing: OUT, fill: 'backwards' });
    return delay + STAGGER;
  }
  if (kind === 'clip') {
    // a cover in the ground's colour draws up off the picture (transform only) while the picture settles from 1.1
    // (no settle on a frame the scroll already moves: one move on one element)
    const pic = el.hasAttribute('data-scroll') ? null : el.querySelector('img, video, picture');
    entrance(el, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], { pseudoElement: '::after', duration: 900, delay, easing: OUT, fill: 'backwards' });
    if (pic) entrance(pic, [{ scale: 1.1 }, { scale: 1 }], { duration: 1200, delay, easing: OUT, fill: 'backwards' });
    return delay + STAGGER;
  }
  if (kind === 'count') { el.__mCountRun?.run(delay); if (!el.hasAttribute('data-scroll')) rise(el, delay); return delay + STAGGER; }
  riseOrPicture(el, delay);
  return delay + STAGGER;
}
function revealAll() {
  for (const el of armed) { el.classList.add('is-in'); el.__mCountRun?.show(); }
  armed.clear();
  revealIO?.disconnect();
}
function reveals2() {
  const els = [...document.querySelectorAll('[data-reveal]:not([data-reveal="fade"])')].filter(el => !el.__mRv && !el.closest('.hero[data-enter]:not([data-enter="still"], [data-enter="off"], [data-enter=""])'));
  if (!els.length) return;
  if (!live() || !window.IntersectionObserver) { els.forEach(el => { el.__mRv = 1; el.classList.add('is-in'); }); return; }
  revealIO ||= new IntersectionObserver(entries => {
    let delay = 0;
    entries.filter(e => e.isIntersecting).map(e => e.target)
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      .forEach(el => { revealIO.unobserve(el); armed.delete(el); delay = Math.min(play(el, delay), BATCH); });
  }, { rootMargin: '0px 0px -10% 0px' });
  for (const el of els) {
    el.__mRv = 1;
    // the page's headings stand (data-heading-reveal="none"): only the content under them moves
    if (kindOf(el) === 'none') { el.classList.add('is-in'); continue; }
    // one move on one element: a block the scroll already moves takes no rise or scale on top (a clip cover and a
    // count stay), and nothing reveals inside a block that itself rises or staggers (the travel would add up)
    const outer = el.parentElement?.closest('[data-reveal="up"], [data-reveal="stagger"]');
    const scrolls = el.hasAttribute('data-scroll') && !(QUIET_SCROLL.includes(el.dataset.scroll) && !named(el));
    if ((scrolls && !['clip', 'count'].includes(kindOf(el))) || (outer && !outer.closest('.hero'))) { el.classList.add('is-in'); continue; }
    // already on the first screen when the script runs: it stays as the visitor first saw it
    if (el.getBoundingClientRect().top < innerHeight * .9) { el.classList.add('is-in'); continue; }
    if (el.dataset.reveal === 'count') el.__mCountRun = armCount(el);
    el.classList.add('m-rv');
    if (kindOf(el) === 'clip') el.classList.add('m-rv-clip');
    armed.add(el);
    revealIO.observe(el);
  }
}

/* scroll-driven parts: data-scroll="scrub | parallax | grow | pan | stack | steps | marquee | turn | line | gap | open |
   wipe | sequence". All but stack, steps, marquee and turn read --m-p (0 to 1) from a CSS view timeline where the
   browser has one, else from one rAF loop */
const nativeScroll = typeof CSS !== 'undefined' && CSS.supports?.('animation-timeline: view()');
const progressParts = new Set();
let scrollFrame = 0;
/* a move inside a pinned stage (gate-41 item 4, r20 Saal 4: a media-scale move on a pinned chapter's stage never
   moved). While a stage is held its own pass through the screen stands still, so a part inside a [data-ar-track] or
   under a sticky box (the part itself sticky included) reads the pass of the track that holds it: the sticky box's
   parent. Ranges on a track of height h: cover the whole pass (h + one screen), contain the hold, enter the arrival
   and the first held screen (two screens), exit the last held screen and the leaving. These parts run on the rAF loop
   (m-pin-p: motion.css takes them off the view timeline); where nothing holds them (a phone, reduced motion, the
   architecture's stack) they read their own pass as before. */
const PIN_KINDS = new Set(['scrub', 'parallax', 'grow', 'words', 'line', 'gap', 'open', 'wipe', 'drift', 'settle', 'draw']);
const pinCache = new Map();
function pinTrack(el) {
  if (pinCache.has(el)) return pinCache.get(el);
  let track = null;
  for (let a = el; a && a !== document.body && a !== html; a = a.parentElement) if (getComputedStyle(a).position === 'sticky') { track = a.parentElement; break; }
  pinCache.set(el, track);
  return track;
}
const mayPin = el => PIN_KINDS.has(el.dataset.scroll) && (!!el.closest('[data-ar-track]') || !!pinTrack(el));
function rangeOf(el) {
  const range = el.dataset.range || ({ pan: 'contain', sequence: 'contain', gap: 'enter', open: 'enter', wipe: 'enter', settle: 'enter', draw: 'enter' })[el.dataset.scroll] || 'cover';
  const vh = innerHeight, track = el.classList.contains('m-pin-p') ? pinTrack(el) : null;
  if (track) {
    const t = track.getBoundingClientRect();
    if (range === 'contain') return -t.top / Math.max(1, t.height - vh);
    if (range === 'enter') return (vh - t.top) / (2 * vh);
    if (range === 'exit') return (2 * vh - t.bottom) / (2 * vh);
    return (vh - t.top) / Math.max(1, vh + t.height);
  }
  const r = el.getBoundingClientRect();
  if (range === 'contain') return (0 - r.top) / Math.max(1, r.height - vh);
  if (range === 'enter') return (vh - r.top) / Math.max(1, (vh + r.height) / 2);
  if (range === 'exit') return ((vh - r.top) - (vh + r.height) / 2) / Math.max(1, (vh + r.height) / 2);
  return (vh - r.top) / (vh + r.height);
}
function stackFrame(stack) {
  const cards = [...stack.querySelectorAll(':scope > [data-stack-card]')];
  cards.forEach((card, i) => {
    const next = cards[i + 1];
    if (!next) return card.style.setProperty('--m-s', '0');
    const a = card.getBoundingClientRect(), b = next.getBoundingClientRect();
    card.style.setProperty('--m-s', Math.min(1, Math.max(0, (a.bottom - b.top) / Math.max(1, a.height))).toFixed(3));
  });
}
function scrollTick() {
  scrollFrame = 0;
  if (!live()) return;
  for (const el of progressParts) {
    if (!el.isConnected) { progressParts.delete(el); continue; }
    if (el.dataset.scroll === 'stack') { stackFrame(el); continue; }
    el.style.setProperty('--m-p', Math.min(1, Math.max(0, rangeOf(el))).toFixed(4));
  }
}
const queueScroll = () => { if (!scrollFrame && progressParts.size && live()) scrollFrame = requestAnimationFrame(scrollTick); };

function panSize(part) {
  const stage = part.querySelector('[data-pan-stage]'), track = part.querySelector('[data-pan-track]');
  if (!stage || !track) return;
  const on = live() && desk.matches;
  part.classList.toggle('m-pan-on', on);
  if (!on) { part.style.removeProperty('height'); part.style.removeProperty('--m-pan'); return; }
  const dist = Math.max(0, track.scrollWidth - stage.clientWidth);
  part.style.setProperty('--m-pan', dist + 'px');
  part.style.height = `calc(var(--vh100, 100svh) + ${dist}px)`;
}

// [data-pan-prev] and [data-pan-next] buttons inside a pan: one card back or on, by the track's own scroll or, while
// it is pinned, by the page's
function panButtons(part) {
  const track = part.querySelector('[data-pan-track]');
  const go = dir => {
    const card = track?.firstElementChild;
    if (!card) return;
    const step = card.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
    const behavior = reduced() ? 'auto' : 'smooth';
    if (part.classList.contains('m-pan-on')) scrollBy({ top: dir * step, behavior });
    else track.scrollBy({ left: dir * step, behavior });
  };
  part.querySelectorAll('[data-pan-prev]').forEach(b => b.addEventListener('click', () => go(-1)));
  part.querySelectorAll('[data-pan-next]').forEach(b => b.addEventListener('click', () => go(1)));
}

function steps(part) {
  const list = [...part.querySelectorAll('[data-step]')];
  const stage = part.querySelector('[data-stage]');
  if (!list.length || !stage) return;
  if (!stage.querySelector(':scope > .m-view')) list.forEach((step, i) => {
    const media = step.querySelector('[data-step-media]');
    const view = document.createElement('div');
    view.className = 'm-view'; view.setAttribute('aria-hidden', 'true'); view.dataset.i = i;
    if (media) view.append(...[...media.childNodes].map(n => n.cloneNode(true)));
    view.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    stage.append(view);
  });
  let at = -1;
  const set = i => {
    if (i === at) return;
    at = i;
    part.style.setProperty('--m-step', i);
    list.forEach((s, k) => s.classList.toggle('is-active', k === i));
    stage.querySelectorAll(':scope > .m-view').forEach(v => v.classList.toggle('is-active', +v.dataset.i === i));
  };
  set(0);
  // the step whose top has passed the middle of the screen is the one shown (the last such; the first until one has),
  // read on scroll a frame at a time: the waiting steps are hidden (motion.css), so a step never waits on an
  // IntersectionObserver that does not call back, and the change sits on the middle line, never a band of a screen
  let raf = 0;
  const pick = () => {
    raf = 0;
    if (!part.classList.contains('m-steps-on')) return;
    const mid = innerHeight / 2;
    let i = 0;
    list.forEach((s, k) => { if (s.getBoundingClientRect().top <= mid) i = k; });
    set(i);
  };
  const queue = () => { raf ||= requestAnimationFrame(pick); };
  const sync = () => { part.classList.toggle('m-steps-on', live() && desk.matches); queue(); };
  part.__mSync = sync; desk.addEventListener('change', sync);
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
}

// a pinned picture sequence: --n frames on the part, --i on each; pinned (m-seq-on) on a desktop with motion only
function sequence(part) {
  const frames = [...part.querySelectorAll('[data-seq]')];
  if (frames.length < 2) return;
  part.style.setProperty('--n', frames.length);
  frames.forEach((f, i) => f.style.setProperty('--i', i));
  const sync = () => part.classList.toggle('m-seq-on', live() && desk.matches);
  part.__mSync = sync; desk.addEventListener('change', sync);
}

function marquee(part) {
  const track = part.querySelector('[data-marquee-track]');
  if (!track) return;
  if (!live()) {
    // Restore the original row, including its handlers and keyboard focus.
    for (const copy of track.querySelectorAll(':scope > [data-m-copy]')) copy.remove();
    part.classList.remove('m-marquee-on');
    delete track.dataset.mDup;
    return;
  }
  if (track.dataset.mDup) return;
  const items = [...track.children];
  if (!items.length) return;
  track.dataset.mDup = '1';
  // Measure the natural, unwrapped strip before deciding how many copies fit.
  part.classList.add('m-marquee-on');
  const append = original => {
    const copy = original.cloneNode(true);
    copy.dataset.mCopy = '';
    copy.setAttribute('aria-hidden', 'true');
    // A passing copy can still be clicked. Only the original is in the tab order.
    const targets = 'a, button, input, select, textarea, [tabindex], [contenteditable]';
    if (copy.matches(targets)) copy.tabIndex = -1;
    copy.querySelectorAll(targets).forEach(n => { n.tabIndex = -1; });
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    track.append(copy);
  };
  // Fill the view first, then duplicate exactly that run for the loop.
  let sets = 1;
  while (track.scrollWidth < innerWidth * 1.2 && sets < 6) { items.forEach(append); sets++; }
  [...track.children].forEach(append);
  // px a second: one loop of a band one screen wide takes about 25s (the studied marquees: 20 to 45s at the median 25s);
  // display type (over 4vw) moves slower, 40s a screen. data-speed sets it by hand
  const big = parseFloat(getComputedStyle(items[0] || track).fontSize) > innerWidth * .04;
  const speed = +part.dataset.speed || Math.round(Math.min(80, Math.max(24, innerWidth / (big ? 40 : 25))));
  track.style.setProperty('--m-marquee', (track.scrollWidth / 2 / speed).toFixed(1) + 's');
}

function turn(part) {
  if (!live()) return;
  // one owner a section: a scene with its own ground (data-scene + data-ground) changes colour through the scene layer,
  // whose ground mixes with the scroll and whose ink follows that ground's tone. The turn steps aside there: its ink
  // eased 900ms on the clock while the ground mixed with the scroll, so a heading still white stood on a lime ground
  // (r20 Tracewell's close). motion.css holds the same line for a scene.js loaded later.
  if (part.matches('[data-scene][data-ground]')) { part.dataset.turnOwner = 'scene'; return; }
  part.classList.add('m-turn-on');
  // the colours take their 900ms only once the section has its first state (m-turn-ready): arming it to the page's
  // ground at load started a transition on every element inside it (motion-audit-2: 45 to 113 at load)
  let first = true;
  new IntersectionObserver(es => {
    es.forEach(e => part.classList.toggle('is-turned', e.isIntersecting || e.boundingClientRect.top < 0));
    if (first) { first = false; requestAnimationFrame(() => requestAnimationFrame(() => part.classList.add('m-turn-ready'))); }
  }, { rootMargin: '0px 0px -45% 0px' }).observe(part);
}

// a statement whose words light up in reading order as it rises: each word gets --i, the block --n (motion.css)
function words(part) {
  const target = part.querySelector('[data-words]') || part;
  if (target.querySelector('.m-word')) return;
  let i = 0;
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 1) return walk(n);
    if (n.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(t => {
      if (!t) return;
      if (/^\s+$/.test(t)) { frag.append(t); return; }
      const w = document.createElement('span'); w.className = 'm-word'; w.style.setProperty('--i', i++); w.textContent = t; frag.append(w);
    });
    n.replaceWith(frag);
  });
  walk(target);
  part.style.setProperty('--n', i);
}

/* an index list: data-hover="index" on a list of [data-index-row] rows, each holding its own small picture, and one
   [data-index-window]. With a mouse on a desktop, pointing at a row dims the others and the window glides to the row
   and shows its picture; elsewhere each row keeps its small picture */
function indexList(part) {
  const rows = [...part.querySelectorAll('[data-index-row]')];
  const win = part.querySelector('[data-index-window]');
  if (part.__mIdx) { part.__mIdx(); return; }
  if (!rows.length || !win) return;
  rows.forEach((row, i) => {
    const img = row.querySelector('img');
    if (!img) return;
    const v = img.cloneNode();
    v.removeAttribute('id'); v.removeAttribute('loading'); v.alt = ''; v.className = 'm-idx-img'; v.dataset.i = i;
    win.append(v);
  });
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const sync = () => {
    const on = live() && fine.matches && desk.matches;
    part.classList.toggle('m-index-on', on);
    if (!on) part.classList.remove('is-pointing');
  };
  part.__mIdx = sync;
  sync(); desk.addEventListener('change', sync); fine.addEventListener('change', sync);
  const show = i => {
    if (!part.classList.contains('m-index-on')) return;
    const row = rows[i];
    win.style.setProperty('--y', `${row.offsetTop + row.offsetHeight / 2 - win.offsetHeight / 2}px`);
    part.classList.add('is-pointing');
    rows.forEach((r, k) => r.classList.toggle('is-active', k === i));
    [...win.children].forEach(c => c.classList.toggle('is-active', +c.dataset.i === i));
  };
  rows.forEach((r, i) => { r.addEventListener('pointerenter', () => show(i)); r.addEventListener('focusin', () => show(i)); });
  part.addEventListener('pointerleave', () => { part.classList.remove('is-pointing'); rows.forEach(r => r.classList.remove('is-active')); });
}

// m-roll: the label's words go in a clipping box with a copy under them (motion.css rolls them up on hover); the copy is
// drawn from data-text with an empty alternative, so a screen reader reads the label once
function rollLabels() {
  document.querySelectorAll('.m-roll:not([data-m-roll])').forEach(el => {
    el.dataset.mRoll = '1';
    let host = el, text = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
    if (!text) { host = [...el.children].find(c => !c.children.length && c.textContent.trim() && !/^(svg|img)$/i.test(c.localName)); text = host?.firstChild; }
    if (!text || text.nodeType !== 3) return;
    const [, lead, words, tail] = text.textContent.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const box = document.createElement('span'), inner = document.createElement('span');
    box.className = 'm-roll__box'; inner.className = 'm-roll__in';
    inner.textContent = words; inner.dataset.text = words;
    box.append(inner);
    text.replaceWith(...[lead, box, tail].filter(Boolean));
  });
}

// data-cursor: the label follows the pointer inside its frame, easing a fifth of the way each frame (a fine pointer, motion on)
function cursorLabels() {
  if (!live() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('[data-cursor]:not(.m-cursor-on)').forEach(frame => {
    frame.classList.add('m-cursor-on');
    const tag = document.createElement('span');
    tag.className = 'm-cursor'; tag.setAttribute('aria-hidden', 'true'); tag.textContent = frame.dataset.cursor || 'View';
    frame.append(tag);
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const step = () => {
      if (!live()) { raf = 0; return; }
      x += (tx - x) * .2; y += (ty - y) * .2;
      tag.style.setProperty('--cx', x.toFixed(1) + 'px'); tag.style.setProperty('--cy', y.toFixed(1) + 'px');
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(step) : 0;
    };
    frame.addEventListener('pointermove', e => {
      if (!live()) return;
      const r = frame.getBoundingClientRect();
      tx = e.clientX - r.left + 14; ty = e.clientY - r.top + 14;
      if (!frame.classList.contains('is-pointing')) { x = tx; y = ty; frame.classList.add('is-pointing'); }
      if (!raf) raf = requestAnimationFrame(step);
    });
    frame.addEventListener('pointerleave', () => frame.classList.remove('is-pointing'));
  });
}

const QUIET_SCROLL = ['parallax', 'drift'];
let progressBound = false;
function scrollParts() {
  document.querySelectorAll('[data-hover="index"]').forEach(p => { try { indexList(p); } catch (e) { console.warn('motion.js: index list', e); } });
  for (const part of document.querySelectorAll('[data-scroll]')) {
    if (part.closest('[data-m-copy]')) continue;
    const kind = part.dataset.scroll;
    // A picture travels only when it belongs to the selected move.
    if (QUIET_SCROLL.includes(kind) && !named(part)) continue;
    try {
      // Pan controls also work on the unpinned strip. Install listeners once,
      // but measure again when motion becomes available without a resize.
      if (kind === 'marquee') { marquee(part); continue; }
      if (!part.__mSc) {
        if (kind === 'steps') steps(part);
        if (kind === 'sequence') sequence(part);
        if (kind === 'pan') {
          panButtons(part);
          const resize = () => panSize(part);
          addEventListener('resize', resize);
          desk.addEventListener('change', resize);
        }
        part.__mSc = 1;
      }
      if (kind === 'pan') panSize(part);
      part.__mSync?.();
      if (!live() || kind === 'steps') continue;
      if (kind === 'turn') { if (!part.classList.contains('m-turn-on')) turn(part); continue; }
      if (kind === 'words') words(part);
      // The script supplies progress on sticky stages, stacks and browsers
      // without native view timelines. Activation can happen long after load.
      const pinned = mayPin(part);
      part.classList.toggle('m-pin-p', pinned);
      if (pinned || kind === 'stack' || !nativeScroll) progressParts.add(part);
      else if (progressParts.delete(part)) part.style.removeProperty('--m-p');
    } catch (e) { console.warn('motion.js: scroll part ' + kind, e); }
  }
  if (progressParts.size && !progressBound) {
    progressBound = true;
    addEventListener('scroll', queueScroll, { passive: true });
    addEventListener('resize', () => { pinCache.clear(); queueScroll(); });
  }
  queueScroll();
  // a stage pins only once its runtime says so (architecture.js sets html.ar-on after this script ran): read again then
  if (document.querySelector('.m-pin-p') && !html.__mPinWatch) {
    html.__mPinWatch = 1;
    new MutationObserver(() => { pinCache.clear(); queueScroll(); }).observe(html, { attributes: true, attributeFilter: ['class'] });
    addEventListener('load', () => { pinCache.clear(); queueScroll(); });
  }
}

let mounted = false;
function availability() {
  const on = !reduced() && !shot() && html.dataset.motion !== 'off';
  html.classList.toggle('m-live', on);
  html.classList.toggle('m-sdt', on && nativeScroll);
  return on;
}
function pageMotion() {
  mounted = true;
  const on = availability();
  OUT = getComputedStyle(html).getPropertyValue('--m-out-ease').trim() || OUT;
  const hero = document.querySelector('.hero[data-enter]');
  if (hero && !hero.classList.contains('is-entered')) {
    hero.classList.add('is-entered');
    // only while the starter's early mark still holds the hero: once it was released (a slow load) the hero stays
    if (on && html.classList.contains('m-enter') && !html.classList.contains('m-enter-done')) {
      try { enterHero(hero); } catch (e) { console.warn('motion.js: hero entrance', e); }
    }
  }
  reveals2();
  scrollParts();
  rollLabels();
  cursorLabels();
}
reducedQ.addEventListener('change', () => {
  // A preference change is not a new visit. Resume the scroll at its
  // current position, leaving read headings and the opening in place.
  if (!mounted) return;
  const on = availability();
  pinCache.clear();
  if (!on) {
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    progressParts.clear();
    revealAll();
    for (const a of entrances) {
      // A host can pause an entrance or set its rate to zero while inspecting it.
      try { a.finish(); } catch { a.cancel(); }
    }
    document.querySelectorAll('[data-cursor].is-pointing').forEach(p => p.classList.remove('is-pointing'));
  }
  scrollParts();
  if (on) { cursorLabels(); loops(); }
});
addEventListener('beforeprint', revealAll);

/* ---------------------------------------------------------------- start */
export function init() {
  if (html.dataset.motion === 'off') { html.classList.add('m-enter-done'); return; }
  if (!html.hasAttribute('data-motion')) html.setAttribute('data-motion', '');
  try { pageMotion(); } catch (e) { console.warn('motion.js: page motion', e); html.classList.remove('m-live'); revealAll(); document.querySelector('.hero[data-enter]')?.classList.add('is-entered'); }
  try { nav(); } catch (e) { console.warn('motion.js: nav', e); }
  try { tabs(); } catch (e) { console.warn('motion.js: tabs', e); }
  contentMotion();

  try { loops(); } catch (e) { console.warn('motion.js: loops', e); }
  try { reveals(); } catch (e) { console.warn('motion.js: reveals', e); document.querySelector('.m-reveal-wait')?.classList.remove('m-reveal-wait'); }
  try { swatches(); } catch (e) { console.warn('motion.js: swatches', e); }
  try { openNow(); } catch (e) { console.warn('motion.js: open now', e); }
}
/** call again after the page adds markup (a tab list, a stat, a loop) */
export const refresh = init;
export default { init, refresh };

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
else init();
