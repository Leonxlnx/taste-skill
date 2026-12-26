// A single photo can use a monochrome overlay. Two different registered
// pictures still work. The native slider is the keyboard / assistive control.
for (const root of document.querySelectorAll('[data-part="compare"]')) {
  const frame = root.querySelector('figure'),
    stage = frame.querySelector('.tonal-stack'),
    range = frame.querySelector('input');
  if (frame.hasAttribute('data-tones') &&
      !CSS.supports('mix-blend-mode: saturation')) continue;
  frame.dataset.ready = '';
  range.parentElement.hidden = false;
  function update() {
    frame.style.setProperty('--cut', range.value + '%');
    const unit = range.dataset.unit;
    if (unit) range.setAttribute('aria-valuetext', range.value + '% ' + unit);
  }
  range.addEventListener('input', update);
  update();

  function move(x) {
    const box = stage.getBoundingClientRect();
    const previous = range.value;
    range.value = Math.round((100 * (x - box.left)) / box.width);
    if (range.value !== previous) range.dispatchEvent(new Event('input', { bubbles: true }));
  }
  // Wait for horizontal intent. A finger scrolling the page over the photo
  // should leave the proof untouched. Release also accepts a single tap.
  let start;
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || start) return;
    const handle = stage.querySelector(':scope > i')?.getBoundingClientRect();
    const onHandle = handle && e.clientX >= handle.left && e.clientX <= handle.right &&
      e.clientY >= handle.top && e.clientY <= handle.bottom;
    const box = stage.getBoundingClientRect();
    const offset = onHandle ? box.left + box.width * range.value / 100 - e.clientX : 0;
    start = { id: e.pointerId, x: e.clientX, y: e.clientY, value: range.value, offset };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (e.pointerId !== start?.id) return;
    if (!start.drag) {
      const dx = Math.abs(e.clientX - start.x), dy = Math.abs(e.clientY - start.y);
      if (Math.max(dx, dy) < 7) return;
      if (dy > dx) { start = null; return; }
      start.drag = true;
    }
    move(e.clientX + start.offset);
  });
  stage.addEventListener('pointerup', e => {
    if (e.pointerId !== start?.id) return;
    const { drag, value, x, y, offset } = start;
    start = null;
    if (drag || Math.abs(e.clientY - y) < Math.max(7, Math.abs(e.clientX - x))) move(e.clientX + offset);
    if (range.value !== value) range.dispatchEvent(new Event('change', { bubbles: true }));
  });
  stage.addEventListener('lostpointercapture', e => {
    if (e.pointerId === start?.id) start = null;
  });
}
