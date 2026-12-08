/* taste-skill architecture.js - the runtime of assets/architecture (references/architecture.md).

   It never scrolls for the visitor, never listens to the wheel or the keys and never touches the history. It reads
   where the page is and writes three things:
     html.ar-on                 768px and wider, no reduced motion: architecture.css pins, travels and snaps only then
     --ar-p on [data-ar-track]  0 to 1 while the track crosses the screen (only where CSS scroll timelines are missing,
                                or with html[data-ar-js]); --ar-x and data-ar-at on tracks with steps
     .is-on / .was-on           on the step, state or stop the screen is at, and the ones before it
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
    homes: new Map(),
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
      if (t.kind === 'path') buildPath(t);
    }
    frame();
  }

  // the route: a smooth line through the middle of every stop's picture, down the page
  function buildPath(t) {
    const box = t.el.getBoundingClientRect();
    const pts = t.steps.map((s) => { const r = (s.querySelector('[data-ar-stop]') || s).getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; });
    if (!pts.length) return;
    let dd = `M${pts[0][0].toFixed(1)} 0 L${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], m = (y1 - y0) * .5; dd += ` C${x0.toFixed(1)} ${(y0 + m).toFixed(1)} ${x1.toFixed(1)} ${(y1 - m).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
    t.trail = t.el.querySelector('.ar-path__trail'); t.done = t.el.querySelector('.ar-path__done'); t.mark = t.el.querySelector('.ar-path__mark');
    t.trail.setAttribute('d', dd); t.done.setAttribute('d', dd);
    t.total = t.trail.getTotalLength(); t.pts = pts;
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
      } else if (t.kind === 'path') {
        if (!t.total) continue;
        const y = clamp(mid - r.top, 0, r.height);
        let a = 0, b = t.total;
        for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (t.trail.getPointAtLength(m).y < y) a = m; else b = m; }
        const pt = t.trail.getPointAtLength(a);
        t.done.style.strokeDasharray = a.toFixed(1) + ' ' + (t.total + 10).toFixed(1);
        t.mark.style.transform = `translate(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px)`;
        let at = -1; for (let i = 0; i < t.pts.length; i++) if (t.pts[i][1] <= y + 2) at = i;
        setAt(t, at);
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

  mq.addEventListener('change', mode);
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { clearTimeout(measure.t); measure.t = setTimeout(measure, 120); });
  addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  mode();
})();
