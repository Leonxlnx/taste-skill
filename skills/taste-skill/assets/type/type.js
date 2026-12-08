// taste-skill assets/type/type.js - the few text treatments that need script (references/type-elements.md):
// count-once [data-tt-count], line-mask .tt-lines, word-swap .tt-swap[data-words], draw-mark .tt-hl/.tt-strike,
// fit-wordmark .tt-fit, index-list .tt-index[data-follow], marquee-words .tt-marquee.
// Every one starts from the finished text in the markup and returns to it; under prefers-reduced-motion nothing moves.
// Load it once, deferred: <script src="assets/type/type.js" defer></script>
(() => {
  const doc = document.documentElement;
  doc.classList.add('tt-js');
  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // once in view: fn(el) runs the first time a fifth of el is on screen
  const once = (els, fn, threshold = 0.2) => {
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(fn); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { threshold, rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => io.observe(el));
  };
  const all = (sel) => [...document.querySelectorAll(sel)];

  // count-once: the written value is the end; the count starts at data-tt-from (default 0) and runs once
  const counters = all('[data-tt-count]');
  if (!still()) {
    counters.forEach((el) => {
      const text = el.textContent.trim();
      const m = text.match(/-?[\d.,\s ]*\d/);
      if (!m) return;
      const raw = m[0];
      const dec = (raw.match(/[.,](\d+)$/) && !/[.,]\d{3}$/.test(raw)) ? raw.match(/[.,](\d+)$/)[1].length : 0;
      const sep = (raw.match(/\d([.,\s ])\d{3}(?!\d)/) || [])[1] || '';
      const point = dec ? raw[raw.length - dec - 1] : '.';
      const value = parseFloat(raw.replace(new RegExp('[' + (sep ? sep.replace(/\s/, '\\s') : '') + '\\u202f]', 'g'), '').replace(',', '.'));
      const from = parseFloat(el.dataset.ttFrom || '0');
      const fmt = (n) => {
        let s = n.toFixed(dec);
        let [i, f] = s.split('.');
        if (sep) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
        return text.replace(raw, f ? i + point + f : i);
      };
      el.dataset.ttEnd = text;
      el.textContent = fmt(from);
      el._tt = () => {
        const ms = +(el.dataset.ttMs || 1400), t0 = performance.now();
        const step = (t) => {
          const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
          el.textContent = k < 1 ? fmt(from + (value - from) * e) : el.dataset.ttEnd;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
    });
    once(counters.filter((el) => el._tt), (el) => el._tt(), 0.6);
  }

  // line-mask: split the heading into its rendered lines, slide each up through its mask once, then give it back
  const splitLines = (el) => {
    const html = el.innerHTML;
    const words = [];
    const walk = (node) => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const s = document.createElement('span'); s.textContent = p; s.style.display = 'inline-block'; words.push(s); frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.matches('img, svg, video, .tt-inpic, .tt-inmark')) walk(n);
        else if (n.nodeType === 1) words.push(n);
      }
    };
    walk(el);
    // the line of each word, by its top edge
    const lines = [];
    let top = null;
    words.forEach((w) => {
      const y = Math.round(w.getBoundingClientRect().top);
      if (top === null || Math.abs(y - top) > 4) { lines.push([]); top = y; }
      lines[lines.length - 1].push(w);
    });
    if (lines.length < 2) { el.innerHTML = html; return false; }
    // rebuild: each line's words (their outer HTML in order) inside a mask
    const out = lines.map((ln, i) => {
      const range = document.createRange();
      range.setStartBefore(ln[0]); range.setEndAfter(ln[ln.length - 1]);
      const tmp = document.createElement('div'); tmp.appendChild(range.cloneContents());
      return `<span class="tt-line"><span class="tt-line__in" style="--i:${i}">${tmp.innerHTML}</span></span>`;
    });
    el.dataset.ttHtml = html;
    el.innerHTML = out.join('');
    el.classList.add('is-split');
    return true;
  };
  const lineEls = all('.tt-lines');
  if (!still() && lineEls.length) {
    const go = () => {
      const ready = lineEls.filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.9 && splitLines(el));
      once(ready, (el) => {
        el.classList.add('is-in');
        const last = el.querySelectorAll('.tt-line__in');
        const ms = 900 + 90 * last.length + 60;
        setTimeout(() => { el.innerHTML = el.dataset.ttHtml; el.classList.remove('is-split'); }, ms);
      }, 0.35);
    };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
  }

  // word-swap: two or three alternatives, turned once, resting on the first
  all('.tt-swap[data-words]').forEach((el) => {
    const words = el.dataset.words.split('|').map((w) => w.trim()).filter(Boolean).slice(0, 3);
    if (words.length < 2) return;
    const sr = document.createElement('span'); sr.className = 'tt-sr'; sr.textContent = words.join(', ');
    el.textContent = '';
    const spans = words.map((w, i) => { const s = document.createElement('span'); s.textContent = w; s.setAttribute('aria-hidden', 'true'); if (i) s.dataset.off = ''; el.appendChild(s); return s; });
    el.after(sr);
    if (still()) return;
    once([el], () => {
      let i = 0;
      const turn = () => {
        const cur = spans[i], next = spans[(i + 1) % spans.length];
        cur.dataset.gone = ''; delete next.dataset.off; delete next.dataset.gone;
        setTimeout(() => { delete cur.dataset.gone; cur.dataset.off = ''; }, 600);
        i = (i + 1) % spans.length;
        if (i !== 0) setTimeout(turn, +(el.dataset.ttMs || 1800));
      };
      setTimeout(turn, +(el.dataset.ttMs || 1800));
    }, 0.6);
  });

  // draw-mark: the stroke is drawn once in view
  const marks = all('.tt-hl, .tt-strike');
  if (still()) marks.forEach((el) => el.classList.add('is-drawn'));
  else once(marks, (el) => el.classList.add('is-drawn'), 0.8);

  // fit-wordmark: the name fills its box on one line
  const fits = all('.tt-fit');
  const fit = (el) => {
    const inner = el.firstElementChild || el;
    const box = el.clientWidth;
    if (!box) return;
    el.style.fontSize = '100px';
    const w = inner.getBoundingClientRect().width;
    if (!w) return;
    const max = parseFloat(el.dataset.ttMax || '600'), min = parseFloat(el.dataset.ttMin || '40');
    el.style.fontSize = Math.max(min, Math.min(max, (100 * box) / w * 0.995)) + 'px';
  };
  if (fits.length) {
    const run = () => fits.forEach(fit);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(run);
    if ('ResizeObserver' in window) { let t; const ro = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(run, 60); }); fits.forEach((el) => ro.observe(el)); }
    run();
  }

  // index-list: the picture follows the pointer inside the list
  all('.tt-index[data-follow]').forEach((list) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let raf = 0;
    list.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const li = e.target.closest('li'); if (!li) return;
        const r = li.getBoundingClientRect();
        li.style.setProperty('--tt-x', (e.clientX - r.left) + 'px');
        li.style.setProperty('--tt-y', (e.clientY - r.top) + 'px');
      });
    });
  });

  // marquee-words: a second, hidden copy for the loop; paused off screen
  all('.tt-marquee').forEach((m) => {
    const tracks = m.querySelectorAll('.tt-marquee__track');
    if (tracks.length === 1) { const c = tracks[0].cloneNode(true); c.setAttribute('aria-hidden', 'true'); m.appendChild(c); }
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => es.forEach((e) => m.classList.toggle('is-off', !e.isIntersecting))).observe(m);
  });
})();
