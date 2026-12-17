// The grade step (clean-8b item 1; r24: Kalkhof's photographs stayed in two grades, an orange sauna beside cold white
// eggs and rooms, "one warm grade" asked by both critics, while Osteria's builder regraded the stand-ins by hand with
// ffmpeg and that page scored best for its pictures). photos.mjs grade (and fetch, by default) brings every photograph
// of the page into the plan's one light (plan.json grade, lib/photo-band.mjs GRADE): the same correction a printer makes
// to a set of prints, never a look laid over them:
//   - white balance: one gain on red and one on blue in linear light (a cold room warmed, a golden one cooled), solved
//     so every photograph's mean b* (warm over 0) lands on one b* for the whole set: the set's own median, held 2 inside
//     the band's window (clean-11b item 10; r27 Kalkhof: each frame only pulled into the warm window, a third of the way
//     to its middle, left a winter hill and a white bedroom at b* 5 to 7 beside a field, a sauna and an orchard at 13
//     to 15, "snapshots in three grades"); at most about 10 b* of it, so a white stays white;
//   - colour: a photograph far more colourful than the set (an orange sauna, a yellow pasta sheet) is calmed toward the
//     set's own chroma (at most to 0.72 of it), a grey one left as it is: the subject keeps its colour;
//   - light: a gamma on luminance (hue and chroma kept) moves a dim frame up into daylight, a bright one down into low
//     light, only past the band's edge (0.72 to 1.4); never on a cut-out on studio white (no grade makes it a dim room);
//   - one shoulder above 0.85 of white, the same on every graded photograph, so a lifted highlight rolls off instead of
//     clipping. A photograph already inside the band is left as it is (not even re-encoded).
// Measured with lib/photo-band.mjs's own numbers (mean L*, b* over the opaque pixels), so the gate's photo-band reads
// what the grade aimed for. A cut-out on studio white stays outside a low-light band (no grade makes it a dim room):
// cut it out or swap it. Pure functions on raw pixels (rgb24 or rgba from ffmpeg); photos.mjs reads and writes files.
import { labOf, lightOf, onWhite, GRADE } from './photo-band.mjs';

const LIN = new Float64Array(256);
for (let i = 0; i < 256; i++) { const v = i / 255; LIN[i] = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }
const ENC_N = 8192, ENC = new Uint8Array(ENC_N + 1);
for (let i = 0; i <= ENC_N; i++) { const v = i / ENC_N; ENC[i] = Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); }
const enc = (v) => ENC[v <= 0 ? 0 : v >= 1 ? ENC_N : Math.round(v * ENC_N)];
const KR = 0.2126, KG = 0.7152, KB = 0.0722;
// the shared shoulder: linear luminance above 0.85 eases toward 1 (the same on every photograph)
const SHOULDER = 0.85;
const shoulder = (y) => (y <= SHOULDER ? y : SHOULDER + (1 - SHOULDER) * (1 - Math.exp(-(y - SHOULDER) / (1 - SHOULDER))));
export const IDENTITY = { t: 0, u: 0, s: 1, g: 1 };

/* px: Uint8 pixels, channels 3 or 4 (alpha kept as it is). p: { t: temperature (red gain e^(t/2), blue e^-t), u: tint
   (green gain e^-u), s: saturation around luminance, g: gamma on luminance }, the gains scaled so a grey keeps its
   luminance. Returns new pixels */
export function gradePixels(px, channels, p = IDENTITY) {
  const out = new Uint8Array(px.length);
  const t = p.t || 0, gr0 = Math.exp(0.45 * t), gg0 = Math.exp(-(p.u || 0)), gb0 = Math.exp(-t), k = 1 / (KR * gr0 + KG * gg0 + KB * gb0);
  const gr = gr0 * k, gg = gg0 * k, gb = gb0 * k, s = p.s ?? 1, g = p.g ?? 1;
  for (let i = 0; i < px.length; i += channels) {
    let r = LIN[px[i]] * gr, gn = LIN[px[i + 1]] * gg, b = LIN[px[i + 2]] * gb;
    let y = KR * r + KG * gn + KB * b;
    r = y + s * (r - y); gn = y + s * (gn - y); b = y + s * (b - y);
    if (r < 0) r = 0; if (gn < 0) gn = 0; if (b < 0) b = 0;
    y = KR * r + KG * gn + KB * b;
    if (y > 1e-6) {
      const y2 = shoulder(g === 1 ? y : y ** g), f = y2 / y;
      r *= f; gn *= f; b *= f; y = y2;
      // a channel over white is brought back toward the luminance (its hue kept), never clipped alone
      const m = Math.max(r, gn, b);
      if (m > 1) { const c = (1 - y) / (m - y); r = y + (r - y) * c; gn = y + (gn - y) * c; b = y + (b - y) * c; }
    }
    out[i] = enc(r); out[i + 1] = enc(gn); out[i + 2] = enc(b);
    if (channels === 4) out[i + 3] = px[i + 3];
  }
  return out;
}

// mean L*, a*, b* and chroma over the opaque pixels (as lib/photo-band.mjs lightOf reads them), with the near-black share
export function measurePixels(px, channels) {
  let L = 0, A = 0, B = 0, C = 0, dark = 0, n = 0;
  for (let i = 0; i < px.length; i += channels) {
    if (channels === 4 && px[i + 3] < 128) continue;
    const [l, a, b] = labOf(px[i], px[i + 1], px[i + 2]);
    L += l; A += a; B += b; C += Math.hypot(a, b); if (l < 25) dark++; n++;
  }
  return n ? { L: L / n, a: A / n, b: B / n, C: C / n, dark: dark / n } : null;
}

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const median = (v) => { const s = [...v].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : 0; };
// bisection on one parameter of p so f(measure) reaches the goal (f rises with the parameter when up is true)
function bisect(sample, ch, p, key, lo, hi, read, goal, up) {
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2, m = measurePixels(gradePixels(sample, ch, { ...p, [key]: mid }), ch), v = read(m);
    if ((v < goal) === up) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/* the set's grade: samples [{ px, channels, w }] (each photograph small, 64 px or so, by area), band { light: 'day' |
   'low', temp: 'warm' | 'neutral' | null }. Returns per photograph { params, before, target, after } (after measured
   on the sample) */
export function gradeSet(samples, band) {
  const W = band && band.temp ? GRADE[band.temp] : null, Lw = GRADE.light[band && band.light === 'low' ? 'low' : 'day'];
  const before = samples.map((s) => measurePixels(s.px, s.channels));
  const Cmed = median(before.filter(Boolean).map((m) => m.C));
  const cHi = Math.max(GRADE.chroma.floor, Cmed * GRADE.chroma.over);
  const calm = (m) => (band && band.temp && m.C > cHi ? clamp(cHi / m.C, GRADE.chroma.least, 1) : 1);
  // the set's one b*: the median of the photographs as their colour is calmed, held GRADE.inset inside the window
  const setB = W ? clamp(median(samples.map((s, i) => (before[i] ? measurePixels(gradePixels(s.px, s.channels, { ...IDENTITY, s: calm(before[i]) }), s.channels).b : null)).filter((x) => x !== null)), W.b[0] + GRADE.inset, W.b[1] - GRADE.inset) : null;
  return samples.map((s, i) => {
    const m = before[i];
    if (!m) return { params: IDENTITY, before: null, target: null, after: null };
    const p = { ...IDENTITY };
    // colour: a photograph much more colourful than the set is calmed toward it (the subject keeps its colour)
    p.s = calm(m);
    const target = {};
    // white balance: mean b* onto the set's one b*
    if (W) {
      const b0 = measurePixels(gradePixels(s.px, s.channels, p), s.channels).b;
      target.b = setB;
      if (Math.abs(target.b - b0) > 0.3) p.t = bisect(s.px, s.channels, p, 't', -GRADE.t, GRADE.t, (x) => x.b, target.b, true);
      // a tint only past its window (a green or magenta cast), a little
      const a0 = measurePixels(gradePixels(s.px, s.channels, p), s.channels).a;
      if (a0 > W.a[1] || a0 < W.a[0]) { target.a = clamp(a0, W.a[0], W.a[1]); p.u = bisect(s.px, s.channels, p, 'u', -GRADE.u, GRADE.u, (x) => x.a, target.a, true); }
    }
    // light: the mean L* into the band's window, only past its edge (a cut-out on studio white keeps its white)
    const l0 = measurePixels(gradePixels(s.px, s.channels, p), s.channels).L;
    if ((l0 < Lw[0] || l0 > Lw[1]) && !onWhite(lightOf(s.px, s.channels, s.w || 0))) { target.L = clamp(l0, Lw[0], Lw[1]); p.g = bisect(s.px, s.channels, p, 'g', GRADE.gamma[0], GRADE.gamma[1], (x) => -x.L, -target.L, true); }
    const r3 = (x) => Math.round(x * 1000) / 1000;
    const params = { t: r3(p.t), u: r3(p.u), s: r3(p.s), g: r3(p.g) };
    const after = measurePixels(gradePixels(s.px, s.channels, params), s.channels);
    return { params, before: m, target, after };
  });
}
export const isIdentity = (p) => !p || (Math.abs(p.t) < 0.002 && Math.abs(p.u) < 0.002 && Math.abs(p.s - 1) < 0.002 && Math.abs(p.g - 1) < 0.002);
