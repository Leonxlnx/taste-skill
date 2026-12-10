/* taste-skill architecture.js - the runtime of assets/architecture (references/architecture.md).

   It never listens to the keys and never touches the history; the page scrolls natively and the script reads where
   it is. The one exception is opt-in: <html data-ar-smooth> eases the mouse wheel (see the end of the file). It
   writes:
     html.ar-on                 768px and wider, no reduced motion: architecture.css pins, travels and snaps only then
     --ar-p on [data-ar-track]  0 to 1 while the track crosses the screen (only where CSS scroll timelines are missing,
                                or with html[data-ar-js]); --ar-x and data-ar-at on tracks with steps
     .is-on / .was-on           on the step, state or stop the screen is at, and the ones before it (a state that was
                                on stays .was-on: the layers of an indexed build stay in)
     --ar-cx --ar-cy --ar-cz    where the stage's camera (.ar-cam) stands, from the step's data-ar-view="x y zoom"
     data-ar-under-nav          on a track while it runs under the bar (a clear bar over a backdrop)
     data-ar-lead="<0 to .5>"   on a track: its next state is taken that much earlier (chapter-half .3: the panel takes the
                                next chapter's tone before that chapter's words reach it); the steps, the words, switch at
                                the middle of the screen, the next beat's words crossing in as the last leave (clean-8b
                                item 2; r24 Feld f3: with the lead on the words too, the last chapter's words went while
                                the next one's were still under the fold, an empty half between two beats)
     the growing line           a track data-ar-track="line" (growing-line): its svg.ar-line__svg path is laid from
                                [data-ar-line-from] ("<x%> <y%>" of that element, default its foot's middle) to
                                above the first line of [data-ar-line-to], and --ar-p runs 0 to 1 from the top of the
                                page until that sentence stands at the middle of the screen; data-ar-done at the end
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
    homes: new Map(), cam: !!el.querySelector('.ar-cam'), lead: parseFloat(el.getAttribute('data-ar-lead')) || 0,
  }));
  let on = null, queued = false;

  // i: the state the track is at; w: the step whose words show (the same, unless the track leads its states)
  const setAt = (t, i, w = i) => {
    if (t.at === i && t.atw === w) return;
    t.at = i; t.atw = w;
    t.el.setAttribute('data-ar-at', String(i));
    for (const s of t.steps) { const n = +s.getAttribute('data-ar-step'); s.classList.toggle('is-on', n === w); s.classList.toggle('was-on', n < w); }
    for (const s of t.states) { const n = +s.getAttribute('data-ar-state'); s.classList.toggle('is-on', n === i); s.classList.toggle('was-on', n < i); }
    // the sideways row's panels: the one at the middle carries the words (one beat at a time, clean-6b item 1)
    if (t.kind === 'sideways' && t.panels) t.panels.forEach((el, n) => { el.classList.toggle('is-on', n === i); el.classList.toggle('was-on', n < i); });
    const count = t.el.querySelector('[data-ar-count]');
    if (count) count.textContent = (i + 1) + ' / ' + (t.kind === 'sideways' ? t.panels.length : t.steps.length);
    if (t.cam) {
      const v = ((t.steps.find((s) => +s.getAttribute('data-ar-step') === i) || t.el).getAttribute('data-ar-view') || '50 50 1').trim().split(/\s+/);
      // a photograph under the camera is never zoomed past its file: the zoom stops where a file pixel would cover 1.3
      // screen pixels (clean-4 item 5, r22 Feld: a 960px brick photo zoomed 1.49 times past its file, soft, and the
      // gate's photo-upscale failed it), and at 1.08 at most (clean-6b item 3: the held picture keeps one size and place,
      // a camera on a photograph moves inside 1.0 to 1.08); a drawing (svg) zooms as far as the step asks, its frame still
      const img = t.el.querySelector('.ar-cam > img'), cam = img && img.parentElement;
      if (img && img.naturalWidth && cam.offsetWidth) {
        const fill = Math.max(cam.offsetWidth / img.naturalWidth, cam.offsetHeight / img.naturalHeight) * (devicePixelRatio || 1);
        v[2] = String(+Math.max(1, Math.min(+v[2] || 1, 1.08, 1.3 / fill)).toFixed(3));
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
        t.el.removeAttribute('data-ar-in'); t.el.removeAttribute('data-ar-under-nav'); t.el.removeAttribute('data-ar-done'); t.inside = t.under = undefined;
        for (const s of [...t.steps, ...t.states, ...(t.panels || [])]) s.classList.remove('is-on', 'was-on');
      }
      if (t.kind === 'index') setAt(t, 0);
    }
    measure();
  }

  /* ---- sizes that depend on the layout ---- */
  function measure() {
    if (!on) return;
    for (const t of tracks) {
      if (t.kind === 'line') lay(t);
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

  /* ---- the growing line: a calm route from the hero down to the first real sentence. It drops from its start,
     turns once above the sentence and comes down onto its first letter, round at both turns; the page's own layout
     places both ends, so it fits every width. ---- */
  function lay(t) {
    const svg = t.el.querySelector('.ar-line__svg'), path = svg && svg.querySelector('path');
    const from = t.el.querySelector('[data-ar-line-from]'), to = document.querySelector('[data-ar-line-to]');
    if (!path || !from || !to) return;
    const box = t.el.getBoundingClientRect(), a = from.getBoundingClientRect();
    const [fx, fy] = (from.getAttribute('data-ar-line-from') || '50% 100%').split(/\s+/).map((v) => parseFloat(v) / 100);
    const x1 = a.left - box.left + a.width * (isNaN(fx) ? .5 : fx), y1 = a.top - box.top + a.height * (isNaN(fy) ? 1 : fy);
    const rg = document.createRange(); rg.selectNodeContents(to);
    const first = [...rg.getClientRects()].find((q) => q.width > 1) || to.getBoundingClientRect();
    const x2 = first.left - box.left + 2, top = first.top - box.top, y2 = top - 14;
    const ym = Math.max(y1 + 24, top - 48), s = Math.sign(x2 - x1), r = Math.min(24, Math.abs(x2 - x1) / 2, (ym - y1) / 2, Math.max(0, y2 - ym));
    const f = (n) => Math.round(n * 10) / 10;
    const d = Math.abs(x2 - x1) < 4 || r < 2 ? `M${f(x1)} ${f(y1)}V${f(y2)}`
      : `M${f(x1)} ${f(y1)}V${f(ym - r)}Q${f(x1)} ${f(ym)} ${f(x1 + s * r)} ${f(ym)}H${f(x2 - s * r)}Q${f(x2)} ${f(ym)} ${f(x2)} ${f(ym + r)}V${f(y2)}`;
    svg.setAttribute('viewBox', `0 0 ${f(box.width)} ${f(y2 + 16)}`);
    svg.style.height = f(y2 + 16) + 'px';
    path.setAttribute('d', d); path.setAttribute('pathLength', '1');
    const dots = svg.querySelectorAll('circle');
    if (dots[0]) { dots[0].setAttribute('cx', f(x1)); dots[0].setAttribute('cy', f(y1)); }
    if (dots[1]) { dots[1].setAttribute('cx', f(x2)); dots[1].setAttribute('cy', f(y2)); }
    t.lineFrom = Math.max(0, box.top + scrollY - (innerHeight - Math.min(innerHeight, box.height)));
    t.lineTo = top + box.top + scrollY - innerHeight * .5;
  }

  /* ---- one read of the scroll position ---- */
  function frame() {
    queued = false;
    if (!on) return;
    const vh = innerHeight, mid = vh / 2, bar = (document.querySelector('.nav, body > header') || { offsetHeight: 0 }).offsetHeight / 2;
    for (const t of tracks) {
      const r = t.el.getBoundingClientRect();
      const inside = r.top <= mid && r.bottom >= mid;
      if (inside !== t.inside) { t.inside = inside; t.el.toggleAttribute('data-ar-in', inside); }
      const under = r.top <= bar && r.bottom > bar;
      if (under !== t.under) { t.under = under; t.el.toggleAttribute('data-ar-under-nav', under); }
      if (t.kind === 'line') {
        const p = t.lineTo > t.lineFrom ? clamp((scrollY - t.lineFrom) / (t.lineTo - t.lineFrom)) : 1;
        t.el.style.setProperty('--ar-p', p.toFixed(4));
        t.el.toggleAttribute('data-ar-done', p > .985);
        continue;
      }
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
        setAt(t, clamp(Math.round(x + t.lead), 0, c.length - 1), clamp(Math.round(x), 0, c.length - 1));
      } else if (t.el.hasAttribute('data-ar-two')) {
        setAt(t, p > .5 ? 1 : 0);
      }
      const clock = t.el.querySelector('[data-ar-clock]');
      if (clock) {
        const from = parseFloat(t.el.getAttribute('data-ar-from') || '0'), to = parseFloat(t.el.getAttribute('data-ar-to') || '24');
        // the axis's own unit (clean-9d item 5; r25 Tracewell's request of 2.31 s read "0:00" to "2:10" in hours):
        // data-ar-unit="h" (the default, 7:30), "min" (45 min), "s" (1.42 s, the decimals data-ar-to is written with) or
        // "ms" (1,420 ms); data-ar-from and data-ar-to in that unit
        const unit = t.el.getAttribute('data-ar-unit') || 'h', v = from + (to - from) * p;
        const dec = Math.min(3, ((t.el.getAttribute('data-ar-to') || '').split('.')[1] || '').length);
        const txt = unit === 'ms' ? Math.round(v).toLocaleString('en') + ' ms' : unit === 's' ? v.toFixed(dec) + ' s' : unit === 'min' ? Math.round(v) + ' min'
          : Math.floor(v) + ':' + String(Math.floor((v % 1) * 6) * 10).padStart(2, '0');
        if (clock.textContent !== txt) clock.textContent = txt;
        // the hand clears the hour labels: a label under it (8px of air) steps back (clean-8b item 3)
        const hr = clock.getBoundingClientRect();
        for (const s of clock.parentElement.children) {
          if (s === clock) continue;
          const q = s.getBoundingClientRect(), under = q.right > hr.left - 8 && q.left < hr.right + 8;
          if (under !== s.hasAttribute('data-ar-under')) s.toggleAttribute('data-ar-under', under);
        }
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

  /* ---- the day's ground (day-journey): the path from the morning ground to the evening one is a light place page's
     dusk; on a dark stage (its first ground dark: a dark page, the opposite ground of a light one) or a page that is no
     place (html data-type other than place) the ground holds, data-ar-hold on the track (clean-9c item 2; r25 Tracewell f8-9: a request's 2.31 seconds
     drifted from near-black to olive-brown before the white pricing). A track that carries data-ar-hold or
     data-ar-path="on" keeps what it says ---- */
  for (const t of tracks) {
    if (!t.el.matches('.ar-day') || t.el.hasAttribute('data-ar-hold') || t.el.getAttribute('data-ar-path') === 'on') continue;
    const probe = document.createElement('i');
    probe.style.cssText = 'position:absolute;width:1px;height:1px;background:var(--ar-day-a)';
    t.el.appendChild(probe);
    const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(getComputedStyle(probe).backgroundColor);
    probe.remove();
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const lum = m ? 0.2126 * lin(+m[1]) + 0.7152 * lin(+m[2]) + 0.0722 * lin(+m[3]) : 1;
    const type = d.getAttribute('data-type');
    if (lum < 0.36 || (type && type !== 'place')) t.el.setAttribute('data-ar-hold', '');
  }

  mq.addEventListener('change', mode);
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { clearTimeout(measure.t); measure.t = setTimeout(measure, 120); });
  addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  mode();
})();
