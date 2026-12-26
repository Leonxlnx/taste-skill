// CSS pixels on the page, intrinsic pixels on the material. Angles in degrees.
function finitePair(p) {
  return Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
}
function check(image,point,angle) {
  if (!finitePair(image) || !finitePair(point) ||
      !point.every((v,i)=>v>0 && v<image[i]))
    throw new RangeError('Choose a pivot inside the source image.');
  if (!Number.isFinite(angle) || Math.abs(angle)>90 || angle===0)
    throw new RangeError('Turn up to a quarter revolution.');
}

// Call once per resize. `at(p)` gives the uniform CSS pixels per source pixel.
// The source pivot remains exactly under the target anchor, even mid-turn.
export function rollPlan({ viewport, image, pivot, anchor=[.5,.5], angle=-90 }) {
  check(image,pivot,angle);
  if (!finitePair(viewport) || viewport.some(x=>x<=0) ||
      !finitePair(anchor) || anchor.some(x=>x<0 || x>1))
    throw new RangeError('Use positive viewport dimensions and a fractional anchor.');
  const [w,h]=viewport, [ax,ay]=anchor, [iw,ih]=image, [px,py]=pivot;
  const radians=angle*Math.PI/180;
  // Inverse-project all four screen corners. The tightest of the four image
  // edges sets the minimum uniform scale. Allow one pixel for raster rounding.
  function cover(a) {
    const c = Math.cos(a), s = Math.sin(a);
    let scale = 0;
    for (const x of [-ax * w - 1, (1 - ax) * w + 1]) {
      for (const y of [-ay * h - 1, (1 - ay) * h + 1]) {
        const u = x * c + y * s;
        const v = y * c - x * s;
        scale = Math.max(scale, -u / px, u / (iw - px), -v / py, v / (ih - py));
      }
    }
    return scale;
  }


  const start=cover(0), end=cover(radians), span=Math.sin(radians);
  if (!span || !Number.isFinite(start+end))
    throw new RangeError('Use a visible turn and an interior pivot.');
  return {
    x:w*ax, y:h*ay, start, end,
    at(t) {
      if (!Number.isFinite(t)) throw new TypeError('Expected finite progress.');
      const a = radians*Math.max(0,Math.min(1,t));
      // Each intermediate rotation is a positive linear combination of
      // the endpoint matrices. Apply those same weights to the cover scales.
      const scale=(Math.sin(radians-a)*start+Math.sin(a)*end)/span;
      return {angle:a,scale};
    }
  };
}

export function registeredRoll(stage, options) {
  const {
    controls, pivot, matte, angle = -90, anchor = [.5,.5], duration = 1320,
    onFrame = () => {}, onSelect = () => {}
  } = options;
  const plate = stage.querySelector('[data-roll-plate]');
  const photo = plate?.querySelector('img');
  const field = plate?.querySelector('[data-roll-matte]');
  const upright = plate?.querySelector('[data-roll-upright]');
  const buttons = controls?.querySelectorAll('[data-roll-to]');
  const track = controls?.querySelector('[data-roll-track]');
  if (!photo || stage.hasAttribute('data-roll-ready') || buttons?.length!==2 ||
      [...buttons].map(b=>b.dataset.rollTo).sort().join()!=='0,1')
    throw new TypeError('Use an unmounted image plate and a pair of view buttons.');
  if (!Number.isFinite(duration) || duration<0 || ![onFrame,onSelect].every(f=>typeof f==='function'))
    throw new TypeError('Use a nonnegative duration in ms and callable handlers.');
  const iw = Number(photo.getAttribute('width'));
  const ih = Number(photo.getAttribute('height'));
  check([iw,ih], pivot, angle);
  if (matte && (!field || !Array.isArray(matte) || matte.length<3 || !matte.every(finitePair)))
    throw new TypeError('Supply a matte layer and its polygon in image pixels.');
  const [px, py] = pivot;
  const ac = new AbortController();
  const listen = (element, type, fn) => element.addEventListener(type, fn, { signal: ac.signal });
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fx = px / iw * 100;
  const fy = py / ih * 100;
  let plan, ax, ay;
  let p = 0, selected = -1, raf = 0, drag = null, dead = false, change = 0;

  const undo=[];
  function preserve(node,props) {
    if (!node) return;
    for(const prop of props.split(' ')) {
      const v=node.style.getPropertyValue(prop), priority=node.style.getPropertyPriority(prop);
      undo.push(()=>node.style.setProperty(prop,v,priority));
    }
  }
  preserve(plate,'transform-origin transform left top width height');
  preserve(upright,'transform left top width height');
  if (matte) preserve(field,'clip-path');
  for(const button of buttons){
    const was=button.getAttribute('aria-pressed');
    undo.push(()=>was===null?button.removeAttribute('aria-pressed'):button.setAttribute('aria-pressed',was));
  }

  plate.style.transformOrigin = fx + '% ' + fy + '%';
  if (matte && field) {
    const points = matte.map(([x, y]) => x / iw * 100 + '% ' + y / ih * 100 + '%');
    field.style.clipPath = 'polygon(' + points.join(',') + ')';
  }
  if (upright) {
    upright.style.left = fx + '%';
    upright.style.top = fy + '%';
  }

  function measure() {
    const w=stage.clientWidth, h=stage.clientHeight;
    if (dead || !w || !h) return;
    const goal = typeof anchor==='function'?anchor(w,h):anchor;
    plan=rollPlan({viewport:[w,h],image:[iw,ih],pivot:[px,py],anchor:goal,angle});
    [ax,ay]=goal;
    plate.style.left = plan.x+'px';
    plate.style.top = plan.y+'px';
    plate.style.width = iw*plan.start+'px';
    plate.style.height = ih*plan.start+'px';
    if (upright) {
      upright.style.width = w+'px';
      upright.style.height = h+'px';
    }
    paint(p);
  }

  function paint(value) {
    p = Math.min(1, Math.max(0, value));
    if (!plan || dead) return;
    const { angle:a, scale }=plan.at(p);
    const k=scale/plan.start;
    plate.style.transform = 'translate(' + -fx + '%, ' + -fy + '%) rotate(' + a + 'rad) scale(' + k + ')';
    if (upright) {
      upright.style.transform = 'rotate(' + -a + 'rad) scale(' + 1 / k + ') translate(' +
        -ax * 100 + '%, ' + -ay * 100 + '%)';
    }
    onFrame(p);
  }

  function stopDrag() {
    if (!drag) return;
    const { surface, id } = drag;
    drag = null;
    if (surface.hasPointerCapture(id)) surface.releasePointerCapture(id);
  }

  function go(index, instant = false) {
    if (dead) return;
    const request = ++change;
    const next = index ? 1 : 0;
    stopDrag();
    cancelAnimationFrame(raf);
    if (selected !== next) {
      selected = next;
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(Number(button.dataset.rollTo) === selected));
      }
      onSelect(selected);
      if (request!==change || dead) return;
    }
    if (instant || reduced.matches || duration <= 0 || p === next) {
      paint(next);
      return;
    }

    // Re-enter the same cosine curve after a drag or mid-flight reversal.
    const from = Math.acos(1 - 2 * p) / Math.PI;
    const started = performance.now();
    function step(now) {
      if (dead || request!==change) return;
      const t = from + (next ? 1 : -1) * Math.max(0, now - started) / duration;
      if (next ? t >= 1 : t <= 0) {
        paint(next);
      } else {
        paint((1 - Math.cos(Math.PI * t)) / 2);
        if (!dead && request===change) raf = requestAnimationFrame(step);
      }
    }
    raf = requestAnimationFrame(step);
  }

  function enableDrag(surface) {
    const isTrack = surface === track;
    listen(surface, 'pointerdown', e => {
      if (drag || !e.isPrimary || e.button !== 0 || (!isTrack && reduced.matches)) return;
      if(e.target.closest?.('button,a,input,select,textarea,[contenteditable]')) return;
      const rect = surface.getBoundingClientRect();
      if (!rect.width) return;
      change++;
      cancelAnimationFrame(raf);
      drag = { surface, id: e.pointerId, rect, x: e.clientX, start: p, moved: false };
      surface.setPointerCapture(e.pointerId);
    });
    listen(surface, 'pointermove', e => {
      if (drag?.id !== e.pointerId || reduced.matches) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 4) return;
      drag.moved = true;
      const { left, width } = drag.rect;
      paint(isTrack ? (e.clientX - left) / width : drag.start + dx / (width * 0.55));
    });
    listen(surface, 'pointerup', e => {
      if (drag?.id !== e.pointerId) return;
      const { left, width } = drag.rect;
      if (drag.moved) go(p >= 0.5);
      else if (isTrack) go(e.clientX >= left + width / 2);
      else go(1 - selected);
    });
    const restore = e => {
      if (drag?.id === e.pointerId) go(selected);
    };
    listen(surface, 'lostpointercapture', restore);
    listen(surface, 'pointercancel', restore);
  }

  for (const button of buttons) {
    listen(button, 'click', e => go(Number(button.dataset.rollTo), e.detail === 0));
  }
  listen(controls, 'keydown', e => {
    if (![...buttons].includes(e.target) || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const keys = { ArrowLeft: 0, Home: 0, ArrowRight: 1, End: 1 };
    if (!Object.hasOwn(keys, e.key)) return;
    e.preventDefault();
    go(keys[e.key], true);
    controls.querySelector('[data-roll-to="' + selected + '"]')?.focus({ preventScroll: true });
  });
  listen(reduced, 'change', () => go(selected, true));
  enableDrag(stage);
  if (track) enableDrag(track);

  const observer = new ResizeObserver(measure);
  function destroy() {
    if (dead) return;
    dead=true;
    stopDrag();
    cancelAnimationFrame(raf);
    observer.disconnect();
    ac.abort();
    stage.removeAttribute('data-roll-ready');
    for (const restore of undo) restore();
  }
  try {
    stage.setAttribute('data-roll-ready', '');
    go(0, true);
    measure();
    observer.observe(stage);
  } catch (error) {
    destroy();
    throw error;
  }

  return {go, get value(){return p;}, destroy};
}
