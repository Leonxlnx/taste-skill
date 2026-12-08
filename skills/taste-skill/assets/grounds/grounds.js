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
      case 'center': return (x, y) => Math.max(s(0.18, 0.34, Math.abs(x - 0.5)), s(0.22, 0.36, Math.abs(y - 0.5)));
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
  // limewash or plaster: brushed clouds between two near tones, mottling and grain
  T.limewash = (k) => {
    const S = Math.round(640 * Math.min(k.dpr, 1.25)), n = noise2(k.seed), n2 = noise2(k.seed + 5), r = rng(k.seed + 3);
    const ra = ramp([[0, k.a], [0.55, mix(k.a, k.b, 0.55)], [1, k.b]], 256);
    return {
      cv: pixels(canvas(S, S), (x, y, o) => {
        const u = x / S, v = y / S;
        const wx = tileFbm(n2, u, v, 2, 2, 2), wy = tileFbm(n2, u + 0.37, v + 0.71, 2, 2, 2);
        let t = tileFbm(n, u + wx * 0.1, v + wy * 0.1, 2, 2, 4, 0.5) + n2(u * 12, v * 12, 12) * 0.1;
        t = Math.min(1, Math.max(0, 0.5 + t * 1.1));
        t = t * t * (3 - 2 * t) * 0.55;
        const i = Math.min(255, Math.max(0, Math.round(t * 255))) * 3, g = (r() - 0.5) * 0.01;
        o[0] = ra[i] + g; o[1] = ra[i + 1] + g; o[2] = ra[i + 2] + g;
      }),
      size: 640,
    };
  };
  // linen: a plain weave, threads 3 px apart, slubs along each thread, unevenness across the cloth
  T.linen = (k) => {
    const P = 3, N = 128, S = P * N, n = noise2(k.seed), r = rng(k.seed + 17);
    const warp = Array.from({ length: N }, () => (r() - 0.5) * 0.05), weft = Array.from({ length: N }, () => (r() - 0.5) * 0.05);
    const dA = slope(k.a), ca = k.a, cb = k.b;
    return {
      cv: pixels(canvas(S, S), (x, y, o) => {
        const cx = Math.floor(x / P), cy = Math.floor(y / P), fx = (x % P + 0.5) / P, fy = (y % P + 0.5) / P;
        const top = (cx + cy) & 1;              // which thread is on top at this crossing
        const prof = top ? Math.sin(fx * Math.PI) : Math.sin(fy * Math.PI);
        const slub = top ? warp[cx] + n(cx * 0.5, y / S * 8, 64, 8) * 0.035 : weft[cy] + n(x / S * 8, cy * 0.5 + 40, 8, 64) * 0.035;
        const m = Math.min(1, Math.max(0, 0.5 + tileFbm(n, x / S, y / S, 2, 2, 2) * 0.6)) * 0.35;
        const dl = (prof - 0.62) * 0.05 + slub * 0.6 + (top ? 0.004 : -0.004);
        o[0] = ca[0] + (cb[0] - ca[0]) * m + dA[0] * dl; o[1] = ca[1] + (cb[1] - ca[1]) * m + dA[1] * dl; o[2] = ca[2] + (cb[2] - ca[2]) * m + dA[2] * dl;
      }),
      size: S,
    };
  };
  // honed stone (travertine): bedding bands, small elongated pores with a lit lower lip, grain
  T.stone = (k) => {
    const S = Math.round(768 * Math.min(k.dpr, 1.25)), n = noise2(k.seed), r = rng(k.seed + 23);
    const ra = ramp([[0, mix(k.a, k.b, 0.0)], [0.5, mix(k.a, k.b, 0.45)], [1, k.b]], 256);
    const cv = pixels(canvas(S, S), (x, y, o) => {
      const u = x / S, v = y / S;
      const bed = tileFbm(n, u, v, 1, 16, 4, 0.6) * 0.8 + tileFbm(n, u, v, 2, 2, 3) * 0.3;
      let t = Math.min(1, Math.max(0, 0.5 + bed * 0.9)) * 0.6;
      const i = Math.round(t * 255) * 3, g = (r() - 0.5) * 0.014;
      o[0] = ra[i] + g; o[1] = ra[i + 1] + g; o[2] = ra[i + 2] + g;
    });
    const ctx = cv.getContext('2d'), pore = css(mix(k.b, k.ink, 0.22), 0.4), lip = css(mix(k.a, [1, 1, 1], 0.5), 0.3);
    for (let i = 0; i < 70; i++) {
      const x = r() * S, y = r() * S, w = (1.2 + r() ** 2.5 * 7) * k.dpr, h = (0.5 + r() * 1.1) * k.dpr;
      wrapDraw(ctx, S, (c) => {
        c.fillStyle = pore; c.beginPath(); c.ellipse(x, y, w, h, (r() - 0.5) * 0.08, 0, Math.PI * 2); c.fill();
        c.fillStyle = lip; c.beginPath(); c.ellipse(x, y + h * 0.9, w * 0.8, h * 0.35, 0, 0, Math.PI * 2); c.fill();
      });
    }
    return { cv, size: S / Math.min(k.dpr, 1.25) };
  };

  /* ------------------------------------------------------------ full-box grounds */
  const F = {};
  // speckled stoneware glaze: the glaze pools deeper in broad soft runs and breaks thin over ridges, iron speckles of
  // many sizes bleed a halo into it, one soft gloss; fewer speckles where the text sits
  F.glaze = (k) => {
    const { W, H } = k, n = noise2(k.seed), r = rng(k.seed + 31), q = k.quiet;
    const A = k.a, D = mix(k.a, k.b, 1), Tn = mix(k.a, [1, 1, 1], 0.35), dA = slope(k.a);
    const cv = pixels(canvas(W, H), (x, y, o) => {
      const u = x / W, v = y / H;
      const wv = n(u * 1.4 + 5, v * 1.4, 256) * 0.35;
      let p = 0.5 + n(u * 1.8 + wv, v * 2.6 - wv, 256) * 0.7 + n(u * 6, v * 9, 256) * 0.12;
      p = Math.min(1, Math.max(0, p));
      const pool = Math.max(0, p - 0.45) * 1.3, brk = Math.max(0, 0.3 - p) * 1.2;
      const gloss = Math.exp(-((((u - 0.7) * 1.6) - (v - 0.25) * 0.8) ** 2) * 9) * 0.016;
      for (let c = 0; c < 3; c++) o[c] = A[c] + (D[c] - A[c]) * pool + (Tn[c] - A[c]) * brk + dA[c] * gloss;
    });
    const ctx = cv.getContext('2d'), iron = mix(mix(k.ink, k.accent, 0.3), k.a, 0.12), halo = mix(k.a, mix(k.ink, k.accent, 0.5), 0.18);
    const count = Math.round((W * H) / (1500 * k.dpr * k.dpr));
    for (let i = 0; i < count; i++) {
      const x = r() * W, y = r() * H, calm = q(x / W, y / H);
      if (r() > 0.3 + 0.7 * calm) continue;
      const s = (0.4 + r() ** 4 * 3.2) * k.dpr;
      if (s > 1.1 * k.dpr) { const g = ctx.createRadialGradient(x, y, 0, x, y, s * 3.2); g.addColorStop(0, css(halo, 0.5)); g.addColorStop(1, css(halo, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s * 3.2, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = css(iron, 0.5 + r() * 0.4); ctx.beginPath(); ctx.ellipse(x, y, s, s * (0.7 + r() * 0.3), r() * 3, 0, Math.PI * 2); ctx.fill();
    }
    return cv;
  };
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
  // perforated sheet (a speaker grille, a pegboard, the bolt grid of a climbing wall): round holes on a pitch,
  // the inner wall lit from above; the text side has no holes, cut on whole cells
  F.perforated = (k) => {
    const { W, H, dpr } = k, P = 26 * dpr, R = 4.6 * dpr, q = k.quiet;
    const base = canvas(W, H), ctx = base.getContext('2d');
    ctx.fillStyle = css(k.a); ctx.fillRect(0, 0, W, H);
    const hole = css(mix(k.a, k.ink, 0.62)), wall = css(mix(k.a, k.ink, 0.25)), lip = css(mix(k.a, [1, 1, 1], 0.45), 0.6);
    const ox = (W % P) / 2 + P / 2, oy = (H % P) / 2 + P / 2;
    for (let y = oy; y < H; y += P) for (let x = ox; x < W; x += P) {
      if (q(x / W, y / H) < 0.55 || x < P * 1.5 || x > W - P * 1.5 || y < P * 1.5 || y > H - P * 1.5) continue;
      ctx.fillStyle = wall; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hole; ctx.beginPath(); ctx.arc(x, y - R * 0.18, R * 0.82, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = lip; ctx.lineWidth = 0.8 * dpr; ctx.beginPath(); ctx.arc(x, y, R + 0.4 * dpr, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    }
    return base;
  };
  // light falling through a window onto a wall: a tall window of two by three panes thrown down and sideways by a
  // low sun, crisp at the sill and softer at the top (the penumbra grows with distance), the wall in shade around it
  F.window = (k) => {
    const W = Math.round(k.W), H = Math.round(k.H), n = noise2(k.seed), r = rng(k.seed + 51), sc = W / 1440;
    const right = k.quietSide !== 'right';
    const sharpPanes = canvas(W, H);
    const mk = (blur) => {
      const c = canvas(W, H), m = c.getContext('2d');
      m.filter = `blur(${blur * sc}px)`; m.drawImage(sharpPanes, 0, 0);
      return m.getImageData(0, 0, W, H).data;
    };
    {
      const m = sharpPanes.getContext('2d'); m.fillStyle = '#fff';
      const x0 = (right ? 0.6 : 0.12) * W, y0 = 0.2 * H, pw = 0.105 * W, ph = 0.2 * H, bar = 0.011 * W, lean = (right ? 1 : -1) * 0.34;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
        const x = x0 + i * (pw + bar), y = y0 + j * (ph + bar);
        const sk = (yy) => (yy - y0) * lean;
        m.beginPath(); m.moveTo(x + sk(y), y); m.lineTo(x + pw + sk(y), y); m.lineTo(x + pw + sk(y + ph), y + ph); m.lineTo(x + sk(y + ph), y + ph); m.closePath(); m.fill();
      }
    }
    const sharp = mk(2.5), soft = mk(14);
    const shade = mix(k.a, k.ink, 0.075), lit = mix(mix(k.a, [1, 1, 1], 0.6), mix(k.accent, [1, 0.85, 0.6], 0.5), 0.05);
    const dS = slope(shade);
    return pixels(canvas(W, H), (x, y, o) => {
      const v = y / H, mixT = Math.min(1, Math.max(0, (0.85 - v) / 0.6));
      const i = (y * W + x) * 4, L = (sharp[i] * (1 - mixT) + soft[i] * mixT) / 255, t = L * L * (3 - 2 * L);
      const wall = n(x / W * 4, y / H * 3, 256) * 0.006 + (r() - 0.5) * 0.004;
      const bounce = Math.exp(-(((x / W) - (right ? 0.72 : 0.28)) ** 2) * 2.2 - ((v - 0.6) ** 2) * 2) * 0.018;
      const inPatch = 0.75 + 0.25 * Math.min(1, Math.max(0, (v - 0.2) / 0.7));   // brighter toward the sill
      const f = t * 0.6 * inPatch;
      for (let c = 0; c < 3; c++) o[c] = shade[c] + (lit[c] - shade[c]) * f + dS[c] * (wall + bounce);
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
  // sky by time of day: zenith to horizon in the page's tones, the colour drains near the horizon
  F.sky = (k) => {
    const s = 1, W = Math.round(k.W * s), H = Math.round(k.H * s), t = k.el.dataset.time || 'day';
    const { a, b, ink, accent } = k;
    const stops = t === 'night' ? [[0, mix(ink, accent, 0.12)], [0.7, mix(ink, accent, 0.28)], [1, mix(mix(ink, accent, 0.4), a, 0.18)]]
      : t === 'dusk' ? [[0, mix(ink, accent, 0.45)], [0.55, mix(accent, a, 0.35)], [0.88, mix(accent, a, 0.62)], [1, mix(a, accent, 0.18)]]
        : t === 'dawn' ? [[0, mix(b, a, 0.25)], [0.6, mix(a, accent, 0.12)], [1, mix(a, accent, 0.3)]]
          : [[0, b], [0.62, mix(b, a, 0.55)], [1, a]];
    const ra = ramp(stops, 1024);
    return pixels(canvas(W, H), (x, y, o) => {
      const v = y / H, u = x / W;
      let tt = 1 - Math.exp(-3.2 * v); tt /= 1 - Math.exp(-3.2);
      tt = Math.min(1, Math.max(0, tt + (u - 0.5) * 0.04));
      const i = Math.round(tt * 1023) * 3; o[0] = ra[i]; o[1] = ra[i + 1]; o[2] = ra[i + 2];
    });
  };
  // a colour field in two brand tones: one long soft transition along a gently bent line, no blobs
  F.field = (k) => {
    const s = 1, W = Math.round(k.W * s), H = Math.round(k.H * s), r = rng(k.seed + 71), ph = r() * 6.28;
    const ra = ramp([[0, k.a], [0.5, mix(k.a, k.b, 0.5)], [1, k.b]], 1024);
    const toB = k.quietSide === 'right' ? -1 : 1;
    return pixels(canvas(W, H), (x, y, o) => {
      const u = x / W, v = y / H;
      let d = (toB > 0 ? u : 1 - u) * 0.8 + v * 0.35 + Math.sin(v * 2.4 + ph) * 0.06;
      let t = Math.min(1, Math.max(0, (d - 0.38) / 0.62)); t = t * t * (3 - 2 * t);
      const i = Math.round(t * 1023) * 3; o[0] = ra[i]; o[1] = ra[i + 1]; o[2] = ra[i + 2];
    });
  };
  // a studio sweep (the paper backdrop that curves into the floor): one key light high on one side, the cove
  // darker, the floor lit in front of the object
  F.sweep = (k) => {
    const s = 1, W = Math.round(k.W * s), H = Math.round(k.H * s);
    const dA = slope(k.a), hx = k.quietSide === 'right' ? 0.35 : 0.62;
    return pixels(canvas(W, H), (x, y, o) => {
      const u = x / W, v = y / H;
      const key = Math.exp(-(((u - hx) / 0.42) ** 2 + ((v - 0.18) / 0.7) ** 2)) * 0.07;
      const cove = -Math.exp(-(((v - 0.7) / 0.09) ** 2)) * 0.022;
      const pool = v > 0.7 ? Math.exp(-(((u - hx) / 0.3) ** 2 + ((v - 0.84) / 0.12) ** 2)) * 0.035 : 0;
      const vig = -((u - 0.5) ** 2) * 0.06 - Math.max(0, v - 0.9) * 0.08;
      put(o, k.a, dA, -0.035 + key + cove + pool + vig);
    });
  };
  // terrazzo: a dense pour of chips in three palette tones set in a tinted matrix; where the text sits the chips are
  // small and close to the matrix tone, so the floor stays one surface and the words stay quiet
  F.terrazzo = (k) => {
    const { W, H, dpr } = k, r = rng(k.seed + 81), q = k.quiet, n = noise2(k.seed);
    const dA = slope(k.a);
    const cv = pixels(canvas(W, H), (x, y, o) => put(o, k.a, dA, n(x / W * 5, y / H * 4, 256) * 0.006 + (r() - 0.5) * 0.02));
    const ctx = cv.getContext('2d');
    const tones = [mix(k.a, k.ink, 0.3), mix(k.a, k.accent, 0.55), mix(k.a, k.muted, 0.28), mix(k.a, [1, 1, 1], 0.55), mix(k.a, k.b, 0.8)];
    const count = Math.round((W * H) / (150 * dpr * dpr));
    for (let i = 0; i < count; i++) {
      const x = r() * W, y = r() * H, calm = q(x / W, y / H);
      const big = r() < 0.04, R = (big ? 7 + r() * 9 : 1.4 + r() ** 1.8 * 5) * dpr, sides = 5 + Math.floor(r() * 3), rot = r() * 6.28;
      const c = mix(tones[Math.floor(r() ** 1.2 * tones.length)], k.a, (1 - calm) * 0.72);
      ctx.fillStyle = css(c); ctx.beginPath();
      for (let j = 0; j < sides; j++) { const a = rot + (j / sides) * 6.28 + (r() - 0.5) * 0.7, rr = R * (0.5 + r() * 0.55); ctx[j ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
    }
    return cv;
  };
  // a topographic map: contour lines from a seeded height field, every fifth line heavier, calm under text
  F.topo = (k) => {
    const { W, H, dpr } = k, n = noise2(k.seed), q = k.quiet, G = 5 * dpr;
    const cv = canvas(W, H), ctx = cv.getContext('2d');
    ctx.fillStyle = css(k.a); ctx.fillRect(0, 0, W, H);
    const cols = Math.ceil(W / G) + 1, rows = Math.ceil(H / G) + 1, h = new Float32Array(cols * rows);
    const sc = 1 / (520 * dpr);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = i * G * sc, y = j * G * sc;
      const wx = n(x * 0.7 + 9, y * 0.7, 256) * 0.6;
      h[j * cols + i] = n(x + wx, y, 256) + 0.5 * n(x * 2.1, y * 2.1 + 4, 256) + 0.22 * n(x * 4.3 + 7, y * 4.3, 256);
    }
    const step = 0.075, line = mix(k.a, k.ink, 1);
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
      ctx.strokeStyle = css(line, index ? 0.2 : 0.11); ctx.lineWidth = (index ? 1.25 : 0.75) * dpr; ctx.stroke();
    }
    // calm the text side: paint the ground back over it with a soft mask
    const m = canvas(W, H), mc = m.getContext('2d'), md = mc.createImageData(W, H);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const t = 1 - q(x / W, y / H); md.data[i] = k.a[0] * 255; md.data[i + 1] = k.a[1] * 255; md.data[i + 2] = k.a[2] * 255; md.data[i + 3] = t * 0.82 * 255; }
    mc.putImageData(md, 0, 0); ctx.drawImage(m, 0, 0);
    return cv;
  };
  // a pattern made from the brand mark: tone on tone, whole marks only, none where the text sits; or one big crop
  F.mark = (k) => {
    const { W, H, dpr, el } = k, q = k.quiet;
    const cv = canvas(W, H), ctx = cv.getContext('2d');
    ctx.fillStyle = css(k.a); ctx.fillRect(0, 0, W, H);
    const tone2 = mix(k.a, k.b, 1), d = el.dataset.mark, initials = (el.dataset.initials || '').slice(0, 3);
    const draw = (x, y, size, rot = 0) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      if (d) { const p = new Path2D(d); ctx.scale(size / 100, size / 100); ctx.translate(-50, -50); ctx.fill(p); }
      else { ctx.font = `600 ${size}px ${getComputedStyle(el).getPropertyValue('--font-display') || 'serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(initials || '·', 0, 0); }
      ctx.restore();
    };
    ctx.fillStyle = css(tone2);
    if ((el.dataset.layout || 'grid') === 'crop') {
      const size = H * 1.35, right = k.quietSide !== 'right';
      draw(right ? W - size * 0.28 : size * 0.28, H * 0.55, size);
    } else {
      const S = 64 * dpr, gap = S * 2.1;
      for (let row = 0, y = gap / 2; y < H + gap; y += gap * 0.5, row++) for (let x = (row % 2 ? gap / 2 : 0) + gap / 4; x < W + gap; x += gap) {
        if (q(x / W, y / H) < 0.7) continue;
        draw(x, y, S);
      }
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
    const sh = k.ink, q = k.quiet;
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
    'float qz(vec2 u){if(Q<.5)return smoothstep(.36,.64,u.x);if(Q<1.5)return smoothstep(.64,.36,u.x);return smoothstep(.12,.34,length((u-.5)*vec2(1.,1.4)));}' +
    'vec3 dz(vec3 c){return c+(h(gl_FragCoord.xy+fract(t))-.5)/255.;}';
  const FS = {
    // slow ink in water: a twice-warped field between the ground and the second tone, a thin lit edge
    flow: HEAD + 'void main(){vec2 u=gl_FragCoord.xy/R;vec2 p=u*vec2(R.x/R.y,1.)*1.6+S;float tt=t*.035;' +
      'vec2 q=vec2(fb(p+tt),fb(p+vec2(5.2,1.3)-tt));vec2 r=vec2(fb(p+2.4*q+vec2(1.7,9.2)+tt*.7),fb(p+2.4*q+vec2(8.3,2.8)));float f=fb(p+2.2*r);' +
      'float m=smoothstep(.35,.85,f)*(.25+.75*qz(u));vec3 c=mix(A,B,m*.9);c=mix(c,C,smoothstep(.02,0.,abs(f-.62))*.18*qz(u));gl_FragColor=vec4(dz(c),1.);}',
    // light through slats: soft vertical bars of the second tone drifting at three depths, lit from the top
    bars: HEAD + 'float bar(float x,float w){return smoothstep(w,0.,abs(fract(x)-.5));}void main(){vec2 u=gl_FragCoord.xy/R;float tt=t*.02;' +
      'float b=bar(u.x*3.+tt+S,.22)*.55+bar(u.x*5.3-tt*1.3+S*2.,.16)*.35+bar(u.x*8.1+tt*1.9,.1)*.2;' +
      'float fall=pow(u.y,1.4);float m=b*fall*(.3+.7*qz(u));vec3 c=mix(A,B,m);c=mix(c,C,b*fall*fall*.12*qz(u));gl_FragColor=vec4(dz(c),1.);}',
    // a dot matrix whose dots swell with a slow wave field (data moving through a grid)
    dots: HEAD + 'void main(){vec2 u=gl_FragCoord.xy/R;float cell=14.*min(1.5,R.x/1440.+.5);vec2 g=gl_FragCoord.xy/cell;vec2 id=floor(g),f=fract(g)-.5;' +
      'vec2 cu=(id+.5)*cell/R;float w=fb(cu*vec2(R.x/R.y,1.)*2.2+vec2(t*.04,-t*.025)+S);float rad=.06+.36*smoothstep(.4,.8,w)*qz(cu);' +
      'float px=1./cell;float d=smoothstep(rad+px,rad-px,length(f));vec3 c=mix(A,mix(B,C,smoothstep(.7,.9,w)*.4),d*(.35+.65*qz(cu)));gl_FragColor=vec4(dz(c),1.);}',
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
  const TILE = new Set(['paper', 'limewash', 'linen', 'stone']);
  const SHADER = new Set(['flow', 'bars', 'dots']);
  async function paint(el) {
    const id = el.dataset.ground;
    if (el.dataset.edge) edge(el, el.dataset.edge, +el.dataset.seed || 1);
    if (!id || id === 'cut') return;
    const rect = el.getBoundingClientRect(), dpr = Math.min(DPR, 2);
    const k = {
      el, id, dpr, seed: (+el.dataset.seed || 1) * 7 + 1,
      W: Math.round(Math.min(rect.width, 2400) * dpr), H: Math.round(Math.min(rect.height, 1800) * dpr),
      a: tone(el, '--gr-a', 'var(--bg)'), b: tone(el, '--gr-b', 'var(--surface)'), c: tone(el, '--gr-c', 'var(--accent)'),
      ink: tone(el, '--gr-ink', '#111'), muted: tone(el, '--muted', '#555'), accent: tone(el, '--accent', '#36c'),
      textInk: tone(el, '--ink', '#fff'),
      quietSide: el.dataset.quiet || 'left',
    };
    const side = quietFn(k.quietSide), nav = el.querySelector('nav, header, [data-part^="nav"]');
    const navEnd = nav ? (nav.getBoundingClientRect().bottom - rect.top) / Math.max(1, rect.height) : 0, fade = 90 / Math.max(1, rect.height);
    k.quiet = navEnd > 0 && navEnd < 0.4 ? (x, y) => { const t = Math.min(1, Math.max(0, (y - navEnd) / fade)); return side(x, y) * t * t * (3 - 2 * t); } : side;
    const t0 = performance.now();
    try {
      if (SHADER.has(id)) {
        // the still first (also the fallback), then the shader over it
        const still = F.field({ ...k, a: k.a, b: mix(k.a, k.b, 0.6) });
        el.style.backgroundImage = `url(${await toUrl(still)})`; el.style.backgroundSize = '100% 100%';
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
      } else if (F[id]) {
        const cv = await F[id](k);
        el.style.backgroundImage = `url(${await toUrl(cv)})`; el.style.backgroundSize = '100% 100%'; el.style.backgroundRepeat = 'no-repeat';
      } else { console.warn('grounds: unknown ground', id); return; }
      el.dataset.painted = String(Math.round(performance.now() - t0));
    } catch (e) { console.warn('grounds:', id, e && e.message); }
  }
  const all = () => [...document.querySelectorAll('[data-ground], [data-edge]')];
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
