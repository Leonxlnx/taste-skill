// One light a page (clean-6a item 1; r23 Osteria: a tagliatelle nest cut out on studio white beside dark evening rooms,
// "photos in two grades" to both critics; r22 Feld: three purples). A photograph's light, read from its own pixels: mean
// L* (CIELAB lightness, 0 to 100), the share of near-white pixels (L* 88 or more at chroma under 10: a studio sweep, the
// white around a cut-out), the share of dark ones (L* under 25), mean b* (warm over 0, cool under) and the share it
// leaves transparent (a cut-out on the page ground). A page keeps its photographs inside one band: one light (daylight
// or low light) and one temperature (warm or neutral; none on a black-and-white page). start.mjs deals the band into
// plan.json grade { id, light } and the photos line; photos.mjs measures the library, pick keeps to the band and fetch
// says when a search result falls outside it; the gate's photo-band (study-checks.mjs) reads the page's photographs.
// Node 18+, no packages; lightOf runs on raw pixels (ffmpeg rgb24 or rgba, a canvas's ImageData).

// the band's edges, read off the library (246 frames on disk) and the r23 pages: a dim evening room L* 32 to 37, a
// kitchen detail 51 to 66, the nest on studio white L* 90 with 80% near-white
export const LIGHT = { day: 68, white: 0.3, low: 38, dark: 0.45, warmB: -4, neutralB: [-10, 16], clear: 0.15 };
// a cold part (clean-9c item 4; r25 Kalkhof: the sunlit farmhouse under a blue sky, 21% of it at b* under -12, beside a
// set with none, graded to a mean b* of 5.1 and so inside the warm window, "a bright summer house breaks the grade on dark
// brown"): the mean hides a blue sky or cloth that no white balance brings into a warm set. On a warm page a photograph
// whose cold share (b* under COLD.b) is COLD.share or more in a set whose median holds COLD.set at most (it is the one
// with a sky) is off the grade; r25 Osteria's tagliatelle on a blue cloth (12%) and a set of mountain skies (r20 Chasa,
// half of them cold) stay in it
export const COLD = { b: -12, share: 0.15, set: 0.05 };
// the grade's windows (clean-8b item 1, lib/photo-grade.mjs): photos.mjs grade brings each photograph's mean b* into
// its temperature's window (a third of the way to the middle first), its a* into a wide one, its mean L* into the
// light's; the gate's photo-band reads the temperature windows GRADE.slack wider. Nine b* wide, so a graded set spans
// under photo-grade's 10
export const GRADE = {
  warm: { b: [5, 14], a: [-10, 12] }, neutral: { b: [-2, 7], a: [-10, 10] },
  light: { day: [46, 86], low: [20, 66] },
  chroma: { floor: 14, over: 1.5, least: 0.62 }, pull: 1 / 3, inset: 2, t: 0.3, u: 0.15, gamma: [0.72, 1.4], slack: 2,
};

export function labOf(r, g, b) {
  const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const R = f(r), G = f(g), B = f(b);
  const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  const k = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = k(X), fy = k(Y), fz = k(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
// the light of a picture from its pixels (3 channels, or 4 with alpha; width w, square when not given): { lstar, bstar,
// white, dark, edge, clear }; edge is the near-white share of its outer ring (3 pixels deep), so a sweep of studio white
// around an object tells from snow or a pale sky; a pixel under half opacity is left out and counted in clear
export function lightOf(px, channels = 3, w = 0) {
  const total = Math.floor(px.length / channels), W = w || Math.round(Math.sqrt(total)), H = Math.max(1, Math.round(total / W));
  let L = 0, B = 0, white = 0, dark = 0, clear = 0, n = 0, ring = 0, ringWhite = 0, cold = 0;
  for (let k = 0; k < total; k++) {
    const i = k * channels, x = k % W, y = Math.floor(k / W), onRing = x < 3 || y < 3 || x >= W - 3 || y >= H - 3;
    if (channels === 4 && px[i + 3] < 128) { clear++; continue; }
    const [l, a, b] = labOf(px[i], px[i + 1], px[i + 2]), wh = l >= 88 && Math.hypot(a, b) < 10;
    L += l; B += b; n++;
    if (wh) white++;
    if (b < COLD.b) cold++;
    if (l < 25) dark++;
    if (onRing) { ring++; if (wh) ringWhite++; }
  }
  if (!n) return null;
  const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
  return { lstar: r1(L / n), bstar: r1(B / n), white: r2(white / n), dark: r2(dark / n), edge: r2(ringWhite / Math.max(1, ring)), clear: r2(clear / Math.max(1, total)), cold: r2(cold / n) };
}
// a cut-out on studio white (the product's own shot): a quarter of its pixels near-white, its outer ring mostly so (a
// frame measured before the ring was read counts by its white share alone)
export const onWhite = (m) => !!m && m.white >= LIGHT.white * 0.85 && (typeof m.edge !== 'number' || m.edge >= 0.6);
// a cut-out on the page ground: its white taken out, so it stands in the page's light, not in a photograph's
export const cutOut = (m) => !!m && m.clear >= LIGHT.clear;
// day (bright, or on studio white), low (dim: a room by lamplight, dusk) or mid (fits either band)
export function lightClass(m) {
  if (!m || typeof m.lstar !== 'number') return '';
  if (m.lstar >= LIGHT.day || onWhite(m)) return 'day';
  if (m.lstar < LIGHT.low || m.dark >= LIGHT.dark) return 'low';
  return 'mid';
}

// a place that lives in the evening: its photographs are rooms by lamplight, never daylight frames
const EVENING = /\b(?:wine bars?|cocktail\w*|(?:tapas|piano|whisky|beer|jazz) bars?|pubs?|taverns?|bistros? (?:for|at) (?:dinner|night)|dinners?|suppers?|evenings?|nightly|nights? a week|candle-?lit|jazz|nightclubs?|club nights?|late (?:kitchen|sessions?|shows?)|(?:opens?|open) at (?:1[7-9]|2[0-3])[:.h]?\d{0,2}|from (?:1[7-9]|2[0-3])[:.h]\d\d|from (?:[5-9]|1[01]) ?pm)\b/i;
const NOT_A_PLACE_BAR = /\b(?:chocolate|granola|protein|soap|energy|cereal|candy|snack) bars?\b/i;
/* the page's band: { light: 'day' | 'low', temp: 'warm' | 'neutral' | null, why }. Low light for a place that lives in
   the evening (a wine bar, a dinner kitchen, a hall with nights a week, a bar trade), daylight for every other page.
   The temperature follows the plan's grade: warm on a warm grade, none on mono, neutral otherwise (the brand colour
   never tints the photographs: it goes to type, buttons and one ground). o: page, brief, trade, grade (its id) */
export function bandOf(o = {}) {
  const brief = String(o.brief || '').replace(NOT_A_PLACE_BAR, ''), trade = String(o.trade || '').toLowerCase();
  const evening = String(o.page || '') === 'place' && (EVENING.test(brief) || /\b(?:bar|pub|wine bar|cocktail)\b/.test(trade));
  const grade = String(o.grade || '');
  const temp = grade === 'mono' ? null : grade === 'warm' ? 'warm' : 'neutral';
  return { light: evening ? 'low' : 'day', temp, why: evening ? 'an evening place' : 'daylight' };
}
export const bandWords = (band) => !band ? '' : (band.light === 'low' ? 'low light' : 'daylight') + (band.temp ? ', ' + band.temp : '');
// the band as photos.mjs takes it: --band low,warm
export const bandArg = (band) => !band ? '' : band.light + (band.temp ? ',' + band.temp : '');
export function parseBand(v) {
  const w = String(v || '').toLowerCase().split(/[\s,]+/).filter(Boolean);
  const light = w.find((x) => x === 'day' || x === 'low' || x === 'daylight');
  const temp = w.find((x) => x === 'warm' || x === 'neutral');
  if (!light && !temp) return null;
  return { light: light === 'daylight' ? 'day' : light || '', temp: temp || null };
}
// why a measured picture falls outside the band ('' inside it): a cut-out on the page ground never does (it stands in the
// page's light); a frame with no measure is not judged. graded: the page's photographs as the gate reads them, after
// photos.mjs grade (clean-8b item 1): the temperature held to the grade's window (GRADE.slack wider), not only kept
// from the far side
export function outOfBand(m, band, graded = false) {
  if (!m || !band || typeof m.lstar !== 'number' || cutOut(m)) return '';
  const why = [], cls = lightClass(m);
  if (graded && band.temp && GRADE[band.temp] && typeof m.bstar === 'number') {
    const [lo, hi] = GRADE[band.temp].b.map((x, i) => x + (i ? GRADE.slack : -GRADE.slack));
    if (m.bstar < lo || m.bstar > hi) why.push(`${m.bstar > hi ? (band.temp === 'warm' ? 'too golden' : 'golden') : (band.temp === 'warm' ? 'cold' : 'blue')} (b* ${m.bstar}, the ${band.temp} grade holds ${lo} to ${hi})`);
  }
  if (band.light === 'low' && cls === 'day') why.push(onWhite(m) ? `a cut-out on studio white (${Math.round(m.white * 100)}% near-white) beside low-light photographs` : `daylight (L* ${m.lstar}) beside low-light photographs`);
  if (band.light === 'day' && cls === 'low') why.push(`low light (L* ${m.lstar}${m.dark >= LIGHT.dark ? ', ' + Math.round(m.dark * 100) + '% near-black' : ''}) beside daylight photographs`);
  if (!graded && typeof m.bstar === 'number' && band.temp === 'warm' && m.bstar < LIGHT.warmB) why.push(`cold (b* ${m.bstar}) on a warm page`);
  if (!graded && typeof m.bstar === 'number' && band.temp === 'neutral' && (m.bstar > LIGHT.neutralB[1] || m.bstar < LIGHT.neutralB[0])) why.push(`${m.bstar > 0 ? 'golden' : 'blue'} (b* ${m.bstar}) on a neutral page`);
  return why.join('; ');
}
// the photographs of a set off a warm grade by a cold part (COLD): [{ i, why }] for each, from their measures (lightOf's
// cold share; a measure without one is not judged)
export function coldOdd(lights, band) {
  if (!band || band.temp !== 'warm') return [];
  const v = lights.map((m) => (m && typeof m.cold === 'number' && !cutOut(m) ? m.cold : null)), have = v.filter((x) => x !== null).sort((a, b) => a - b);
  if (have.length < 2) return [];
  const med = have.length % 2 ? have[(have.length - 1) / 2] : (have[have.length / 2 - 1] + have[have.length / 2]) / 2;
  return v.map((c, i) => (c !== null && c >= COLD.share && med <= COLD.set ? { i, why: `a cold part, ${Math.round(c * 100)}% of it at b* under ${COLD.b} (a blue sky or cloth; the set's median ${Math.round(med * 100)}%), that no warm grade brings in` } : null)).filter(Boolean);
}
// the plan's photos line for the band (scene-deal.mjs photoLines prints it): it names the grade step (clean-8b item 1)
export function bandLine(band) {
  if (!band) return '';
  const low = band.light === 'low', cold = band.temp === 'neutral' ? ', no golden or blue frame' : '';
  return 'one light: ' + bandWords(band) + ': every photograph ' + (low ? 'dim (lamplight, dusk); no daylight frame, no cut-out on studio white' + cold : 'in daylight; no dim evening room' + cold)
    + ' (pick --band ' + bandArg(band) + '; fetch grades them into it).';
}
