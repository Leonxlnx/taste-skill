for (const root of document.querySelectorAll('[data-part="logo-row"]')) {
  const track = root.querySelector('.stock-track'),
    list = track.firstElementChild;
  if (list.children.length < 6) continue;
  const copy = list.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  track.append(copy);
  // Reading the content holds it still. The play button is not content:
  // its focus (including the sticky hover after a tap) must not block Resume.
  const hover = matchMedia('(hover: hover)');
  function allowed() {
    if (frame.matches(':focus-within') && !pause.matches(':focus')) return false;
    return pause.matches(':focus-visible,:hover') || !hover.matches || !frame.matches(':hover');
  }
  function reset() {}
  function still() {
    copy.hidden = true;
    delete frame.dataset.drift;
    track.style.transform = '';
  }
  function draw(t) {
    track.style.transform = 'translateX(' + (-50 * (t % 28000)) / 28000 + '%)';
  }
  function layout() {
    if (reduce.matches) still();
    else {
      copy.hidden = false;
      frame.dataset.drift = '';
    }
  }
  const frame = root.querySelector('.part-frame');
  const pause = frame.querySelector('.pause');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false,
    paused = root.dataset.playback === 'manual',
    last = 0,
    elapsed = 0,
    raf = 0;
  function tick(now) {
    elapsed += last ? now - last : 0;
    last = now;
    draw(elapsed);
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(raf);
    last = 0;
    pause.hidden = reduce.matches;
    if (reduce.matches) still();
    const running = visible && !paused && !reduce.matches && !document.hidden && allowed();
    frame.dataset.running = String(running);
    if (running) raf = requestAnimationFrame(tick);
  }
  if (paused) { pause.textContent = '▷'; pause.setAttribute('aria-label','Start playback'); }
  pause.hidden = false;
  pause.onclick = () => {
    paused = !paused;
    pause.textContent = paused ? '▷' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? 'Resume playback' : 'Pause playback');
    sync();
  };
  for (const event of ['pointerenter', 'pointerleave'])
    pause.addEventListener(event, () => setTimeout(sync));
  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !visible) reset();
    visible = entry.isIntersecting;
    sync();
  }).observe(frame);
  layout();
  reduce.addEventListener('change', layout);
  for (const event of ['pointerenter', 'pointerleave', 'focusin', 'focusout'])
    frame.addEventListener(event, () => setTimeout(sync));
}
