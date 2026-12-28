// Turn a single bound cover. The same decoded photograph fills both halves.
for (const root of document.querySelectorAll('taste-spread')) {
  const stage = root.querySelector('[data-book-stage]');
  const slot = stage?.querySelector('[data-binding]');
  const book = slot?.querySelector('.ts-book');
  const lid = book?.querySelector('.ts-lid');
  const intro = stage?.querySelector('[data-book-intro]');
  const pages = root.querySelector('[data-pages]');
  const art = pages?.querySelector('img');
  if (!lid || !intro || !art || !('ResizeObserver' in window)) continue;

  const media = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const base = document.createElement('div'), inside = document.createElement('div');
  base.className = 'ts-base';
  inside.className = 'ts-obverse';
  function ease(n) {
    const t = Math.min(1, Math.max(0, n));
    return t * t * (3 - 2 * t);
  }
  let active, frame, last, x, y, scale, tilt, run, half, small;
  let opening = 0, prior = 0;
  function draw() {
    frame = 0;
    if (!active) return;
    let p = Math.min(1, Math.max(0, -root.getBoundingClientRect().top / run));
    // Some browsers jump straight to the fragment. Show the turn even
    // then. Never move the viewport or delay a user's reversal.
    if (p < prior) opening = 0;
    prior = p;
    if (last != null && opening && p > last) {
      const shown = (performance.now() - opening) / 650;
      if (shown >= 1) opening = 0;
      else p = Math.min(p, Math.max(last + .075, shown));
      next();
    }
    if (p === last) return;
    last = p;
    const move = ease((p - .055) / .46), open = ease((p - .17) / .81);
    const centre = move * half * (1 - ease((open - .3) / .68));
    const away = small ? 0 : ease(p / .305);
    book.style.transform = 'translate3d(' + (x * move - centre) + 'px,' + y * move + 'px,0) rotate(' +
      tilt * (1 - move) + 'deg) scale(' + (1 + (scale - 1) * move) + ')';
    // Guard the closed cover when a compositor flattens preserve-3d.
    inside.style.visibility = open > .5 ? 'visible' : 'hidden';
    lid.style.transform = 'rotateY(' + -180 * open + 'deg)';
    book.style.setProperty('--shade', (.45 * Math.sin(open * Math.PI)).toFixed(3));
    intro.style.transform = 'translateX(' + -away * 32 + '%)';
    intro.style.opacity = 1 - ease((away - .18) / .82);
    intro.style.pointerEvents = away === 1 ? 'none' : '';
  }
  function next() {
    if (active && !frame) frame = requestAnimationFrame(draw);
  }
  function measure() {
    if (!root.isConnected) return;
    const area = stage.getBoundingClientRect(), box = slot.getBoundingClientRect();
    const enable = !media.matches && art.naturalWidth && box.width > 0 &&
      area.height <= innerHeight + 1 && area.height >= innerHeight * .85;
    if (!!enable !== !!active) {
      active = !!enable;
      root.toggleAttribute('data-turn', active);
      if (active) {
        base.append(art);
        book.prepend(base);
        lid.append(inside);
        addEventListener('scroll', next, { passive: true });
      } else {
        pages.prepend(art);
        base.remove();
        inside.remove();
        removeEventListener('scroll', next);
        for (const prop of ['opacity','transform','pointer-events']) intro.style.removeProperty(prop);
        for (const el of [lid, book]) el.style.removeProperty('transform');
      }
    }
    if (!active) {
      pages.style.removeProperty('top');
      root.removeAttribute('data-book-flow');
      return;
    }
    // Stacked copy scrolls away. Beside the book it must yield to the left page.
    small = intro.offsetTop + intro.offsetHeight <= slot.offsetTop + 1;
    root.toggleAttribute('data-book-flow', small);
    const src = art.currentSrc || art.src;
    inside.style.setProperty('--page-image', 'url(' + JSON.stringify(src) + ')');
    const height = area.height;
    x = area.x + area.width / 2 - box.x;
    y = small ? 0 : area.y + area.height * .525 - box.y - box.height / 2;
    scale = Math.min(area.width * .445 / box.width, height * .74 / box.height);
    half = box.width * scale * .46;
    run = small ? Math.max(100, box.y - area.y - Math.max(8, (slot.offsetTop - intro.offsetTop - intro.offsetHeight) / 2))
      : root.getBoundingClientRect().height - area.height;
    if (small) pages.style.top = run + 'px';
    else pages.style.removeProperty('top');
    tilt = parseFloat(getComputedStyle(book).getPropertyValue('--book-angle') || '-6deg');
    book.style.setProperty('--book-eye', box.width * 6 + 'px');
    last = null;
    draw();
  }
  const obs = new ResizeObserver(measure);
  obs.observe(slot);
  obs.observe(stage);
  media.addEventListener('change', measure);
  art.addEventListener('load', measure);
  art.addEventListener('error', measure);
  addEventListener('resize', measure);
  // Arm smooth scrolling only for the native fragment jump. Let the browser
  // handle the link, keyboard focus, the URL and Back.
  intro.addEventListener('click', e => {
    if (!active || !pages.id || e.target.closest('a')?.hash !== '#' + pages.id) return;
    opening = performance.now();
    root.setAttribute('data-opening', '');
    requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute('data-opening')));
  });
  // Shift+Tab can return to the opener while the spread is still on screen.
  stage.addEventListener('focusin', e => {
    if (active && last > .16 && e.target.matches(':focus-visible') && (intro.contains(e.target) || e.target.closest('header')))
      root.scrollIntoView({ behavior: 'instant' });
  });
  measure();
}
