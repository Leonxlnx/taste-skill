// Runs in look's isolated world. A former lead often loses its selector as
// the next picture takes over. The box can sit still while its contents jump.
// Keep references here and report only a step number and pixel distance.
function sample(step) {
  const key = Symbol.for('taste.look.crop');
  const last = window[key]?.();
  delete window[key];
  if (!step || last) return last;
  const pending = [];
  const visible = img => img.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const read = img => {
    const style = getComputedStyle(img);
    if (style.objectFit !== 'cover') return;
    const side = edge => parseFloat(style['padding' + edge]) + parseFloat(style['border' + edge + 'Width']);
    const border = style.boxSizing === 'border-box';
    const w = parseFloat(style.width) - (border ? side('Left') + side('Right') : 0);
    const h = parseFloat(style.height) - (border ? side('Top') + side('Bottom') : 0);
    if (w < 96 || h < 80) return;
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const [x,y] = style.objectPosition.split(' ');
    const offset = (v, d) => v?.endsWith('%') ? d * parseFloat(v) / 100 : v?.endsWith('px') ? parseFloat(v) : NaN;
    return { w, h, x:offset(x, w - scale * img.naturalWidth), y:offset(y, h - scale * img.naturalHeight) };
  };
  for (let i = 0; i < Math.min(document.images.length, 400); i++) {
    const img = document.images[i];
    if (!img.naturalWidth || !img.naturalHeight || !visible(img)) continue;
    const box = img.getBoundingClientRect();
    if (box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth) continue;
    const start = read(img);
    if (start) pending.push({ img, src:img.currentSrc, start, crop:getComputedStyle(img).objectPosition, hidden:img.closest('[aria-hidden=true]') });
    if (pending.length === 8) break;
  }
  if (!pending.length) return;
  let frame, worst = 0;
  const until = performance.now() + 1200;
  // Only warn for a crop seen on screen before the old photo retires.
  // Swapping src in place, resizing, or choosing a new focus is legitimate.
  function watch(item) {
    const { img, start, src } = item;
    if (img.isConnected && img.currentSrc !== src) return false;
    if (img.isConnected && visible(img)) {
      if (!item.jump && getComputedStyle(img).objectPosition === item.crop) return true;
      const now = read(img);
      if (!now || start.w !== now.w || start.h !== now.h) return false;
      const jump = Math.hypot(now.x - start.x, now.y - start.y);
      if (!item.jump && jump > 3) {
        if (img.getAnimations().some(a => a.effect?.getKeyframes().some(k => k.objectPosition))) return false;
        item.jump = jump;
      }
      if (!item.jump || item.hidden || !img.closest('[aria-hidden=true]')) return true;
    }
    if (item.jump) worst = Math.max(worst, item.jump);
    return false;
  }
  function tick() {
    for (let i = pending.length - 1; i >= 0; i--) if (!watch(pending[i])) pending.splice(i, 1);
    if (pending.length && performance.now() < until) frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  window[key] = () => {
    cancelAnimationFrame(frame);
    if (worst) return { step, px:+worst.toFixed(1) };
  };
}

export async function reviewCrop(run, view, step) {
  if (view.findings.some(f => f.code === 'crop-jump')) return;
  const change = await run(sample, step);
  if (change) view.findings.push({
    level: 'review', code: 'crop-jump', where: 'step ' + change.step,
    what: 'Outgoing picture shifted ' + change.px + 'px within its frame. Keep object-position on the picture until it disappears.'
  });
}
