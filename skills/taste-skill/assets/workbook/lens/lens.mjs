const instances = new WeakMap();

export function mount(root, options = {}) {
  instances.get(root)?.();
  const part = name => root.querySelector('[data-lens-' + name + ']');
  const stage = part('stage'), map = part('map'), toggle = part('toggle');
  const plus = part('plus'), minus = part('minus'), level = part('level');
  const art = stage.firstElementChild;
  const previous = art.style.transform;
  const originalLevel = level.textContent;
  const copy = document.createElement('span');
  const box = document.createElement('span');
  copy.className = 'wb-lens-copy';
  box.className = 'wb-lens-frame';
  copy.setAttribute('aria-hidden', 'true');
  copy.append(art.cloneNode(true), box);
  map.append(copy);

  const events = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal: events.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const limit = clamp(Number(options.maxZoom) || 8, 2, 16);
  const initial = clamp(Number(options.zoom) || 3, 2, limit);
  const home = {x: 0, y: 0, size: 1, flight: 0};
  let view = home, goal = home, frame = 0, drag = null, moved = false;

  // One normalized rectangle drives both images, including intermediate frames.
  function paint(next) {
    view = next;
    const {x, y, size, flight} = view;
    const k = 1 - flight;
    if (k > 0 && k < 1) {
      const a = stage.getBoundingClientRect(), b = map.getBoundingClientRect();
      if (b.width && b.height) {
        const dx = 100 * k * (a.left - b.left) / b.width;
        const dy = 100 * k * (a.top - b.top) / b.height;
        const sx = 1 + k * (a.width / b.width - 1);
        const sy = 1 + k * (a.height / b.height - 1);
        copy.style.transform = `translate(${dx}%,${dy}%) scale(${sx},${sy})`;
      }
    } else copy.style.transform = '';
    copy.style.visibility = flight ? 'visible' : '';
    box.style.opacity = clamp(2 * flight - 1, 0, 1);
    box.style.transform = `translate(${100 * x / size}%,${100 * y / size}%)`;
    box.style.width = box.style.height = 100 * size + '%';
    art.style.transform = flight
      ? `scale(${1 / size}) translate(${-100 * x}%,${-100 * y}%)` : previous;
  }

  function go(x, y, size, duration = 300) {
    cancelAnimationFrame(frame);
    const from = view, wasOpen = goal.flight;
    goal = size >= 1 ? home : {
      x: clamp(x, 0, 1 - size), y: clamp(y, 0, 1 - size), size, flight: 1
    };
    if (goal.flight !== wasOpen) {
      if (drag) { moved = true; release(); }
      if (!goal.flight && [map, plus, minus].includes(document.activeElement))
        toggle.focus({preventScroll: true});
      root.toggleAttribute('data-lens-open', !!goal.flight);
      stage.setAttribute('aria-pressed', !!goal.flight);
    }
    if (goal.flight !== from.flight)
      duration = 590 * Math.max(.45, Math.abs(goal.flight - from.flight));
    const value = Math.round(100 / goal.size) + '%';
    if (level.textContent !== value) level.textContent = value;
    plus.setAttribute('aria-disabled', goal.size <= 1 / limit);
    if (!duration || reduce.matches || (goal === home && !from.flight)) return paint(goal);
    const start = performance.now();
    function step(now) {
      const p = clamp((now - start) / duration, 0, 1);
      if (p === 1) return paint(goal);
      const t = 1 - (1 - p) ** 3 * (1 + 3 * p);
      const mix = key => from[key] + (goal[key] - from[key]) * t;
      paint({x: mix('x'), y: mix('y'), size: mix('size'), flight: mix('flight')});
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }

  function change(delta) {
    const size = 1 / clamp(1 / goal.size + delta, 1, limit);
    const shift = (goal.size - size) / 2;
    go(goal.x + shift, goal.y + shift, size);
  }

  function point(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    return [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height];
  }

  function openOrClose(event) {
    if (event.detail && event.currentTarget === stage && moved) return;
    if (goal.flight) return go(0, 0, 1);
    const [x, y] = event.detail && event.currentTarget === stage ? point(event) : [.5, .5];
    const size = 1 / initial;
    go(x - size / 2, y - size / 2, size);
  }

  function release() {
    if (!drag) return;
    const {el, id} = drag;
    drag = null;
    if (el.hasPointerCapture(id)) el.releasePointerCapture(id);
  }

  for (const el of [stage, map]) {
    on(el, 'pointerdown', e => {
      if (e.button || !e.isPrimary) return;
      moved = false;
      if (view.flight !== 1 || !goal.flight) return;
      const [x, y] = point(e);
      const v = view;
      const jump = el === map && (x < v.x || y < v.y || x > v.x + v.size || y > v.y + v.size);
      if (jump) go(x - v.size / 2, y - v.size / 2, v.size, 0);
      else if (v !== goal) go(v.x, v.y, v.size, 0);
      drag = {el, id: e.pointerId, x, y, origin: view};
      el.setPointerCapture(e.pointerId);
    });
    on(el, 'pointermove', e => {
      if (drag?.id !== e.pointerId) return;
      const [x, y] = point(e);
      const dx = x - drag.x, dy = y - drag.y;
      if (!moved && Math.hypot(dx * el.clientWidth, dy * el.clientHeight) < 3) return;
      moved = true;
      const v = drag.origin, sign = el === map ? 1 : -v.size;
      go(v.x + sign * dx, v.y + sign * dy, v.size, 0);
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
      on(el, name, e => { if (drag?.id === e.pointerId) release(); });
  }

  on(stage, 'click', openOrClose);
  on(toggle, 'click', openOrClose);
  on(plus, 'click', () => change(1));
  on(minus, 'click', () => change(-1));
  on(map, 'click', e => {
    if (e.detail && moved) return;
    const [x, y] = e.detail ? point(e) : [.5, .5];
    go(x - goal.size / 2, y - goal.size / 2, goal.size, 160);
  });
  const arrows = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
  on(root, 'keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || !goal.flight) return;
    const direction = arrows[e.key];
    if (!direction && !['Escape', '+', '=', '-'].includes(e.key)) return;
    e.preventDefault();
    if (drag) { moved = true; release(); }
    if (e.key === 'Escape') go(0, 0, 1);
    else if (direction) {
      const [x, y] = direction;
      go(goal.x + x * goal.size / 5, goal.y + y * goal.size / 5, goal.size, 145);
    } else change(e.key === '-' ? -1 : 1);
  });
  on(reduce, 'change', () => {
    if (reduce.matches) { cancelAnimationFrame(frame); paint(goal); }
  });

  function cleanup() {
    if (events.signal.aborted) return;
    events.abort();
    cancelAnimationFrame(frame);
    release();
    root.removeAttribute('data-lens-open');
    stage.setAttribute('aria-pressed', 'false');
    plus.removeAttribute('aria-disabled');
    art.style.transform = previous;
    level.textContent = originalLevel;
    copy.remove();
    instances.delete(root);
  }
  instances.set(root, cleanup);
  return cleanup;
}
