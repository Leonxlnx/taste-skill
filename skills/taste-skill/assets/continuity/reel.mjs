// A small latest-frame queue for real local photographs or rendered views.
// One still remains usable without the player. No canvas or video decoder.
export function reel(image, sources, options = {}) {
  const { current = 0, onframe, onerror, keep = 7, warm = true } = options;
  const page = image?.ownerDocument;
  const win = page?.defaultView;
  const valid = i => Number.isInteger(i) && i >= 0 && i < sources.length;
  if (!win || image.tagName !== 'IMG' || image.hasAttribute('srcset') || image.closest('picture') ||
      !Array.isArray(sources) || !valid(current) || !Number.isInteger(keep) || keep < 1 || keep > 24)
    throw TypeError('Use one plain image, a list of frame paths, a valid starting index and a cache size of 1–24.');
  const frames = Array.from(sources, value => {
    if (typeof value !== 'string' || !value.trim()) throw TypeError('Missing frame path.');
    const url = new URL(value, page.baseURI);
    if (!['http:','https:','file:'].includes(url.protocol) || url.protocol !== page.location.protocol ||
        url.host !== page.location.host || url.username || url.password)
      throw TypeError('Use frames on this page’s origin.');
    return url.href;
  });
  const active = new Map(), ready = new Map();
  let dead = false, near = !win.IntersectionObserver, timer = null;
  let shown = current, wanted = current, failed = -1, direction = 1;

  function visible() { return !dead && near && !page.hidden; }
  function stopWarm() {
    if (timer !== null) win.clearTimeout(timer);
    timer = null;
  }
  function prefetch() {
    stopWarm();
    if (!visible() || !warm || keep < 2 || win.navigator.connection?.saveData ||
        win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    timer = win.setTimeout(() => {
      timer = null;
      if (!visible() || shown !== wanted) return;
      const next = shown + direction;
      if (valid(next) && !ready.has(next)) load(next);
    }, 140);
  }
  function paint() {
    if (!visible() || failed === wanted) return;
    if (shown === wanted) return;
    const frame = ready.get(wanted);
    if (!frame) { load(wanted); return; }
    ready.delete(wanted);
    ready.set(wanted, frame);
    shown = wanted;
    image.src = frame.src;
    onframe?.(shown);
    prefetch();
  }
  function complete(i, frame, good) {
    active.delete(i);
    if (dead) return;
    if (good && visible()) {
      ready.set(i, frame);
      while (ready.size > keep) ready.delete(ready.keys().next().value);
    } else if (!good && i === wanted) {
      failed = i;
      onerror?.(i);
    }
    paint();
  }
  function load(i) {
    if (active.has(i) || active.size >= 2) return;
    const frame = new win.Image();
    active.set(i, frame);
    frame.decoding = 'async';
    const ok = () => complete(i, frame, frame.naturalWidth > 0);
    const bad = () => complete(i, frame, false);
    if (!frame.decode) {
      frame.onload = ok;
      frame.onerror = bad;
    }
    frame.src = frames[i];
    if (frame.decode) frame.decode().then(ok, bad);
  }
  function seek(i) {
    if (dead) return;
    if (!valid(i)) throw RangeError('Choose an integer within the sequence.');
    if (wanted !== i) {
      direction = Math.sign(i - wanted);
      wanted = i;
      stopWarm();
    }
    failed = -1;
    paint();
  }
  function update() {
    if (visible()) paint();
    else { stopWarm(); ready.clear(); }
  }
  const observer = win.IntersectionObserver && new win.IntersectionObserver(entries => {
    near = entries[entries.length-1].isIntersecting;
    update();
  }, { rootMargin: '320px' });
  observer?.observe(image);
  page.addEventListener('visibilitychange', update);
  function destroy() {
    dead = true;
    stopWarm();
    observer?.disconnect();
    page.removeEventListener('visibilitychange', update);
    active.clear();
    ready.clear();
  }
  return { seek, destroy };
}
