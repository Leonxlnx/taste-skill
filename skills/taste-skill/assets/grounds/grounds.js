/*
  taste-skill grounds.js - paints the grounds of assets/grounds on the sections that name one.

    <section class="ground" data-ground="limewash" data-quiet="left" data-seed="3"> ... </section>
    <script src="grounds.js" defer></script>

  Every ground is made from code at load, from the section's own colour tokens (--bg, --surface, --ink, --muted,
  --accent, or --gr-a/--gr-b/--gr-c when the section sets them): no image files, no third-party code.
  Textures are seamless tiles (periodic noise, wrapped strokes); light and colour fields are drawn once at the box's
  size with a dither (no banding); busy grounds keep the text side calm (data-quiet: left, right, center, top,
  bottom, none). Shader grounds (flow, bars, dots) start when in view, stop off screen, cap the pixel ratio at 1.5,
  show a still before they start and when WebGL fails; prefers-reduced-motion gets the still.

    data-ground   the ground id (index.json)
    data-quiet    where the text sits; the ground is calm there (default left)
    data-seed     a number; the same seed draws the same ground
    data-src      a photograph (photo, duotone, halftone, dither)
    data-time     sky: dawn, day, dusk, night
    data-mark     mark: an SVG path in a 100 x 100 box; data-initials: one to three letters instead
    data-layout   mark: grid or crop
    data-edge     a shaped lower edge: torn, horizon, arch (paints --gr-next, the next section's ground)
    data-motion   leaves: sway (a slow sway of the shadows; still under reduced motion)
    data-plant    window: none leaves the pot plant on the sill out
    data-push     screen: in (a slow push toward the focus as the hero leaves, 4%), tilt (it tips back into depth,
                  6 degrees), none; --m-p comes from assets/motion (data-scroll="scrub" data-range="exit" on the box)

  window.tasteGrounds.paint(el) repaints one box; tasteGrounds.ready is a promise for the first paint.
*/
(function () {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = Math.min(1.5, window.devicePixelRatio || 1);

  /* ------------------------------------------------------------ colour */
  const probe = document.createElement('i');
  probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  const cv1 = document.createElement('canvas'); cv1.width = cv1.height = 1;
  const c1 = cv1.getContext('2d', { willReadFrequently: true });
  // the token resolved on this element, as sRGB 0..1
  function tone(el, name, fallback) {
    probe.style.color = `var(${name}, ${fallback || 'currentColor'})`;
    el.appendChild(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    c1.clearRect(0, 0, 1, 1); c1.fillStyle = '#000'; c1.fillStyle = c; c1.fillRect(0, 0, 1, 1);
    const d = c1.getImageData(0, 0, 1, 1).data;
    return [d[0] / 255, d[1] / 255, d[2] / 255];
  }
  const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const toSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  function oklab([r, g, b]) {
    r = toLin(r); g = toLin(g); b = toLin(b);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  function fromOklab([L, A, B]) {
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const f = (v) => Math.min(1, Math.max(0, toSrgb(v)));
    return [f(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), f(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), f(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
  }
  const mix = (a, b, t) => { const p = oklab(a), q = oklab(b); return fromOklab([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]); };
  // how sRGB moves per unit of OKLab lightness at a colour (small steps around a tone, no per-pixel conversion)
  function slope(c) { const L = oklab(c), up = fromOklab([L[0] + 0.02, L[1], L[2]]), dn = fromOklab([L[0] - 0.02, L[1], L[2]]); return [(up[0] - dn[0]) / 0.04, (up[1] - dn[1]) / 0.04, (up[2] - dn[2]) / 0.04]; }
  const put = (o, c, d, dl) => { o[0] = c[0] + d[0] * dl; o[1] = c[1] + d[1] * dl; o[2] = c[2] + d[2] * dl; };
  const lum = ([r, g, b]) => 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  const css = (c, a = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;
  // a ramp of n colours from stops [[t, colour], ...], mixed in OKLab
  function ramp(stops, n = 1024) {
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
      const [t0, a] = stops[k], [t1, b] = stops[k + 1];
      const c = mix(a, b, Math.min(1, Math.max(0, (t - t0) / (t1 - t0 || 1))));
      out[i * 3] = c[0]; out[i * 3 + 1] = c[1]; out[i * 3 + 2] = c[2];
    }
    return out;
  }

  /* ------------------------------------------------------------ random and noise */
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
  // periodic gradient noise: the lattice wraps every `per` cells, so a tile made of it has no seam
  function noise2(seed) {
    const r = rng(seed * 9973 + 7), P = new Uint16Array(512), G = new Float32Array(512);
    for (let i = 0; i < 256; i++) P[i] = i;
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; }
    for (let i = 0; i < 256; i++) { P[i + 256] = P[i]; const a = r() * Math.PI * 2; G[i * 2] = Math.cos(a); G[i * 2 + 1] = Math.sin(a); }
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    return function (x, y, per = 256, perY = per) {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const X0 = ((xi % per) + per) % per, Y0 = ((yi % perY) + perY) % perY, X1 = (X0 + 1) % per, Y1 = (Y0 + 1) % perY;
      const g = (X, Y, dx, dy) => { const h = P[P[X & 255] + (Y & 255)] & 255; return G[h * 2] * dx + G[h * 2 + 1] * dy; };
      const u = fade(xf), v = fade(yf);
      const a = g(X0, Y0, xf, yf), b = g(X1, Y0, xf - 1, yf), c = g(X0, Y1, xf, yf - 1), d = g(X1, Y1, xf - 1, yf - 1);
      return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 1.41;
    };
  }
  // tile fbm: cells per tile along x and y can differ; each octave wraps on its own period
  function tileFbm(n, u, v, cx, cy, oct, gain = 0.5) {
    let s = 0, a = 1, norm = 0;
    for (let o = 0; o < oct; o++) {
      const kx = cx << o, ky = cy << o;
      s += a * n(u * kx, v * ky, kx, ky);
      norm += a; a *= gain;
    }
    return s / norm;
  }

  /* ------------------------------------------------------------ canvases */
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  // write float sRGB pixels with a triangular dither of one level (no banding)
  function pixels(cv, fn, alpha = false) {
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height, img = ctx.createImageData(w, h), d = img.data, o = [0, 0, 0, 1];
    let s = 0x9e3779b9;
    const rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      o[3] = 1; fn(x, y, o);
      const dz = rnd() + rnd() - 1;
      d[i] = o[0] * 255 + dz + 0.5; d[i + 1] = o[1] * 255 + dz + 0.5; d[i + 2] = o[2] * 255 + dz + 0.5;
      d[i + 3] = alpha ? o[3] * 255 + dz * 0.5 + 0.5 : 255;
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  }
  const urls = new WeakMap();
  function toUrl(cv) {
    return new Promise((res) => cv.toBlob((b) => res(URL.createObjectURL(b)), 'image/png'));
  }
  // draw fn(ctx, dx, dy) nine times so a stroke near an edge wraps onto the other side of the tile
  function wrapDraw(ctx, T, fn) { for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) { ctx.save(); ctx.translate(dx, dy); fn(ctx); ctx.restore(); } }

  // how calm the ground must be at (x, y) in 0..1 box units: 0 = text here, 1 = free
  function quietFn(where) {
    const s = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
    switch (where) {
      case 'right': return (x) => s(0.62, 0.38, x);
      case 'center': return (x, y) => Math.max(s(0.26, 0.42, Math.abs(x - 0.5)), s(0.2, 0.38, Math.abs(y - 0.5)));
      case 'top': return (x, y) => s(0.42, 0.66, y);
      case 'bottom': return (x, y) => s(0.58, 0.34, y);
      case 'none': return () => 1;
      default: return (x) => s(0.4, 0.62, x);
    }
  }

  /* ------------------------------------------------------------ texture tiles (seamless) */
  const T = {};
  // paper: formation clouds, a fine grain and short fibres, tone on tone
  T.paper = (k) => {
    const S = Math.round(512 * k.dpr), n = noise2(k.seed), r = rng(k.seed + 11), a = k.a, dA = slope(a);
    const cv = pixels(canvas(S, S), (x, y, o) => {
      const u = x / S, v = y / S;
      put(o, a, dA, tileFbm(n, u, v, 6, 6, 3, 0.55) * 0.014 + (r() - 0.5) * 0.016);
    });
    const ctx = cv.getContext('2d'), dark = css(mix(a, k.ink, 0.22), 0.16), light = css(mix(a, [1, 1, 1], 0.7), 0.32);
    ctx.lineCap = 'round';
    for (let i = 0; i < 170; i++) {
      const x = r() * S, y = r() * S, len = (6 + r() ** 2 * 26) * k.dpr, ang = r() * Math.PI * 2, bend = (r() - 0.5) * len * 0.6;
      const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, mx = (x + ex) / 2 - Math.sin(ang) * bend, my = (y + ey) / 2 + Math.cos(ang) * bend;
      const col = r() < 0.55 ? light : dark, wdt = (0.35 + r() * 0.5) * k.dpr;
      wrapDraw(ctx, S, (c) => { c.strokeStyle = col; c.lineWidth = wdt; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, ex, ey); c.stroke(); });
    }
    return { cv, size: 512 };
  };
  // limewash or plaster: large soft clouds (about half a tile across) of a slightly darker wash over the base, laid
  // on in crossing diagonal strokes, with a fine grain; low contrast (a few lightness steps), so it is felt beside a
  // photograph of the room and never reads as smoke
  T.limewash = (k) => {
    const S = Math.round(900 * Math.min(k.dpr, 1.25)), n = noise2(k.seed), n2 = noise2(k.seed + 5), r = rng(k.seed + 3);
    const ra = ramp([[0, mix(k.a, [1, 1, 1], 0.1)], [0.5, k.a], [1, mix(k.a, k.b, 0.6)]], 256);
    return {
      cv: pixels(canvas(S, S), (x, y, o) => {
        const u = x / S, v = y / S;
        const wx = tileFbm(n2, u, v, 2, 2, 2) * 0.12, wy = tileFbm(n2, u + 0.37, v + 0.71, 2, 2, 2) * 0.12;
        // clouds two cells a tile, and the brush: strokes stretched along both diagonals (periodic on the tile)
        const cloud = tileFbm(n, u + wx, v + wy, 2, 2, 4, 0.48);
        const brush = n2((u + v) * 3, (u - v) * 16, 3, 16) * 0.5 + n2((u - v) * 3 + 7, (u + v) * 16 + 3, 3, 16) * 0.5;
        let t = 0.5 + cloud * 0.54 + brush * 0.08 + n(u * 24, v * 24, 24) * 0.03;
        t = Math.min(1, Math.max(0, t));
        const i = Math.round(t * 255) * 3, g = (r() - 0.5) * 0.01;
        o[0] = ra[i] + g; o[1] = ra[i + 1] + g; o[2] = ra[i + 2] + g;
      }),
      size: 900,
    };
  };

  /* ------------------------------------------------------------ full-box grounds */
  const F = {};
  // brushed metal: streaks along the grain and one broad sheen across it
  F.metal = (k) => {
    const { W, H } = k, n = noise2(k.seed), r = rng(k.seed + 41);
    const rows = new Float32Array(H);
    for (let y = 0; y < H; y++) rows[y] = (r() - 0.5);
    for (let p = 0; p < 2; p++) for (let y = 1; y < H - 1; y++) rows[y] = (rows[y - 1] + rows[y] * 2 + rows[y + 1]) / 4;
    const dA = slope(k.a), hx = k.quietSide === 'right' ? 0.28 : 0.7;
    return pixels(canvas(W, H), (x, y, o) => {
      const u = x / W, v = y / H;
      const streak = rows[y] * (0.6 + 0.4 * n(u * 3, y * 0.02, 256)) * 0.05 + n(u * 0.8, v * 40, 256) * 0.006;
      const sheen = Math.exp(-((u - hx - (v - 0.5) * 0.12) ** 2) / 0.03) * 0.06 - Math.abs(v - 0.5) * 0.02;
      put(o, k.a, dA, streak + sheen);
    });
  };
  // light falling through a window onto a wall: the shadow of a real window (frame, two casements, glazing bars, a
  // sash rail, a deeper sill) thrown across a plastered wall by a low sun through parallel rays (an affine skew), sharp
  // at the sill and softer the further the light travels; a pot plant on the sill thrown into the light by the same
  // sun (data-plant="none" leaves it out); a small bright warm patch against a cooler shade, the plaster's clouds
  // showing more where the light rakes it
  F.window = (k) => {
    const s = 0.5, W = Math.round(k.W * s), H = Math.round(k.H * s), n = noise2(k.seed), r = rng(k.seed + 51), sc = W / 720;
    const fromRight = k.quietSide !== 'right', dark = lum(k.a) < 0.2;
    const shape = canvas(W, H), m = shape.getContext('2d');
    // the opening in window units (0..1 across, 0..1 down), drawn through the sun's skew onto the wall
    const pw = 0.25 * W, ph = 0.66 * H, lean = (fromRight ? -0.3 : 0.3), y0 = 0.17 * H;
    const x0 = fromRight ? 0.57 * W + ph * 0.3 : 0.43 * W - ph * 0.3 - pw;
    m.fillStyle = '#000'; m.fillRect(0, 0, W, H);
    m.setTransform(pw, 0, lean * ph, ph, x0, y0);
    m.fillStyle = '#fff';
    const fr = 0.035, frB = 0.075, mull = 0.05, bar = 0.016, rail = 0.6, cols = 2, rowsTop = 1, rowsBot = 2;
    const paneW = (1 - 2 * fr - mull) / 2;
    for (let c = 0; c < 2; c++) {
      const cx = fr + c * (paneW + mull);
      // the upper light (above the rail) and the lower sash, each split by glazing bars; the sill is deeper
      const parts = [[fr, rail - bar * 1.6, rowsTop], [rail + bar * 1.6, 1 - frB, rowsBot]];
      for (const [ya, yb, rows] of parts) {
        const rh = (yb - ya - bar * (rows - 1)) / rows, cw = (paneW - bar * (cols - 1)) / cols;
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) m.fillRect(cx + i * (cw + bar), ya + j * (rh + bar), cw, rh);
      }
    }
    const sill = y0 + ph * (1 - frB);
    // a pot plant on the sill: a tapered pot with a rim, stems and pointed leaves, skewed by the same sun
    if (k.el.dataset.plant !== 'none') {
      m.setTransform(1, 0, lean, 1, -lean * y0, 0);
      m.fillStyle = '#000'; m.strokeStyle = '#000'; m.lineCap = 'round';
      const bx = x0 + pw * (fromRight ? 0.3 : 0.7), u = sc * 0.8;
      m.beginPath(); m.moveTo(bx - 15 * u, sill); m.lineTo(bx + 15 * u, sill); m.lineTo(bx + 19 * u, sill - 24 * u); m.lineTo(bx - 19 * u, sill - 24 * u); m.closePath(); m.fill();
      m.fillRect(bx - 21 * u, sill - 30 * u, 42 * u, 7 * u);                        // the rim
      for (let st = 0; st < 5; st++) {
        let x = bx + (r() - 0.5) * 14 * u, y = sill - 29 * u, ang = -Math.PI / 2 + (st - 2) * 0.34 + (r() - 0.5) * 0.2;
        const len = (13 + r() * 13) | 0;
        m.lineWidth = 1.5 * u; m.beginPath(); m.moveTo(x, y);
        const pts = [];
        for (let i = 0; i < len; i++) { ang += (r() - 0.5) * 0.14; x += Math.cos(ang) * 6 * u; y += Math.sin(ang) * 6 * u; m.lineTo(x, y); if (i > 2 && i % 3 === 0) pts.push([x, y, ang]); }
        m.stroke();
        pts.push([x, y, ang]);
        for (const [px, py, a] of pts) for (const side of [-1, 1]) {
          if (r() < 0.25) continue;
          const la = a + side * (0.7 + r() * 0.4), L = (13 + r() * 10) * u, w = L * 0.34;
          m.save(); m.translate(px, py); m.rotate(la); m.beginPath(); m.moveTo(0, 0); m.bezierCurveTo(L * 0.3, -w, L * 0.7, -w * 0.8, L, 0); m.bezierCurveTo(L * 0.7, w * 0.8, L * 0.3, w, 0, 0); m.fill(); m.restore();
        }
      }
    }
    m.setTransform(1, 0, 0, 1, 0, 0);
    const blurred = (px) => { const c = canvas(W, H), x = c.getContext('2d'); x.filter = `blur(${px * sc}px)`; x.drawImage(shape, 0, 0); return x.getImageData(0, 0, W, H).data; };
    const sharp = blurred(1), soft = blurred(7), wide = blurred(46);
    const warm = mix([1, 0.88, 0.7], k.accent, 0.08), cool = [0.6, 0.67, 0.8];
    const shade = dark ? mix(k.a, cool, 0.06) : mix(mix(k.a, k.ink, 0.19), cool, 0.09);
    const lit = dark ? mix(k.a, warm, 0.5) : mix(mix(k.a, [1, 1, 1], 0.8), warm, 0.42);
    const bloom = mix(shade, lit, 0.2), dS = slope(shade), litTop = mix(lit, shade, 0.22);
    const sillV = sill / H, span = ph / H;
    return pixels(canvas(W, H), (x, y, o) => {
      const u = x / W, v = y / H, i = (y * W + x) * 4;
      // distance from the sill: the light at the bottom of the patch travelled least
      const far = Math.min(1, Math.max(0, (sillV - v) / span));
      const L = (sharp[i] * (1 - far) + soft[i] * far) / 255, t = L * L * (3 - 2 * L), B = wide[i] / 255;
      const wall = tileFbm(n, u, v, 5, 3, 4, 0.55) * 0.028 * (0.35 + 0.9 * t) + (r() - 0.5) * 0.01;
      for (let c = 0; c < 3; c++) {
        const b = shade[c] + (bloom[c] - shade[c]) * B;           // the room lit a little around the patch
        const l = lit[c] + (litTop[c] - lit[c]) * far;             // warm and full at the sill, dimmer far away
        o[c] = b + (l - b) * t + dS[c] * wall;
      }
    });
  };
  // leaf shadows on a sunlit wall: branches reach in from the free side; the far layer is large and soft, the near one
  // smaller and sharper; leaves are pointed ovals on short stalks, in clusters
  F.leaves = (k, layer) => {
    const s = 0.5, W = Math.round(k.W * s), H = Math.round(k.H * s), r = rng(k.seed + (layer === 'near' ? 61 : 67)), q = k.quiet, sc = W / 720;
    const out = canvas(W, H), cv = canvas(W, H), ctx = cv.getContext('2d');
    const shadow = mix(k.a, mix(k.ink, k.accent, 0.25), 0.24);
    const leaf = (x, y, len, ang) => { const w = len * (0.3 + r() * 0.1); ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(len * 0.25, -w, len * 0.7, -w * 0.9, len, 0); ctx.bezierCurveTo(len * 0.7, w * 0.9, len * 0.25, w, 0, 0); ctx.fill(); ctx.restore(); };
    const fromRight = k.quietSide !== 'right';
    const near = layer === 'near', blur = near ? 1.8 : 6, scale = (near ? 1 : 1.5) * sc, branches = near ? 4 : 5;
    ctx.fillStyle = css(shadow, near ? 0.95 : 0.85); ctx.strokeStyle = css(shadow, near ? 0.95 : 0.85); ctx.lineCap = 'round';
    for (let b = 0; b < branches; b++) {
      let x = fromRight ? W * (1.01 + r() * 0.04) : -W * (0.01 + r() * 0.04), y = H * (-0.08 + (b / branches) * 0.9 + r() * 0.12);
      let ang = (fromRight ? Math.PI : 0) + (r() - 0.5) * 0.7 + 0.25 * (fromRight ? -1 : 1);
      const steps = 26 + r() * 22, pts = [];
      ctx.lineWidth = (near ? 2.4 : 3.2) * scale; ctx.beginPath(); ctx.moveTo(x, y);
      for (let i = 0; i < steps; i++) { ang += (r() - 0.5) * 0.18; x += Math.cos(ang) * 9 * scale; y += Math.sin(ang) * 9 * scale + 1.2 * scale; ctx.lineTo(x, y); pts.push([x, y, ang, i / steps]); }
      ctx.stroke();
      for (const [px, py, a, f] of pts) {
        if (q(px / W, py / H) < 0.4) continue;
        for (const side of [-1, 1]) if (r() < 0.7) {
          const len = (24 + r() * 22) * scale * (1 - f * 0.35), st = 5 * scale, aa = a + side * (0.5 + r() * 0.6);
          const sx = px + Math.cos(aa) * st, sy = py + Math.sin(aa) * st;
          ctx.lineWidth = 1 * scale; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(sx, sy); ctx.stroke();
          leaf(sx, sy, len, aa + (r() - 0.5) * 0.3);
        }
      }
    }
    const oc = out.getContext('2d'); oc.filter = `blur(${blur}px)`; oc.drawImage(cv, 0, 0);
    return out;
  };
  // sky by time of day over the sea: zenith to horizon in the page's tones (the colour drains toward the horizon), a
  // low horizon with the sea under it (darker with depth, a bright band where it reflects the sky near the horizon,
  // long flat swell lines), a far headland in haze on the free side; data-horizon moves the horizon (default 0.76)
  F.sky = (k) => {
    const s = 1, W = Math.round(k.W * s), H = Math.round(k.H * s), t = k.el.dataset.time || 'day', n = noise2(k.seed);
    const { a, b, ink, accent } = k, hz = +(k.el.dataset.horizon || 0.76);
    const stops = t === 'night' ? [[0, mix(ink, accent, 0.12)], [0.7, mix(ink, accent, 0.28)], [1, mix(mix(ink, accent, 0.4), a, 0.18)]]
      : t === 'dusk' ? [[0, mix(ink, accent, 0.5)], [0.5, mix(accent, a, 0.3)], [0.86, mix(accent, a, 0.6)], [1, mix(a, [1, 0.92, 0.8], 0.4)]]
        : t === 'dawn' ? [[0, mix(b, a, 0.15)], [0.6, mix(a, accent, 0.16)], [1, mix(a, accent, 0.34)]]
          : [[0, mix(b, ink, 0.12)], [0.55, b], [0.92, mix(b, a, 0.7)], [1, mix(a, [1, 1, 1], 0.4)]];
    const ra = ramp(stops, 1024), atHz = [ra[1023 * 3], ra[1023 * 3 + 1], ra[1023 * 3 + 2]];
    const sea = mix(mix(stops[0][1], ink, 0.35), accent, 0.1), seaFar = mix(atHz, sea, 0.55), land = mix(mix(atHz, ink, 0.3), sea, 0.4);
    const fromRight = k.quietSide !== 'right', ridge = new Float32Array(W);
    for (let x = 0; x < W; x++) { const u = x / W, f = fromRight ? (u - 0.55) / 0.45 : (0.45 - u) / 0.45; ridge[x] = f <= 0 ? 0 : Math.min(1, f * 3) * (0.035 + n(u * 6, 1.7, 256) * 0.012 + n(u * 22, 4.2, 256) * 0.004) * (1 - f * 0.4); }
    return pixels(canvas(W, H), (x, y, o) => {
      const v = y / H, u = x / W;
      if (v < hz - ridge[x]) {
        let tt = 1 - Math.exp(-3 * v / hz); tt /= 1 - Math.exp(-3);
        tt = Math.min(1, Math.max(0, tt + (u - 0.5) * 0.04));
        const i = Math.round(tt * 1023) * 3; o[0] = ra[i]; o[1] = ra[i + 1]; o[2] = ra[i + 2];
      } else if (v < hz) { for (let c = 0; c < 3; c++) o[c] = land[c]; }
      else {
        const d = (v - hz) / (1 - hz), glint = Math.exp(-d * 9) * 0.55;
        const swell = n(u * 3, d * d * 90 + d * 30, 256) * 0.5 + n(u * 14, d * 160, 256) * 0.5;
        const line = Math.max(0, swell) * 0.18 * (1 - d * 0.5);
        for (let c = 0; c < 3; c++) { const base = seaFar[c] + (sea[c] - seaFar[c]) * Math.min(1, d * 1.6); o[c] = base + (atHz[c] - base) * Math.min(1, glint + line); }
      }
    });
  };
  // the still of the shader grounds (before they start and when WebGL fails): one long soft transition between the
  // two tones along a gently bent line
  function still(k) {
    const W = Math.round(k.W * 0.5), H = Math.round(k.H * 0.5), r = rng(k.seed + 71), ph = r() * 6.28;
    const ra = ramp([[0, k.a], [0.5, mix(k.a, k.b, 0.5)], [1, k.b]], 1024);
    const toB = k.quietSide === 'right' ? -1 : 1;
    return pixels(canvas(W, H), (x, y, o) => {
      const u = x / W, v = y / H;
      const d = (toB > 0 ? u : 1 - u) * 0.8 + (1 - v) * 0.35 + Math.sin(v * 2.4 + ph) * 0.06;
      let t = Math.min(1, Math.max(0, (d - 0.38) / 0.62)); t = t * t * (3 - 2 * t);
      const i = Math.round(t * 1023) * 3; o[0] = ra[i]; o[1] = ra[i + 1]; o[2] = ra[i + 2];
    });
  }
  // terrazzo: marble chips of three sizes, angular, densely packed in a binder (--gr-b), in four or five tones of the
  // palette (dark, the accent, a mid, a light), large ones first; a polished floor, so one faint sheen. Where the text
  // sits the chips stay but their tones close in on the binder (a tone-on-tone pour), so the floor stays one surface
  F.terrazzo = (k) => {
    const { W, H, dpr } = k, r = rng(k.seed + 81), q = k.quiet, n = noise2(k.seed);
    const dark = lum(k.a) < 0.2, binder = k.b, dB = slope(binder);
    const cv = pixels(canvas(W, H), (x, y, o) => put(o, binder, dB, n(x / W * 6, y / H * 4, 256) * 0.012 + (r() - 0.5) * 0.035));
    const ctx = cv.getContext('2d');
    const tones = [
      [mix(binder, dark ? [0, 0, 0] : k.ink, 0.72), 0.24],
      [k.accent, 0.22],
      [mix(binder, k.accent, 0.45), 0.18],
      [mix(binder, k.muted, 0.55), 0.14],
      [mix(binder, [1, 1, 1], dark ? 0.35 : 0.7), 0.22],
    ];
    const pick = () => { let x = r(); for (const [c, p] of tones) { if ((x -= p) <= 0) return c; } return tones[0][0]; };
    const A = (W * H) / (dpr * dpr);
    const chip = (R, elong) => {
      const x = r() * W, y = r() * H, calm = q(x / W, y / H);
      if (R > 4 * dpr && r() > calm * 1.4) R *= 0.35;             // under the text the pour is finer
      const c = mix(pick(), binder, (1 - calm) * 0.96), sides = 4 + Math.floor(r() * 4), rot = r() * 6.28;
      ctx.fillStyle = css(c); ctx.beginPath();
      for (let j = 0; j < sides; j++) {
        const a = (j / sides) * 6.28 + (r() - 0.5) * (5 / sides), rr = R * (0.6 + r() * 0.45);
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr * elong;
        ctx[j ? 'lineTo' : 'moveTo'](x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot));
      }
      ctx.closePath(); ctx.fill();
      // a faint facet: chips are broken stone, one side catches the polish
      if (R > 5 * dpr) { ctx.fillStyle = css(mix(c, [1, 1, 1], 0.5), 0.12); ctx.beginPath(); ctx.ellipse(x - R * 0.15, y - R * 0.15, R * 0.4, R * 0.25 * elong, rot, 0, 6.28); ctx.fill(); }
    };
    // large, medium and small chips: coverage of about 20%, 26% and 16% of the floor
    for (let i = 0, N = Math.round(A * 0.2 / (Math.PI * 21 * 21)); i < N; i++) chip((14 + r() * 16) * dpr, 0.55 + r() * 0.45);
    for (let i = 0, N = Math.round(A * 0.26 / (Math.PI * 8 * 8)); i < N; i++) chip((5 + r() * 6) * dpr, 0.6 + r() * 0.4);
    for (let i = 0, N = Math.round(A * 0.16 / (Math.PI * 2.6 * 2.6)); i < N; i++) chip((1.4 + r() * 2.4) * dpr, 0.6 + r() * 0.4);
    // the polish: one broad soft sheen from the free side
    const fromRight = k.quietSide !== 'right', g = ctx.createLinearGradient(fromRight ? W : 0, 0, fromRight ? W * 0.3 : W * 0.7, H);
    g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0.03)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    return cv;
  };
  // a topographic map of the place: contour lines from a seeded height field (every fifth an index line in the
  // accent), a faint layer tint between them (the higher, the lighter) so the terrain reads from across the room;
  // calm under the text
  F.topo = (k) => {
    const { W, H, dpr } = k, n = noise2(k.seed), q = k.quiet, G = 6 * dpr, dark = lum(k.a) < 0.2;
    const cv = canvas(W, H), ctx = cv.getContext('2d');
    const cols = Math.ceil(W / G) + 1, rows = Math.ceil(H / G) + 1, h = new Float32Array(cols * rows);
    const sc = 1 / (560 * dpr);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * G * sc, y = j * G * sc;
      const wx = n(x * 0.7 + 9, y * 0.7, 256) * 0.6;
      h[j * cols + i] = n(x + wx, y, 256) + 0.5 * n(x * 2.1, y * 2.1 + 4, 256) + 0.22 * n(x * 4.3 + 7, y * 4.3, 256);
    }
    // layer tint between the lines, the higher the lighter, drawn at the grid's size and scaled up
    const tint = canvas(cols, rows), tc = tint.getContext('2d'), td = tc.createImageData(cols, rows), step = 0.075;
    const lo = mix(k.a, dark ? [0, 0, 0] : k.ink, 0.1), hi = mix(k.a, dark ? k.ink : [1, 1, 1], dark ? 0.06 : 0.35);
    for (let i = 0; i < cols * rows; i++) { const band = Math.floor((h[i] + 1.6) / step) * step - 1.6, t = Math.min(1, Math.max(0, (band + 0.9) / 1.8)); const c = mix(lo, hi, t); td.data[i * 4] = c[0] * 255; td.data[i * 4 + 1] = c[1] * 255; td.data[i * 4 + 2] = c[2] * 255; td.data[i * 4 + 3] = 255; }
    tc.putImageData(td, 0, 0); ctx.drawImage(tint, 0, 0, cols * G, rows * G);
    { const id = ctx.getImageData(0, 0, W, H), d = id.data, r = rng(k.seed + 5); for (let i = 0; i < d.length; i += 4) { const z = r() + r() - 1; d[i] += z; d[i + 1] += z; d[i + 2] += z; } ctx.putImageData(id, 0, 0); }   // a dither: no bands in the tint
    const line = k.ink, idxLine = mix(k.accent, line, 0.2);
    ctx.lineJoin = ctx.lineCap = 'round';
    for (let lv = -1.6, idx = 0; lv < 1.6; lv += step, idx++) {
      const index = idx % 5 === 0;
      ctx.beginPath();
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = h[j * cols + i], b = h[j * cols + i + 1], c = h[(j + 1) * cols + i + 1], d = h[(j + 1) * cols + i];
        const cs = (a > lv) | ((b > lv) << 1) | ((c > lv) << 2) | ((d > lv) << 3);
        if (cs === 0 || cs === 15) continue;
        const x0 = i * G, y0 = j * G, I = (p, q2) => (lv - p) / (q2 - p);
        const e = [[x0 + I(a, b) * G, y0], [x0 + G, y0 + I(b, c) * G], [x0 + I(d, c) * G, y0 + G], [x0, y0 + I(a, d) * G]];
        const segs = { 1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]], 6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[0, 2]], 10: [[0, 1], [2, 3]], 11: [[1, 2]], 12: [[1, 3]], 13: [[0, 1]], 14: [[0, 3]] }[cs];
        for (const [p1, p2] of segs) { ctx.moveTo(e[p1][0], e[p1][1]); ctx.lineTo(e[p2][0], e[p2][1]); }
      }
      ctx.strokeStyle = index ? css(idxLine, 0.62) : css(line, 0.3); ctx.lineWidth = (index ? 1.6 : 0.9) * dpr; ctx.stroke();
    }
    // calm the text side: paint the ground back over it with a soft mask
    const m = canvas(W, H), mc = m.getContext('2d'), md = mc.createImageData(W, H);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const t = 1 - q(x / W, y / H); md.data[i] = k.a[0] * 255; md.data[i + 1] = k.a[1] * 255; md.data[i + 2] = k.a[2] * 255; md.data[i + 3] = t * 0.9 * 255; }
    mc.putImageData(md, 0, 0); ctx.drawImage(m, 0, 0);
    return cv;
  };
  // the brand mark as one big crop: the mark (data-mark, a path in a 100 x 100 box) or the initials (data-initials)
  // set larger than the screen in the second tone (--gr-b, the accent by default), bleeding off the free side and the
  // bottom; the text side stays the plain ground. A pattern of repeated marks reads as wallpaper: the kit has none.
  F.mark = (k) => {
    const { W, H, el } = k;
    const cv = canvas(W, H), ctx = cv.getContext('2d');
    ctx.fillStyle = css(k.a); ctx.fillRect(0, 0, W, H);
    const d = el.dataset.mark, initials = (el.dataset.initials || '').slice(0, 3) || '·', right = k.quietSide !== 'right';
    ctx.fillStyle = css(k.b);
    if (d) {
      const size = H * 1.35, x = right ? W * 0.56 : W * 0.44 - size, y = H * 0.16;
      ctx.save(); ctx.translate(x, y); ctx.scale(size / 100, size / 100); ctx.fill(new Path2D(d)); ctx.restore();
    } else {
      const fam = (getComputedStyle(el).getPropertyValue('--font-display') || '').trim() || 'Georgia, serif';
      const size = H * 1.3; ctx.font = `700 ${size}px ${fam}`;
      const w = ctx.measureText(initials).width;
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      ctx.fillText(initials, right ? W * 0.56 : W * 0.44 - w, H * 1.12);
    }
    return cv;
  };

  /* ------------------------------------------------------------ photographs */
  function loadImage(src) { return new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  // the photograph drawn to cover the box, focus from data-focus "x y" (0..1)
  function cover(img, W, H, el) {
    const cv = canvas(W, H), ctx = cv.getContext('2d'), [fx, fy] = (el.dataset.focus || '0.5 0.5').split(/\s+/).map(Number);
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (W - w) * fx, (H - h) * fy, w, h);
    return cv;
  }
  // photograph as a ground: a grade (shadows toward the ink, a little less colour) and a scrim on the text side,
  // made just strong enough that the light text reaches 7:1 on the brightest part under it
  F.photo = async (k) => {
    const s = 1, W = Math.round(k.W * s), H = Math.round(k.H * s), img = await loadImage(k.el.dataset.src);
    const cv = cover(img, W, H, k.el), ctx = cv.getContext('2d'), id = ctx.getImageData(0, 0, W, H), d = id.data;
    // the scrim is the palette's dark when the text is light (and its light when the text is dark)
    const q = k.quiet, sh = [k.ink, k.a].sort((x, y) => (lum(k.textInk) > 0.4 ? lum(x) - lum(y) : lum(y) - lum(x)))[0];
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const t = (1 - l) ** 2 * 0.28, sat = 0.86;
      d[i] = 255 * ((l + (r - l) * sat) * (1 - t) + sh[0] * t); d[i + 1] = 255 * ((l + (g - l) * sat) * (1 - t) + sh[1] * t); d[i + 2] = 255 * ((l + (b - l) * sat) * (1 - t) + sh[2] * t);
    }
    // how bright the text side is: the 97th percentile of luminance where quiet < 0.5
    const L = [];
    for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (q(x / W, y / H) < 0.5) { const i = (y * W + x) * 4; L.push(lum([d[i] / 255, d[i + 1] / 255, d[i + 2] / 255])); }
    L.sort((a, b) => a - b);
    const hi = L.length ? L[Math.floor(L.length * 0.97)] : 0.5, text = lum(k.textInk), scrimL = lum(k.ink);
    // need (text + .05) / (bg' + .05) >= 7.5 with bg' = hi (1 - a) + scrimL a
    const want = (text + 0.05) / 7.5 - 0.05, alpha = Math.min(0.92, Math.max(0.12, hi <= want ? 0.12 : (hi - want) / Math.max(1e-3, hi - scrimL)));
    k.el.style.setProperty('--gr-scrim-alpha', alpha.toFixed(2));
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
      const a = alpha * (1 - q(x / W, y / H) * 0.82), dz = Math.random() + Math.random() - 1;
      d[i] = d[i] * (1 - a) + sh[0] * 255 * a + dz; d[i + 1] = d[i + 1] * (1 - a) + sh[1] * 255 * a + dz; d[i + 2] = d[i + 2] * (1 - a) + sh[2] * 255 * a + dz;
    }
    ctx.putImageData(id, 0, 0);
    return cv;
  };
  // duotone: the photograph's light mapped from the ink to a light tone of the palette; the text side is pressed
  // toward the light end (as a print knocks the image back under type)
  F.duotone = async (k) => {
    const s = 1, W = Math.round(k.W * s), H = Math.round(k.H * s), img = await loadImage(k.el.dataset.src);
    const cv = cover(img, W, H, k.el), ctx = cv.getContext('2d'), id = ctx.getImageData(0, 0, W, H), d = id.data, q = k.quiet;
    const ra = ramp([[0, mix(k.ink, k.accent, 0.2)], [0.55, mix(k.b, k.accent, 0.3)], [1, k.a]], 256);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
      let l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      l = Math.min(1, Math.max(0, (l - 0.06) / 0.88));
      const calm = q(x / W, y / H); l = l + (1 - l) * (1 - calm) * 0.78;
      const j = Math.round(l * 255) * 3, dz = Math.random() + Math.random() - 1; d[i] = ra[j] * 255 + dz; d[i + 1] = ra[j + 1] * 255 + dz; d[i + 2] = ra[j + 2] * 255 + dz;
    }
    ctx.putImageData(id, 0, 0);
    return cv;
  };
  // halftone: an amplitude screen at 45 degrees, ink dots on the page's paper; lighter under the text
  F.halftone = async (k) => {
    const { W, H, dpr } = k, img = await loadImage(k.el.dataset.src), q = k.quiet;
    const src = cover(img, Math.round(W / 4), Math.round(H / 4), k.el), sd = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
    const cv = canvas(W, H), ctx = cv.getContext('2d'); ctx.fillStyle = css(k.a); ctx.fillRect(0, 0, W, H); ctx.fillStyle = css(mix(k.ink, k.accent, 0.12));
    const cell = 6.5 * dpr, ang = Math.PI / 4, ca = Math.cos(ang), sa = Math.sin(ang), D = Math.hypot(W, H);
    for (let gy = -D; gy < D; gy += cell) for (let gx = -D; gx < D; gx += cell) {
      const x = gx * ca - gy * sa + W / 2, y = gx * sa + gy * ca + H / 2;
      if (x < -cell || y < -cell || x > W + cell || y > H + cell) continue;
      const sx = Math.min(src.width - 1, Math.max(0, Math.floor(x / 4))), sy = Math.min(src.height - 1, Math.max(0, Math.floor(y / 4))), i = (sy * src.width + sx) * 4;
      let dark = 1 - (0.2126 * sd[i] + 0.7152 * sd[i + 1] + 0.0722 * sd[i + 2]) / 255;
      dark = Math.min(1, Math.max(0, (dark - 0.08) / 0.85)) * (0.1 + 0.9 * q(x / W, y / H));
      const rr = Math.sqrt(dark) * cell * 0.56;
      if (rr < 0.35 * dpr) continue;
      ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.fill();
    }
    return cv;
  };
  // ordered dither (8 x 8 Bayer) of the photograph in two tones, 2 px cells; lighter under the text
  F.dither = async (k) => {
    const px = 2, W = Math.ceil(k.W / px), H = Math.ceil(k.H / px), img = await loadImage(k.el.dataset.src), q = k.quiet;
    const cv = cover(img, W, H, k.el), ctx = cv.getContext('2d'), id = ctx.getImageData(0, 0, W, H), d = id.data;
    const B = [0, 48, 12, 60, 3, 51, 15, 63, 32, 16, 44, 28, 35, 19, 47, 31, 8, 56, 4, 52, 11, 59, 7, 55, 40, 24, 36, 20, 43, 27, 39, 23, 2, 50, 14, 62, 1, 49, 13, 61, 34, 18, 46, 30, 33, 17, 45, 29, 10, 58, 6, 54, 9, 57, 5, 53, 42, 26, 38, 22, 41, 25, 37, 21];
    const lo = k.a, hi = mix(k.a, k.accent, 0.85);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
      let l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      l = Math.min(1, Math.max(0, (l - 0.1) / 0.8)) * (0.25 + 0.75 * q(x / W, y / H));
      const c = l > (B[(y & 7) * 8 + (x & 7)] + 0.5) / 64 ? hi : lo;
      d[i] = c[0] * 255; d[i + 1] = c[1] * 255; d[i + 2] = c[2] * 255;
    }
    ctx.putImageData(id, 0, 0);
    return cv;
  };

  /* ------------------------------------------------------------ shaders (tech) */
  const HEAD = 'precision mediump float;uniform vec2 R;uniform float t;uniform vec3 A;uniform vec3 B;uniform vec3 C;uniform float S;uniform float Q;' +
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}' +
    'float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}' +
    // quiet: 0 where text sits (Q: 0 left, 1 right, 2 center), smooth
    'float qz(vec2 u){float n=smoothstep(.975,.86,u.y);if(Q<.5)return n*smoothstep(.36,.64,u.x);if(Q<1.5)return n*smoothstep(.64,.36,u.x);return n*smoothstep(.2,.46,length((u-.5)*vec2(1.,1.5)));}' +
    'vec3 dz(vec3 c){return c+(h(gl_FragCoord.xy+fract(t))-.5)/255.;}';
  const FS = {
    // slow ink in water: a twice-warped field between the ground and the second tone, a thin, faint lit edge (cool or
    // neutral accents only: ground.mjs deals it to no warm palette)
    flow: HEAD + 'void main(){vec2 u=gl_FragCoord.xy/R;vec2 p=u*vec2(R.x/R.y,1.)*1.6+S;float tt=t*.035;' +
      'vec2 q=vec2(fb(p+tt),fb(p+vec2(5.2,1.3)-tt));vec2 r=vec2(fb(p+2.4*q+vec2(1.7,9.2)+tt*.7),fb(p+2.4*q+vec2(8.3,2.8)));float f=fb(p+2.2*r);' +
      'float m=smoothstep(.3,.7,f)*(.2+.8*qz(u));vec3 c=mix(A,B,m);c=mix(c,C,smoothstep(.025,0.,abs(f-.6))*.24*qz(u));gl_FragColor=vec4(dz(c),1.);}',
    // light through slats: soft vertical bars of the second tone drifting at three depths, lit from the top
    bars: HEAD + 'float bar(float x,float w){return smoothstep(w,0.,abs(fract(x)-.5));}void main(){vec2 u=gl_FragCoord.xy/R;float tt=t*.02;' +
      'float b=bar(u.x*3.+tt+S,.22)*.85+bar(u.x*5.3-tt*1.3+S*2.,.16)*.5+bar(u.x*8.1+tt*1.9,.1)*.3;' +
      'float fall=pow(u.y,.85);float m=min(1.,b*fall*(.15+.85*qz(u)));vec3 c=mix(A,B,m);c=mix(c,C,min(1.,b*fall*fall)*.3*qz(u));gl_FragColor=vec4(dz(c),1.);}',
    // a dot matrix whose dots swell with a slow wave field (data moving through a grid)
    dots: HEAD + 'void main(){vec2 u=gl_FragCoord.xy/R;float cell=14.*min(1.5,R.x/1440.+.5);vec2 g=gl_FragCoord.xy/cell;vec2 id=floor(g),f=fract(g)-.5;' +
      'vec2 cu=(id+.5)*cell/R;float w=fb(cu*vec2(R.x/R.y,1.)*2.2+vec2(t*.04,-t*.025)+S);float rad=.07+.38*smoothstep(.35,.75,w)*qz(cu);' +
      'float px=1./cell;float d=smoothstep(rad+px,rad-px,length(f));vec3 c=mix(A,mix(B,C,smoothstep(.7,.9,w)*.4),d*(.45+.55*qz(cu)));gl_FragColor=vec4(dz(c),1.);}',
  };
  function shader(k) {
    const el = k.el, cv = document.createElement('canvas');
    cv.className = 'gr-canvas'; cv.setAttribute('aria-hidden', 'true');
    let gl = null;
    try { gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' }); } catch { gl = null; }
    if (!gl) return false;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS[k.id]));
      gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
    } catch (e) { console.warn('grounds: shader', k.id, e.message); return false; }
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(prog, n);
    gl.uniform3fv(U('A'), k.a.map(toLin).map(toSrgb)); gl.uniform3fv(U('B'), k.b); gl.uniform3fv(U('C'), k.c);
    gl.uniform1f(U('S'), (k.seed % 97) * 0.37); gl.uniform1f(U('Q'), { left: 0, right: 1, center: 2 }[k.quietSide] ?? 0);
    const scale = k.id === 'dots' ? DPR : Math.min(DPR, 0.75);
    const size = () => { const r = el.getBoundingClientRect(); cv.width = Math.max(1, Math.round(r.width * scale)); cv.height = Math.max(1, Math.round(r.height * scale)); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U('R'), cv.width, cv.height); };
    size();
    const t0 = 40 + (k.seed % 13) * 7;
    const frame = (t) => { gl.uniform1f(U('t'), t); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    frame(t0);
    el.prepend(cv);
    el.classList.add('gr-live');
    if (RM || el.dataset.motion === 'still') return true;
    let on = false, raf = 0, last = performance.now(), clock = t0;
    const tick = (now) => { clock += Math.min(0.05, (now - last) / 1000); last = now; frame(clock); raf = requestAnimationFrame(tick); };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; last = performance.now(); raf = requestAnimationFrame(tick); }
      else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); }
    }, { rootMargin: '80px' }).observe(el);
    new ResizeObserver(() => { size(); frame(clock); }).observe(el);
    return true;
  }

  /* ------------------------------------------------------------ the product's own screen at full bleed */
  // screen: not painted. The page builds its product screen in HTML (.gr-screen > the app at its own width); this
  // sets it large on the ground: the focus region ([data-screen-focus], else the whole screen) is placed in the free
  // part of the box at a readable scale, the rest runs on past the box's right and bottom edges, where the box crops
  // it, and falls off into the ground (a mask from the focus outward). Below the text when data-quiet is top, beside
  // it when left. The push on scroll is CSS (grounds.css) from --m-p of assets/motion (data-scroll="scrub").
  F.screen = (k) => {
    const el = k.el, sc = el.querySelector(':scope .gr-screen');
    if (!sc) { console.warn('grounds: screen needs a .gr-screen with the product screen inside'); return; }
    const app = sc.firstElementChild || sc;
    const layout = () => {
      sc.style.removeProperty('--gr-ss');
      const box = el.getBoundingClientRect(), W = box.width, H = box.height;
      if (!W || !H) return;
      const W0 = app.offsetWidth || sc.offsetWidth, H0 = app.offsetHeight || sc.offsetHeight;
      // a region's rect in the screen's own pixels (offset walk: transforms on the screen do not count)
      const rectIn = (e) => { let x = 0, y = 0; for (let n = e; n && n !== sc; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; if (n.offsetParent && !sc.contains(n.offsetParent)) break; } return [x, y, e.offsetWidth, e.offsetHeight]; };
      // the smallest text in a region, in CSS px at the screen's own size
      const smallest = (e) => { let m = Infinity, n; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        while ((n = w.nextNode())) { if (!n.textContent.trim() || !n.parentElement.getClientRects().length) continue; m = Math.min(m, parseFloat(getComputedStyle(n.parentElement).fontSize) || m); }
        return Number.isFinite(m) ? m : 14; };
      const f = sc.querySelector('[data-screen-focus]'), fn = sc.querySelector('[data-screen-focus-narrow]');
      let [fx, fy, fw, fh] = f ? rectIn(f) : [0, 0, W0, H0];
      // the text: every heading, paragraph, link and button on the ground outside the screen and the nav
      let tb = 0, tr = 0;
      for (const t of el.querySelectorAll('h1, h2, h3, p, a, button, ul, ol, form')) {
        if (sc.contains(t) || t.closest('nav, header, [data-part^="nav"]') || !t.getClientRects().length) continue;
        const r = t.getBoundingClientRect(); tb = Math.max(tb, r.bottom - box.top); tr = Math.max(tr, r.right - box.left);
      }
      // the page's nav or header, never one inside the app (an app's own <header> bar would push the screen out of the box)
      const nav = [...el.querySelectorAll('nav, header, [data-part^="nav"]')].find((n) => !sc.contains(n));
      const top0 = nav ? Math.max(0, nav.getBoundingClientRect().bottom - box.top) : 0;
      const narrow = W < 720, side = !narrow && (el.dataset.quiet || 'top') === 'left';
      const gap = Math.max(24, Math.min(64, W * 0.04)), pad = Math.max(20, Math.min(64, W * 0.045));
      // the free area for the focus
      const ax = side ? tr + gap : pad, ay = side ? top0 + gap : Math.max(top0, tb) + gap;
      const aw = W - ax, ah = H - ay;
      // the focus at a readable size: about 0.66 of the free width, never above 1.25x; and no word of the app under
      // data-screen-text px (12): the scale never drops below that over the smallest text in the focus. A picture of
      // an app with 8 px words is grey noise; a crop of it at a readable size is the app.
      const minText = +el.dataset.screenText || 12;
      let s = Math.max(Math.min((aw * (narrow ? 0.9 : side ? 0.72 : 0.66)) / fw, 1.25), minText / smallest(f || app), 0.5);
      // a focus that no longer fits the free width at that size gives way to its narrow region (the in-focus row or
      // panel: data-screen-focus-narrow), set at the text's left edge with a little of the screen above it for
      // context; the rest is cut by the box
      const crop = !!fn && fw * s > aw * 0.98;
      if (crop) { [fx, fy, fw, fh] = rectIn(fn); s = Math.max(s, minText / smallest(fn)); }
      el.dataset.screenFocus = crop ? 'narrow' : 'focus';
      // where the focus sits: its left edge at the free area's start plus a share, its top a little below the area's
      const ctx0 = Math.min(ah * 0.2, 120);
      const fxT = ax + (narrow || crop ? 0 : aw * (side ? 0.04 : 0.32)), fyT = ay + (crop ? ctx0 : Math.min(ah * 0.08, 48));
      let x = fxT - fx * s, y = fyT - fy * s;
      // the screen's top edge never rises over the text, and its left edge stays on the page when the focus allows
      if (!side && !crop) y = Math.max(y, ay);
      // and its lower edge runs past the box's bottom (cropped there), unless that would open a gap under the text
      if (y + H0 * s < H + 8 && H - H0 * s + 12 < ay + 96) y = Math.max(y, H - H0 * s + 12);
      if (x > pad && fx * s < aw) x = Math.min(x, ax);
      // cropped: the rows just above the focus show (ctx0 px), anything higher is cut at the free area's top edge
      const ty1 = crop && y < ay ? (ay - y) / s : 0, ty0 = Math.max(0, ty1 - 12 / s);
      // the fall-off: opaque over the focus and a margin, then a fade that reaches the ground before the box edge
      const m = 0.18 * Math.max(fw, fh);
      const mx0 = fx + fw + m, mx1 = Math.max(mx0 + 160 / s, (W - x) / s - 8 / s);
      // (cropped: the rows run on to the box's bottom and fade only in its last 160 px)
      const my0 = crop ? Math.max(fy + fh, (H - y - 160) / s) : fy + fh + m * 0.6, my1 = Math.max(my0 + 140 / s, (H - y) / s - 4 / s);
      // a screen that runs past the box's left edge fades in from that edge to the focus (no sliver of a cut side bar)
      // (cropped to the narrow region: everything left of it is cut, the row starts clean)
      const lx0 = crop ? Math.max(0, fx - 14) : x < 0 ? -x / s : 0, lx = Math.max(lx0 + 1, crop ? fx + 4 : fx);
      const st = sc.style;
      // scaled about the focus's centre (so the push grows toward it): move the top-left corner back to x, y
      const ox = fx + fw / 2, oy = fy + Math.min(fh / 2, 160);
      st.setProperty('--gr-sx', (x - ox * (1 - s)).toFixed(1) + 'px'); st.setProperty('--gr-sy', (y - oy * (1 - s)).toFixed(1) + 'px'); st.setProperty('--gr-ss', s.toFixed(4));
      st.setProperty('--gr-ox', ox.toFixed(0) + 'px'); st.setProperty('--gr-oy', oy.toFixed(0) + 'px');
      st.setProperty('--gr-mx0', mx0.toFixed(0) + 'px'); st.setProperty('--gr-mx1', mx1.toFixed(0) + 'px');
      st.setProperty('--gr-ty0', ty0.toFixed(0) + 'px'); st.setProperty('--gr-ty1', ty1.toFixed(0) + 'px');
      st.setProperty('--gr-my0', my0.toFixed(0) + 'px'); st.setProperty('--gr-my1', my1.toFixed(0) + 'px');
      st.setProperty('--gr-lx0', (x < 0 || crop ? lx0 : 0).toFixed(0) + 'px'); st.setProperty('--gr-lx1', (x < 0 || crop ? lx : 0).toFixed(0) + 'px');
      el.classList.add('gr-live');
      el.dataset.screenScale = s.toFixed(2);
    };
    layout();
    if (!el.__grScreen) {
      el.__grScreen = new ResizeObserver(() => requestAnimationFrame(layout));
      el.__grScreen.observe(el); el.__grScreen.observe(app);
      document.fonts?.ready.then(layout);
    }
  };

  /* ------------------------------------------------------------ edges between sections */
  function edge(el, kind, seed) {
    const r = rng(seed + 91), W = 1440, H = 64;
    let d = '';
    if (kind === 'torn') {
      let y = H * 0.55, pts = [];
      for (let x = 0; x <= W; x += 6 + r() * 10) { y = Math.min(H * 0.85, Math.max(H * 0.25, y + (r() - 0.5) * 9)); pts.push(`${x.toFixed(1)},${y.toFixed(1)}`); }
      d = `M0,${H} L${pts.join(' L')} L${W},${H} Z`;
    } else if (kind === 'arch') {
      d = `M0,${H} L0,${H * 0.98} C${W * 0.2},${H * 0.98} ${W * 0.3},0 ${W / 2},0 C${W * 0.7},0 ${W * 0.8},${H * 0.98} ${W},${H * 0.98} L${W},${H} Z`;
    } else {
      const a = 0.3 + r() * 0.4;
      d = `M0,${H} L0,${H * 0.55} C${W * a * 0.5},${H * 0.2} ${W * a},${H * 0.25} ${W * (a + 0.12)},${H * 0.5} S${W * 0.85},${H * 0.75} ${W},${H * 0.42} L${W},${H} Z`;
    }
    let e = el.querySelector(':scope > .gr-edge');
    if (!e) { e = document.createElement('i'); e.className = 'gr-edge'; e.setAttribute('aria-hidden', 'true'); el.append(e); }
    e.dataset.kind = kind;
    e.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}"/></svg>`;
  }

  /* ------------------------------------------------------------ paint */
  const TILE = new Set(['paper', 'limewash']);
  const SHADER = new Set(['flow', 'bars', 'dots']);
  // a scene's data-ground names a colour of the palette (--p-bg, #fff, surface, inverse: scene.js paints it), never a
  // ground of this kit: it is left alone, unmarked and unwarned (clean-4 item 5, r22 Feld: a warning for every scene)
  const known = (id) => TILE.has(id) || SHADER.has(id) || id === 'leaves' || id === 'screen' || !!F[id];
  async function paint(el) {
    const id = el.dataset.ground;
    if (el.dataset.edge) edge(el, el.dataset.edge, +el.dataset.seed || 1);
    if (!id || id === 'cut') return;
    if (!known(id)) {
      const token = /^(--|#|rgb|hsl|oklch|oklab|lab|lch|color|var\()/i.test(id) || /^[a-z][a-z-]*$/.test(id) && !!getComputedStyle(document.documentElement).getPropertyValue('--p-' + id.replace(/^p-/, '')).trim()
        || ['page', 'bg', 'base', 'surface', 'inverse', 'dark', 'light', 'brand', 'accent', 'ink', 'muted', 'tint', 'lit', 'band'].includes(id);
      if (!token) console.warn('grounds: unknown ground', id);
      return;
    }
    // the box the layers sit in (grounds.css .ground: relative, isolated): without it a shader's canvas would sit in the
    // flow at its own pixel size, an opaque block over the content (round 15's dark strip under a WebGL hero)
    el.classList.add('ground');
    const rect = el.getBoundingClientRect(), dpr = Math.min(DPR, 2);
    const k = {
      el, id, dpr, seed: (+el.dataset.seed || 1) * 7 + 1,
      W: Math.round(Math.min(rect.width, 2400) * dpr), H: Math.round(Math.min(rect.height, 1800) * dpr),
      a: tone(el, '--gr-a', 'var(--bg)'), b: tone(el, '--gr-b', 'var(--surface)'), c: tone(el, '--gr-c', 'var(--accent)'),
      ink: tone(el, '--gr-ink', '#111'), muted: tone(el, '--muted', '#555'), accent: tone(el, '--accent', '#36c'),
      textInk: tone(el, '--ink', '#fff'),
      quietSide: el.dataset.quiet || 'left',
    };
    const side = quietFn(k.quietSide), nav = [...el.querySelectorAll('nav, header, [data-part^="nav"]')].find((n) => !n.closest('.gr-screen'));
    const navEnd = nav ? (nav.getBoundingClientRect().bottom - rect.top) / Math.max(1, rect.height) : 0, fade = 90 / Math.max(1, rect.height);
    k.quiet = navEnd > 0 && navEnd < 0.4 ? (x, y) => { const t = Math.min(1, Math.max(0, (y - navEnd) / fade)); return side(x, y) * t * t * (3 - 2 * t); } : side;
    const t0 = performance.now();
    try {
      if (SHADER.has(id)) {
        // the still first (also the fallback), then the shader over it
        const cvStill = still({ ...k, a: k.a, b: mix(k.a, k.b, 0.6) });
        el.style.backgroundImage = `url(${await toUrl(cvStill)})`; el.style.backgroundSize = '100% 100%';
        if (!el.querySelector(':scope > .gr-canvas')) shader(k);
      } else if (TILE.has(id)) {
        const { cv, size } = T[id](k);
        el.style.backgroundImage = `url(${await toUrl(cv)})`; el.style.backgroundSize = `${size}px ${size}px`; el.style.backgroundRepeat = 'repeat';
      } else if (id === 'leaves') {
        const base = canvas(4, 4), bctx = base.getContext('2d'); bctx.fillStyle = css(k.a); bctx.fillRect(0, 0, 4, 4);
        for (const layer of ['far', 'near']) {
          let c = el.querySelector(`:scope > .gr-layer[data-layer="${layer}"]`);
          if (!c) { c = document.createElement('i'); c.className = 'gr-layer'; c.dataset.layer = layer; c.setAttribute('aria-hidden', 'true'); el.prepend(c); }
          c.style.backgroundImage = `url(${await toUrl(F.leaves(k, layer))})`;
        }
      } else if (id === 'screen') {
        F.screen(k);
      } else if (F[id]) {
        const cv = await F[id](k);
        el.style.backgroundImage = `url(${await toUrl(cv)})`; el.style.backgroundSize = '100% 100%'; el.style.backgroundRepeat = 'no-repeat';
      } else return;
      el.dataset.painted = String(Math.round(performance.now() - t0));
    } catch (e) { console.warn('grounds:', id, e && e.message); }
  }
  // (data-ground on <html> is system.css's page tone, sky, sage or painting: never a ground to paint; grounds sit in the body)
  const all = () => [...document.querySelectorAll('[data-ground], [data-edge]')].filter((el) => el !== document.documentElement && el !== document.body);
  let ready;
  function start() {
    ready = Promise.all(all().map(paint)).then(() => { document.documentElement.dataset.grounds = 'ready'; });
    // repaint the full-box grounds when a box changes width (tiles and shaders look after themselves)
    let w = innerWidth, timer = 0;
    addEventListener('resize', () => { if (Math.abs(innerWidth - w) < 80) return; w = innerWidth; clearTimeout(timer); timer = setTimeout(() => all().filter((el) => !TILE.has(el.dataset.ground) && !SHADER.has(el.dataset.ground)).forEach(paint), 300); });
    return ready;
  }
  window.tasteGrounds = { paint, get ready() { return ready; }, ids: [...TILE, ...Object.keys(F).filter((x) => x !== 'leaves'), 'leaves', ...SHADER] };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
