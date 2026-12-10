/* taste-skill architecture.js - the runtime of assets/architecture (references/architecture.md).

   It never listens to the keys and never touches the history; the page scrolls natively and the script reads where
   it is. The one exception is opt-in: <html data-ar-smooth> eases the mouse wheel (see the end of the file). It
   writes:
     html.ar-on                 768px and wider, no reduced motion: architecture.css pins, travels and snaps only then
     --ar-p on [data-ar-track]  0 to 1 while the track crosses the screen (only where CSS scroll timelines are missing,
                                or with html[data-ar-js]); --ar-x and data-ar-at on tracks with steps
     .is-on / .was-on           on the step, state or stop the screen is at, and the ones before it
     --ar-cx --ar-cy --ar-cz    where the stage's camera (.ar-cam) stands, from the step's data-ar-view="x y zoom"
   In the stack (narrow, reduced motion) a state that is its own picture is moved into its step, so each step reads
   with its picture; data-ar-at is "all" and every part of a layered drawing is in.

   Load it with defer at the end of the body, after system.js. */
(() => {
  const d = document.documentElement;
  const mq = matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
  const cssTimeline = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) && !d.hasAttribute('data-ar-js');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const tracks = [...document.querySelectorAll('[data-ar-track]')].map((el) => ({
    el, kind: el.getAttribute('data-ar-track') || '',
    steps: [...el.querySelectorAll('[data-ar-step]')],
    states: [...el.querySelectorAll('[data-ar-state]')],
    homes: new Map(), cam: !!el.querySelector('.ar-cam'),
  }));
  let on = null, queued = false;

  const setAt = (t, i) => {
    if (t.at === i) return;
    t.at = i;
    t.el.setAttribute('data-ar-at', String(i));
    for (const s of t.steps) { const n = +s.getAttribute('data-ar-step'); s.classList.toggle('is-on', n === i); s.classList.toggle('was-on', n < i); }
    for (const s of t.states) s.classList.toggle('is-on', +s.getAttribute('data-ar-state') === i);
    const count = t.el.querySelector('[data-ar-count]');
    if (count) count.textContent = (i + 1) + ' / ' + (t.kind === 'sideways' ? t.panels.length : t.steps.length);
    if (t.cam) {
      const v = ((t.steps.find((s) => +s.getAttribute('data-ar-step') === i) || t.el).getAttribute('data-ar-view') || '50 50 1').trim().split(/\s+/);
      // a photograph under the camera is never zoomed past its file: the zoom stops where a file pixel would cover 1.3
      // screen pixels (clean-4 item 5, r22 Feld: a 960px brick photo zoomed 1.49 times past its file, soft, and the
      // gate's photo-upscale failed it); a drawing (svg) zooms as far as the step asks
      const img = t.el.querySelector('.ar-cam > img'), cam = img && img.parentElement;
      if (img && img.naturalWidth && cam.offsetWidth) {
        const fill = Math.max(cam.offsetWidth / img.naturalWidth, cam.offsetHeight / img.naturalHeight) * (devicePixelRatio || 1);
        v[2] = String(+Math.max(1, Math.min(+v[2] || 1, 1.3 / fill)).toFixed(3));
      }
      ['--ar-cx', '--ar-cy', '--ar-cz'].forEach((k, n) => t.el.style.setProperty(k, v[n] || (n < 2 ? '50' : '1')));
    }
    for (const a of t.el.querySelectorAll('[data-ar-link]')) a.setAttribute('aria-current', String(+a.getAttribute('data-ar-link') === i));
  };

  /* ---- stack and architecture ---- */
  function mode() {
    const want = mq.matches;
    if (want === on) return;
    on = want;
    d.classList.toggle('ar-on', on);
    for (const t of tracks) {
      t.at = null;
      // a state that is its own picture (not a layer of one drawing) reads inside its step in the stack
      for (const s of t.states) {
        if (s.hasAttribute('data-ar-keep') || t.kind === 'index') continue;
        const step = t.steps.find((x) => x.getAttribute('data-ar-step') === s.getAttribute('data-ar-state'));
        if (!step) continue;
        if (!t.homes.has(s)) t.homes.set(s, s.parentNode);
        if (on) t.homes.get(s).appendChild(s); else (step.querySelector('.ar-step__card') || step).appendChild(s);
      }
      if (on) for (const s of [...t.states].sort((a, b) => a.getAttribute('data-ar-state') - b.getAttribute('data-ar-state'))) if (t.homes.has(s)) t.homes.get(s).appendChild(s);
      if (!on) {
        t.el.setAttribute('data-ar-at', 'all');
        t.el.style.removeProperty('--ar-x'); t.el.style.removeProperty('--ar-p'); t.el.style.removeProperty('--ar-len');
        t.el.removeAttribute('data-ar-in');
        for (const s of [...t.steps, ...t.states]) s.classList.remove('is-on', 'was-on');
      }
      if (t.kind === 'index') setAt(t, 0);
    }
    measure();
  }

  /* ---- sizes that depend on the layout ---- */
  function measure() {
    if (!on) return;
    for (const t of tracks) {
      if (t.kind === 'sideways') {
        t.row = t.el.querySelector('.ar-sideways__row');
        t.panels = [...t.row.children];
        t.el.style.setProperty('--ar-len', '0px');
        t.len = Math.max(0, t.row.scrollWidth - t.row.clientWidth);
        t.el.style.setProperty('--ar-len', t.len + 'px');
      }
    }
    frame();
  }

  /* ---- one read of the scroll position ---- */
  function frame() {
    queued = false;
    if (!on) return;
    const vh = innerHeight, mid = vh / 2;
    for (const t of tracks) {
      const r = t.el.getBoundingClientRect();
      const inside = r.top <= mid && r.bottom >= mid;
      if (inside !== t.inside) { t.inside = inside; t.el.toggleAttribute('data-ar-in', inside); }
      if (r.bottom < -vh || r.top > 2 * vh) continue;
      const cover = t.el.getAttribute('data-ar-range') === 'cover';
      const p = cover ? clamp((vh - r.top) / (vh + r.height)) : clamp(-r.top / Math.max(1, r.height - vh));
      if (t.kind === '' && !cssTimeline) t.el.style.setProperty('--ar-p', p.toFixed(4));

      if (t.kind === 'sideways') {
        const want = Math.round(p * t.len);
        if (Math.abs(t.row.scrollLeft - want) > 1) { t.set = want; t.row.scrollLeft = want; }
        const c = t.row.scrollLeft + t.row.clientWidth / 2;
        let best = 0, bd = Infinity;
        t.panels.forEach((el, i) => { const dist = Math.abs(el.offsetLeft + el.offsetWidth / 2 - c); if (dist < bd) { bd = dist; best = i; } });
        setAt(t, best);
      } else if (t.kind === 'index') {
        /* rows set the state (below) */
      } else if (t.steps.length) {
        // x: the step the middle of the screen is at, as a fraction between the steps' own middles
        const c = t.steps.map((s) => { const q = s.getBoundingClientRect(); return q.top + q.height / 2; });
        let x;
        if (mid <= c[0]) x = -clamp((c[0] - mid) / vh, 0, 2);
        else if (mid >= c[c.length - 1]) x = c.length - 1 + clamp((mid - c[c.length - 1]) / vh, 0, 2);
        else { let i = 0; while (mid > c[i + 1]) i++; x = i + (mid - c[i]) / (c[i + 1] - c[i]); }
        t.el.style.setProperty('--ar-x', x.toFixed(3));
        setAt(t, clamp(Math.round(x), 0, c.length - 1));
      } else if (t.el.hasAttribute('data-ar-two')) {
        setAt(t, p > .5 ? 1 : 0);
      }
      const clock = t.el.querySelector('[data-ar-clock]');
      if (clock) {
        const from = parseFloat(t.el.getAttribute('data-ar-from') || '0'), to = parseFloat(t.el.getAttribute('data-ar-to') || '24');
        const h = from + (to - from) * p, mm = Math.floor((h % 1) * 6) * 10, txt = Math.floor(h) + ':' + String(mm).padStart(2, '0');
        if (clock.textContent !== txt) clock.textContent = txt;
      }
    }
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };

  /* ---- sideways: the row is a real scroller, so focus and the browser's find bring a panel into view by themselves;
     when they do, the page follows to the matching place ---- */
  for (const t of tracks) {
    if (t.kind === 'sideways') {
      const row = t.el.querySelector('.ar-sideways__row');
      row.addEventListener('scroll', () => {
        if (!on || t.set == null || Math.abs(row.scrollLeft - t.set) <= 2) return;
        const top = t.el.getBoundingClientRect().top + scrollY;
        t.set = row.scrollLeft;
        scrollTo({ top: top + row.scrollLeft, behavior: 'instant' });
      }, { passive: true });
    }
    if (t.kind === 'index') {
      const rows = [...t.el.querySelectorAll('[data-ar-row]')];
      for (const a of rows) for (const ev of ['pointerenter', 'focus']) a.addEventListener(ev, () => { t.at = null; setAt(t, +a.getAttribute('data-ar-row')); });
    }
  }

  /* ---- smooth wheel, opt-in with <html data-ar-smooth>: the wheel's distance is the browser's own, only spread over
     a few frames, so a scroll-linked scene moves evenly under a notched mouse wheel. Off with reduced motion, on
     touch and coarse pointers, on a page with snap chapters, inside any scroller of its own, and with Ctrl (zoom).
     Keys, the scrollbar, find, anchors and touch stay the browser's: any of them ends a running ease. ---- */
  if (d.hasAttribute('data-ar-smooth') && !document.querySelector('.ar-snap')) {
    const fine = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let to = null, raf = 0;
    const stop = () => { to = null; if (raf) cancelAnimationFrame(raf); raf = 0; };
    const tick = () => {
      const y = scrollY, gap = to - y;
      if (Math.abs(gap) < 1) { scrollTo({ top: to, behavior: 'instant' }); raf = 0; to = null; return; }
      scrollTo({ top: y + (Math.abs(gap) < 7 ? Math.sign(gap) : gap * .16), behavior: 'instant' });   // never a step under a pixel: it would stall
      raf = requestAnimationFrame(tick);
    };
    const own = (el, dy) => {   // a scroller between the pointer and the page that can still take this wheel
      for (; el && el !== document.body && el !== d; el = el.parentElement) {
        if (el.scrollHeight <= el.clientHeight + 1) continue;
        const o = getComputedStyle(el).overflowY;
        if ((o === 'auto' || o === 'scroll') && (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return true;
      }
      return false;
    };
    addEventListener('wheel', (e) => {
      if (!fine.matches || e.ctrlKey || e.defaultPrevented || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || own(e.target, e.deltaY)) return;
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      to = clamp((to == null ? scrollY : to) + dy, 0, d.scrollHeight - innerHeight);
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: false });
    for (const ev of ['keydown', 'pointerdown', 'touchstart', 'hashchange']) addEventListener(ev, stop, { passive: true });
  }

  mq.addEventListener('change', mode);
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { clearTimeout(measure.t); measure.t = setTimeout(measure, 120); });
  addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  mode();
})();
