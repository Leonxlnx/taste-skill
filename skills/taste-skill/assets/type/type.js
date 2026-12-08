// taste-skill assets/type/type.js - the few text treatments that need script (references/type-elements.md):
// line-mask .tt-lines, draw-mark .tt-strike, the wordmark's live-text fallback .tt-fit,
// index-list .tt-index[data-follow]. The drawn wordmark (an SVG from type.mjs) needs no script.
// Every one starts from the finished text in the markup and returns to it; under prefers-reduced-motion nothing moves.
// Load it once, deferred, from its own file (assets/type/type.js with the defer attribute).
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

  // draw-mark: the stroke is drawn once in view
  const marks = all('.tt-strike');
  if (still()) marks.forEach((el) => el.classList.add('is-drawn'));
  else once(marks, (el) => el.classList.add('is-drawn'), 0.8);

  // wordmark fallback (.tt-fit): the name fills its box on one line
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

})();
