// Dyeplate · a cut lens and its projected fold. All sizes inside the optic
// are in plate coordinates. A radius of 1000 equals half the long axis.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const unit = x => clamp(x, 0, 1);
const hex = (x, fallback) => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x) ? x : fallback;
const rgba = (c, a) => c + Math.round(255 * unit(a)).toString(16).padStart(2, '0');
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));

function film(w, h) {
  const b = document.createElement('canvas');
  b.width = w;
  b.height = h;
  return b.getContext('2d');
}

// Make the emulsion once. The seed belongs to the paper, not the lens.
function emulsion(ctx) {
  const s = film(157, 157);
  if (!s) return null;
  const a = s.createImageData(157, 157);
  let seed = 70287;
  function ran() {
    seed = Math.imul(1664525, seed) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  }
  for (let i = 0; i < a.data.length; i += 4) {
    const v = (ran() + ran()) * 127.5;
    a.data[i] = a.data[i + 1] = a.data[i + 2] = v;
    a.data[i + 3] = 255;
  }
  s.putImageData(a, 0, 0);
  return ctx.createPattern(s.canvas, 'repeat');
}

// A ray through height v lands at y = v^3 - 3av. The derivative vanishes
// at ±√a, where the two bright folds form a cusp. Soften the singularity
// to the width of a slit lamp, and separate the focus of the two dyes.
// The long axis is stored down the tile so a whole profile is contiguous.
function negative(dye, depth, fire) {
  const h = 1176, w = 808, pitch = 2.4;
  const s = film(w, h);
  if (!s) return null;
  const img = s.createImageData(w, h);
  const out = img.data;
  const red = rgb(dye), ink = rgb(depth), hot = rgb(fire);
  let n = 0;
  for (let l = 0; l < h; ++l) {
    const x = (l - h / 2) * pitch / 1000;
    const a = .57 - x;
    const off = 123 - 450 * x - 263 * x * x;
    const spread = 377 * a * Math.sqrt(Math.max(a, 0));
    const high = off - spread, low = off + spread;
    const focus = 1 / (1 + 8 * a * a);
    const penumbra = 6 + 38 * a * a;
    const edge = 2 + 8 * a * a;
    const beam = unit(1.05 - 1.15 * x * x);
    const lip = unit(1 + 5.2 * a);
    const gate = unit(a * 2.9);
    const amber = unit(.84 - x * .87);
    for (let k = 0; k < w; ++k) {
      const y = (k - w / 2) * pitch;
      const p = y - high, q = low - y;
      const f = p / penumbra;
      const g = q / (penumbra * 1.8);
      const wash = 1 / (1 + (p / 278) ** 2);
      const entry = 1 / (1 + (Math.min(0, f) * 2) ** 2);
      const fall = 1 / (1 + (Math.min(0, g) * 2) ** 2);
      const wedge = entry * fall * gate;
      const shadow = 1 / (1 + ((p + penumbra * 1.3) / (penumbra * 2.7)) ** 2);
      const ruby = unit(.09 + .84 * wedge + .21 * wash);
      const wine = unit(.68 * shadow * (1 - entry) + .23 * (1 - amber));
      // The focused side decays more slowly, as inverse square root.
      const crest = p < 0 ? 1 / (1 + (p / edge) ** 2) : 1 / Math.sqrt(1 + p / edge);
      const echo = 1 / (1 + ((q - 6 - 12 * a) / (2 + 6 * a * a)) ** 2);
      const split = 1 / (1 + ((p - 25 * a - 4) / (1.7 + 4 * a * a)) ** 2);
      const sun = unit((1.67 * crest + .48 / (1 + f * f) + .84 * echo * gate) * lip);
      const light = unit((1.27 * crest ** 2 + .75 * split + .63 * echo * gate) * lip);
      const opacity = unit(beam * lip * (.08 * wash + .33 * shadow + .64 * wedge +
        .73 * sun + .48 * focus / (1 + (p / 92) ** 2)));
      for (let c = 0; c < 3; c++) {
        const base = (red[c] * ruby + hot[c] * (1 - ruby)) * (1 - wine) + ink[c] * wine;
        const tint = base * (1 - sun) + hot[c] * sun;
        out[n++] = tint + (255 - tint) * light;
      }
      out[n++] = opacity * 255 * unit((964 - Math.abs(y)) / 112);
    }
  }
  s.putImageData(img, 0, 0);
  return s.canvas;
}

function optic(c, turn, plate, cfg) {
  const {dye: red, depth: ink, fire, paper, aperture} = cfg;
  const white = '#fffef3';
  const t = turn;
  const b = Math.sin(t * 1.32);
  const mid = 82 * b;
  function colorize(g, stops) {
    for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
    return g;
  }
  function linear(x, y, X, Y, ...stops) {
    return colorize(c.createLinearGradient(x, y, X, Y), stops);
  }
  // Focus the radial gradient away from its optical axis. Its zero-alpha
  // final stop avoids the rectangular halo of a transformed fillRect.
  function pool(x, y, w, h, angle, fx, fy, ...stops) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(w, h);
    const g = c.createRadialGradient(fx, fy, 0, 0, 0, 1);
    c.fillStyle = colorize(g, stops);
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  // Paper exposure projected through the back bevel. The displaced edge
  // lifts off the plate on one side and pinches into a sharp contact print.
  const shift = 109 * b;
  pool(100 + shift, 105, 1660, 1070, -.05, .24, -.25,
    0,rgba(fire,.68), .61,rgba(red,.26), .84,rgba(red,.083), 1,rgba(red,0));
  pool(138 + shift, 195, 1065, 654, -.11, -.46, -.26,
    0,rgba(fire,.18), .68,rgba(red,.4), .79,rgba(ink,.52), .86,rgba(red,.33),
    .908,rgba(fire,.38), .94,rgba(fire,.15), 1,rgba(fire,0));
  pool(311 + shift, 255, 1040, 538, -.2, -.51, -.51,
    0,rgba(red,0), .731,rgba(fire,0), .796,rgba(fire,.38), .825,rgba(white,.72),
    .837,rgba(white,.12), .9,rgba(fire,.34), 1,rgba(fire,0));
  pool(319, -329 - mid, 1241, 539, .12, -.36,.43,
    0,rgba(red,0), .695,rgba(red,.23), .8,rgba(fire,.38), 1,rgba(fire,0));

  // Curved edge with two small, plane cuts. Top and bottom faces have
  // different parallax because the thick side faces the light.
  c.save();
  c.scale(1, aperture * (1 - .09 * t));
  function outline() {
    c.beginPath();
    c.moveTo(-976, 61);
    c.bezierCurveTo(-929, -505, -354, -801, 235, -618);
    c.bezierCurveTo(557, -518, 755, -358, 882, -176);
    c.lineTo(977, 66);
    c.bezierCurveTo(762, 516, 311, 687, -168, 587);
    c.bezierCurveTo(-504, 517, -739, 399, -881, 276);
    c.closePath();
  }
  const dx = 32 + 28 * b, dy = 87 - 15 * t;
  c.save();
  c.translate(dx, dy);
  outline();
  c.fillStyle = linear(-921, 156, 894, 40,
    0,ink, .04,red, .112,white, .148,fire, .31,red, .42,ink,
    .72,red, .86,fire, .92,paper, 1,red);
  c.fill();
  c.clip();
  pool(20, 8, 1026, 646, .049, .46,-.36,
    0,rgba(red,0), .7,rgba(ink,.16), .833,rgba(ink,.69),
    .94,rgba(red,.51), .956,rgba(white,.91), .97,rgba(fire,.9), 1,rgba(red,0));
  c.strokeStyle = rgba(ink, .6);
  c.lineWidth = 3;
  c.stroke();
  c.restore();

  // The cut end of the prism.
  c.beginPath();
  c.moveTo(882, -176);
  c.lineTo(882 + dx, -176 + dy);
  c.lineTo(977 + dx, 66 + dy);
  c.lineTo(977, 66);
  c.closePath();
  c.fillStyle = linear(913, -151, 953, 128, 0,fire, .56,white, 1,red);
  c.fill();

  outline();
  c.fillStyle = linear(-67, -677, -166, 641,
    0,ink, .12,red, .38,fire, .6,rgba(paper,.95), .82,red, 1,ink);
  c.fill();
  c.save();
  c.clip();

  // Dichroic coating. A displaced aperture reveals the dense dye behind
  // the clear center and the thin, overexposed lip of the front surface.
  pool(-55 - mid, -63, 1070, 752, .165, .18, .24,
    0,rgba(paper,.87), .32,rgba(fire,.68), .54,rgba(red,.94),
    .748,rgba(red,.96), .887,rgba(ink,.91), 1,rgba(red,0));
  pool(-243 + shift, -175, 913, 625, -.16, .54, .23,
    0,rgba(fire,.9), .46,rgba(red,.83), .74,rgba(ink,.19), .84,rgba(ink,.65),
    .913,rgba(red,.78), .937,rgba(fire,.89), .944,rgba(white,.72), 1,rgba(white,0));
  pool(384, -292 + mid, 884, 434, .42 + .18*t, -.67, .56,
    0,rgba(fire,.16), .64,rgba(fire,.49), .815,rgba(fire,.92),
    .917,rgba(white,.96), .934,rgba(fire,.84), .964,rgba(red,.87), 1,rgba(ink,0));
  pool(185 - shift, 137 - mid, 1008, 563, -.29, .55, -.44,
    0,rgba(white,.41), .58,rgba(white,.72), .82,rgba(fire,.53),
    .873,rgba(red,.7), .931,rgba(ink,.9), 1,rgba(ink,0));

  // The two folds and their chromatic separation are baked once.
  c.save();
  c.translate(-95 + b * 187, 7 - mid * 1.54);
  c.rotate(.054 + t * .24);
  c.transform(0, 1, 1, 0, 0, 0);
  c.drawImage(plate, -969.6, -1411.2, 1939.2, 2822.4);
  c.restore();

  // Internal reflection off the polished underside. A narrow, curved burn
  // is broken up by the same surface the broad caustic is passing through.
  pool(74 - shift, -246 + mid, 1104, 702, -.13 + t * .13, .25, -.59,
    0,rgba(white,0), .68,rgba(white,0), .828,rgba(white,.14),
    .885,rgba(white,.74), .891,rgba(white,.96), .895,rgba(fire,.78),
    .903,rgba(fire,.32), .951,rgba(red,.46), 1,rgba(red,0));
  pool(-26, 124, 975, 525, .068, -.62, -.64,
    0,rgba(white,0), .837,rgba(white,0), .913,rgba(red,.34),
    .953,rgba(fire,.79), .954,rgba(white,.88), .959,rgba(white,.38), 1,rgba(red,0));

  // A pair of specular images of the same slit; the second is dispersed.
  for (let i = 0; i < 2; i++) {
    c.save();
    c.translate(-46 * b, (-8 + i * 19) * (1 - .35 * b));
    c.beginPath();
    c.moveTo(-947, -48);
    c.bezierCurveTo(-872, -533, -306, -737, 183 + shift, -576 + mid);
    c.bezierCurveTo(-337, -696 + mid * .2, -837, -503, -947, -48);
    c.fillStyle = linear(-920,-214,205,-450,
      0,rgba(white,0), .25,rgba(white,.4), .38,white, .56,rgba(fire,.78), 1,rgba(white,0));
    c.globalAlpha = i ? .41 : .96;
    c.fill();
    c.restore();
  }
  c.restore();
  outline();
  c.strokeStyle = linear(-874,-283,692,568,
    0,white, .24,rgba(fire,.45), .52,rgba(ink,.57), .74,white, 1,rgba(red,.88));
  c.lineWidth = 3.2;
  c.stroke();
  c.restore();
}

const defaults = {
  dye: '#ee1830', depth: '#33072f', fire: '#ffa013', paper: '#f7f3eb',
  side: 'auto', quiet: .34, x: null, y: null, angle: null, scale: 1,
  aperture: 1, intensity: 1, grain: .1, turn: 0
};
function read(input) {
  const cfg = {...defaults, ...input};
  if (!['left','right','top','bottom','auto'].includes(cfg.side)) cfg.side='auto';
  for (const k of ['dye','depth','fire','paper']) cfg[k] = hex(cfg[k], defaults[k]);
  function limit(k, a, b) {
    cfg[k] = Number.isFinite(cfg[k]) ? clamp(cfg[k], a, b) : defaults[k];
  }
  limit('x', -.5, 1.5); limit('y', -.5, 1.5); limit('angle', -360, 360);
  limit('quiet', 0, .8); limit('scale', .1, 3); limit('aperture', .44, 1.22);
  limit('intensity', 0, 1); limit('grain', 0, .4); limit('turn', -1, 1);
  return cfg;
}

/** Give the canvas a CSS size in both axes. Drag horizontally or use
 * arrow keys. The interactive option is read once, at mount time. */
export function dyeplate(canvas, options = {}) {
  if (!canvas || typeof window==='undefined') return null;
  const ctx = canvas.getContext?.('2d');
  if (!ctx) return null;
  let cfg = read(options);
  const interactive = options.interactive !== false;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const on = (el, name, fn) => el.addEventListener(name, fn, {signal: events.signal});
  const grain = emulsion(ctx);
  let frame = 0, last = 0, turn = cfg.turn, visible = true, destroyed = false;
  let key = '', plate, drag = null;

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const px = Math.min(window.devicePixelRatio || 1, 2,
      Math.sqrt(1900000 / (w * h)), 2800 / Math.max(w, h));
    const W = Math.max(1, Math.round(w * px)), H = Math.max(1, Math.round(h * px));
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;
    const side = cfg.side === 'auto' ? (w < h * 1.12 ? 'top' : 'left') : cfg.side;
    const tall = side === 'top' || side === 'bottom';
    const flipX = side === 'right', flipY = side === 'bottom';
    const x = cfg.x ?? (tall ? .535 : flipX ? .26 : .74);
    const y = cfg.y ?? (tall ? flipY ? .30 : .70 : .515);
    const angle = cfg.angle ?? (tall ? -31 : -46);
    const r = cfg.scale * (tall ? Math.min(W * .59, H * .353) : Math.min(W * .392, H * .618));
    ctx.fillStyle = cfg.paper;
    ctx.fillRect(0, 0, W, H);
    if (cfg.intensity) {
      const col = cfg.dye + cfg.depth + cfg.fire;
      if (key !== col) {
        plate = negative(cfg.dye, cfg.depth, cfg.fire);
        key = col;
      }
      if (!plate) return;
      ctx.save();
      ctx.translate(W * x, H * y);
      ctx.scale((flipX ? -r : r) / 1000, (flipY ? -r : r) / 1000);
      ctx.rotate((angle + turn * 6.5) * Math.PI / 180);
      optic(ctx, turn, plate, cfg);
      ctx.restore();
    }
    // Return the chosen margin exactly to stock color, through a soft knee.
    if (cfg.quiet || cfg.intensity < 1) {
      const g = ctx.createLinearGradient(flipX ? W : 0, flipY ? H : 0,
        tall || flipX ? 0 : W, tall && !flipY ? H : 0);
      if (cfg.quiet) {
        g.addColorStop(0, cfg.paper);
        g.addColorStop(cfg.quiet, cfg.paper);
        for (let j = 1; j <= 10; j++) {
          const u = j / 10;
          g.addColorStop(cfg.quiet + .19 * u,
            rgba(cfg.paper, 1 - cfg.intensity * u * u * (3 - 2 * u)));
        }
      } else {
        g.addColorStop(0, rgba(cfg.paper, 1 - cfg.intensity));
        g.addColorStop(1, rgba(cfg.paper, 1 - cfg.intensity));
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    if (grain && cfg.grain && cfg.intensity) {
      ctx.save();
      ctx.fillStyle = grain;
      ctx.globalAlpha = cfg.grain * cfg.intensity;
      ctx.globalCompositeOperation = 'overlay';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  function paint(now) {
    frame = 0;
    if (!visible || document.hidden || destroyed) return;
    const dt = last ? clamp(now - last, 0, 64) : 16;
    last = now;
    const delta = cfg.turn - turn;
    if (motion.matches || Math.abs(delta) < .001) turn = cfg.turn;
    else turn += delta * (1 - Math.exp(-dt / 83));
    draw();
    if (turn !== cfg.turn) request();
    else last = 0;
  }
  function request() {
    if (!frame && !destroyed && visible && !document.hidden)
      frame = requestAnimationFrame(paint);
  }
  function describe() {
    if (interactive) canvas.setAttribute('aria-valuenow', String(Math.round(cfg.turn * 100)));
  }
  function aim(value) {
    if (cfg.turn === value) return;
    cfg.turn = value;
    describe();
    request();
  }
  const attrs = ['tabindex','aria-label','role','aria-valuemin','aria-valuemax','aria-valuenow'];
  const old = attrs.map(a => canvas.getAttribute(a));
  const touch = canvas.style.touchAction;
  if (interactive) {
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'slider');
    if (!canvas.hasAttribute('aria-label') && !canvas.hasAttribute('aria-labelledby')) canvas.setAttribute('aria-label', 'Lens angle');
    canvas.setAttribute('aria-valuemin', '-100');
    canvas.setAttribute('aria-valuemax', '100');
    canvas.style.touchAction = 'pan-y pinch-zoom';
    describe();
    on(canvas, 'keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const step = e.shiftKey ? .25 : .05;
      const keys = {ArrowLeft:-step, ArrowDown:-step, ArrowRight:step, ArrowUp:step,
        Home:-1-cfg.turn, End:1-cfg.turn, '0':-cfg.turn};
      if (!Object.hasOwn(keys, e.key)) return;
      e.preventDefault();
      aim(clamp(cfg.turn + keys[e.key], -1, 1));
    });
    function point(e) {
      if (e.pointerId !== drag) return;
      const b = canvas.getBoundingClientRect();
      if (b.width) aim(clamp(2 * (e.clientX - b.left) / b.width - 1, -1, 1));
    }
    on(canvas, 'pointerdown', e => {
      if (e.button || !e.isPrimary || drag !== null) return;
      drag = e.pointerId;
      canvas.setPointerCapture(drag);
      point(e);
    });
    on(canvas, 'pointermove', point);
    const release = e => { if (drag === e.pointerId) drag = null; };
    for (const event of ['pointerup','pointercancel','lostpointercapture']) on(canvas, event, release);
  }
  const size = typeof ResizeObserver === 'function' && new ResizeObserver(request);
  if (size) size.observe(canvas);
  on(window, 'resize', request);
  on(motion, 'change', request);
  on(document, 'visibilitychange', request);
  const view = typeof IntersectionObserver === 'function' && new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) request();
  });
  if (view) view.observe(canvas);
  request();
  return {
    set(changes) {
      if (destroyed) return;
      cfg = read({...cfg, ...changes});
      describe();
      request();
    },
    get turn() { return cfg.turn; },
    finish() {
      if (destroyed) return;
      if (frame) cancelAnimationFrame(frame);
      turn = cfg.turn;
      frame = last = 0;
      draw();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (frame) cancelAnimationFrame(frame);
      events.abort();
      if (view) view.disconnect();
      if (size) size.disconnect();
      if (interactive) {
        if (drag !== null && canvas.hasPointerCapture(drag)) canvas.releasePointerCapture(drag);
        attrs.forEach((a,i) => old[i] == null ? canvas.removeAttribute(a) : canvas.setAttribute(a,old[i]));
        canvas.style.touchAction = touch;
      }
      plate = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };
}
