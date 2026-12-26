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

  // Reveal the browser's own wrapped lines. A range measures the ink at entry,
  // so a font swap, rotation or edit before scrolling needs no cached markup.
  const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  function revealLines(el) {
    if (quiet.matches || !el.animate || el.matches(':target, :focus-within') ||
        el.querySelector('a,button,input,textarea,select,summary,[tabindex],[contenteditable]') ||
        el.closest('a,button,[contenteditable=true],[aria-live]')) return;
    // A skip link may target a whole chapter. Its heading should already be
    // legible on arrival. Let later headings still enter as the reader scrolls.
    const target = el.closest(':target');
    if (el.querySelector(':target') || (target && target.getBoundingClientRect().top > -innerHeight)) return;
    const rect = el.getBoundingClientRect(), style = getComputedStyle(el);
    if (!rect.width || !rect.height || rect.height > innerHeight || rect.bottom <= 0 || rect.top < 0 ||
        style.writingMode !== 'horizontal-tb' || style.clipPath !== 'none' ||
        style.transform !== 'none' || style.translate !== 'none' || el.getAnimations().length) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    const centers = [];
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      const y = r.top + r.height / 2 - rect.top;
      if (centers.every(c => Math.abs(c-y) > r.height * .5)) centers.push(y);
    }
    if (centers.length < 2 || centers.length > 4) return;
    centers.sort((a,b) => a-b);
    const gap = rect.height / centers.length, bleed = gap * .18;
    const edges = [-bleed, ...centers.slice(1).map((y,i) => (y+centers[i])/2), rect.height+bleed];
    if (centers.some((_,i) => edges[i+1]-edges[i] < .6*gap)) return;

    // The cutting edge runs just ahead at the reading side. Consecutive
    // windows meet at the midpoint between baselines. No type is stretched.
    const lead = style.direction === 'rtl' ? -1 : 1;
    const duration = 560 + 85 * (centers.length-1);
    const ease = x => 1 - (1 - Math.min(1,Math.max(0,x))) ** 3;
    const point = (x,y) => (x*100/rect.width).toFixed(3)+'% '+(y*100/rect.height).toFixed(3)+'%';
    const frames = Array.from({ length: 19 }, (_,i) => {
      const ms = duration * i / 18;
      const points = [];
      centers.forEach((_,n) => {
        const y = edges[n], h = edges[n+1]-y;
        const u = ease((ms-85*n)/560), base = y+h*u, slant = h*u*(1-u)*.3*lead;
        const x = -bleed, end = rect.width+bleed;
        points.push(point(x,y),point(end,y),point(end,base-slant),point(x,base+slant));
      });
      return { clipPath: 'polygon('+points.join(',')+')' };
    });
    const anim = el.animate(frames, duration);
    const stop = () => anim.cancel();
    const edits = new MutationObserver(stop);
    edits.observe(el,{subtree:true,attributes:true,childList:true,characterData:true});
    const box = new ResizeObserver(() => {
      const now = el.getBoundingClientRect();
      if (Math.abs(rect.width-now.width) > .5 || Math.abs(rect.height-now.height) > .5) stop();
    });
    box.observe(el);
    quiet.addEventListener('change',stop);
    addEventListener('resize',stop);
    addEventListener('beforeprint',stop);
    addEventListener('hashchange',stop);
    el.addEventListener('focusin',stop);
    function done() {
      edits.disconnect();
      box.disconnect();
      quiet.removeEventListener('change',stop);
      removeEventListener('resize',stop);
      removeEventListener('beforeprint',stop);
      removeEventListener('hashchange',stop);
      el.removeEventListener('focusin',stop);
    }
    anim.finished.then(done,done);
  }
  const lines = all('.tt-lines');
  if (lines.length && !quiet.matches && 'IntersectionObserver' in window && 'ResizeObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting && e.intersectionRatio > 0) {
        io.unobserve(e.target);
        revealLines(e.target);
      }
    }, { threshold: .01 });
    const later = lines.filter(el => el.getBoundingClientRect().top >= innerHeight);
    Promise.resolve(document.fonts?.ready).then(() => {
      for (const el of later) if (el.getBoundingClientRect().top >= innerHeight) io.observe(el);
    });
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

  // A list owns its preview lane. Top and translate share the same percentage
  // so both ends stay inside the list, even after a resize. Never chase a
  // pointer across the text, a neighbouring column or a keyboard selection.
  all('.tt-index[data-follow]').forEach(list => {
    const fine = matchMedia('(hover:hover) and (pointer:fine)');
    const place = (event, follow) => {
      if (!fine.matches || (follow && (quiet.matches || event.pointerType === 'touch'))) return;
      const row = event.target.closest('li');
      if (row?.parentElement !== list) return;
      const pic = row.querySelector('.tt-index__pic');
      if (!pic || event.target === pic || getComputedStyle(pic).position !== 'absolute') return;
      const item = row.getBoundingClientRect(), box = list.getBoundingClientRect();
      const h = pic.getBoundingClientRect().height, room = box.height - h;
      if (room <= 0) return;
      const center = item.top + item.height/2;
      const y = follow ? center+(event.clientY-center)*.6 : center;
      const t = Math.max(0, Math.min(1, (y-box.top-h/2)/room));
      pic.style.setProperty('--tt-spot', (100*t).toFixed(2)+'%');
    };
    list.addEventListener('focusin', e => place(e,false));
    list.addEventListener('pointerover', e => place(e,false));
    list.addEventListener('pointermove', e => place(e,true));
  });

})();
