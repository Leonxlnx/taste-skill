// Contour - build.mjs: draws the app's map in code and writes index.html from index.src.html.
//   node build.mjs
// One height field (three summits and a seeded noise) gives the contour lines, the summit heights, and the
// elevation profile of the route, so the profile in the panel is the profile of the line on the map.
import fs from 'node:fs';
const W = 1600, H = 1000;

/* ---------------- noise and the height field ---------------- */
function rng(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const R = rng(42), GR = 64, grid = Array.from({ length: GR * GR }, () => R());
const sm = (t) => t * t * (3 - 2 * t);
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi); const g = (i, j) => grid[((j % GR + GR) % GR) * GR + ((i % GR + GR) % GR)]; const a = g(xi, yi), b = g(xi + 1, yi), c = g(xi, yi + 1), d = g(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; }
const fbm = (x, y) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { s += a * vnoise(x * f, y * f); a *= 0.5; f *= 2.03; } return s / 0.9375; };
const gauss = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
const height = (x, y) => 250 + 1420 * gauss(x, y, 1080, 360, 430, 330) + 700 * gauss(x, y, 400, 120, 320, 250) + 520 * gauss(x, y, 1500, 900, 280, 240) + 260 * (fbm(x / 240, y / 240) - 0.35) + 70 * (fbm(x / 70 + 9, y / 70) - 0.5);

/* ---------------- contours: marching squares, segments chained to polylines ---------------- */
const CELL = 14, nx = Math.ceil(W / CELL) + 1, ny = Math.ceil(H / CELL) + 1;
const field = new Float32Array(nx * ny);
for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) field[j * nx + i] = height(i * CELL, j * CELL);
function contour(level) {
  const segs = [];
  const P = (i, j, i2, j2) => { const a = field[j * nx + i], b = field[j2 * nx + i2], t = (level - a) / (b - a); return [((i + (i2 - i) * t) * CELL), ((j + (j2 - j) * t) * CELL)]; };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = field[j * nx + i] > level, b = field[j * nx + i + 1] > level, c = field[(j + 1) * nx + i + 1] > level, d = field[(j + 1) * nx + i] > level;
    const k = (a ? 8 : 0) | (b ? 4 : 0) | (c ? 2 : 0) | (d ? 1 : 0);
    if (k === 0 || k === 15) continue;
    const T = () => P(i, j, i + 1, j), Rr = () => P(i + 1, j, i + 1, j + 1), B = () => P(i, j + 1, i + 1, j + 1), L = () => P(i, j, i, j + 1);
    const add = (p, q) => segs.push([p, q]);
    switch (k) { case 1: case 14: add(L(), B()); break; case 2: case 13: add(B(), Rr()); break; case 3: case 12: add(L(), Rr()); break; case 4: case 11: add(T(), Rr()); break; case 6: case 9: add(T(), B()); break; case 7: case 8: add(L(), T()); break; case 5: add(L(), T()); add(B(), Rr()); break; case 10: add(L(), B()); add(T(), Rr()); break; }
  }
  const key = (p) => p[0].toFixed(1) + ',' + p[1].toFixed(1), ends = new Map();
  segs.forEach((s, n) => { for (const p of s) { const k = key(p); if (!ends.has(k)) ends.set(k, []); ends.get(k).push(n); } });
  const used = new Uint8Array(segs.length), lines = [];
  const walk = (n, from) => { const line = [from]; let cur = n, at = from; for (;;) { used[cur] = 1; const s = segs[cur], nxt = key(s[0]) === key(at) ? s[1] : s[0]; line.push(nxt); const o = (ends.get(key(nxt)) || []).find((m) => !used[m]); if (o == null) break; cur = o; at = nxt; } return line; };
  // open lines first (an end met by one segment), then loops
  segs.forEach((s, n) => { if (used[n]) return; for (const p of s) if (ends.get(key(p)).length === 1) { lines.push(walk(n, p)); return; } });
  segs.forEach((s, n) => { if (!used[n]) lines.push(walk(n, s[0])); });
  return lines.filter((l) => l.length > 5).map((l) => 'M' + l.filter((_, i) => i % 2 === 0 || i === l.length - 1).map((p) => Math.round(p[0]) + ' ' + Math.round(p[1])).join('L')).join('');
}
let contours = '';
for (let lv = 350; lv <= 1750; lv += 50) contours += `<path class="${lv % 250 === 0 ? 'ci' : lv % 100 === 0 ? 'c' : 'cm'}" d="${contour(lv)}"/>`;

/* ---------------- splines ---------------- */
function spline(pts, closed, per = 14) {
  const out = [], n = pts.length, g = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    for (let s = 0; s < per; s++) { const t = s / per, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3))); } }
  out.push(closed ? out[0] : pts[n - 1]);
  return out;
}
const dOf = (pts) => 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');

/* ---------------- the route: out of the town, up the hairpins, over the pass, home by the valley ---------------- */
const ROUTE = [[300, 770], [430, 706], [560, 648], [676, 604], [770, 548], [716, 506], [806, 474], [764, 432], [858, 402], [940, 372], [990, 300], [1084, 236], [1200, 252], [1318, 330], [1398, 450], [1418, 580], [1340, 690], [1180, 768], [980, 820], [760, 850], [540, 842], [384, 812]];
const route = spline(ROUTE, true, 16);
let len = 0; const cum = [0];
for (let i = 1; i < route.length; i++) { len += Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]); cum.push(len); }
const KM = 84.2, kmPer = KM / len;
const at = (f) => { const d = f * len; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const t = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return [route[i - 1][0] + (route[i][0] - route[i - 1][0]) * t, route[i - 1][1] + (route[i][1] - route[i - 1][1]) * t]; };
// elevation along it, smoothed
const N = 260; let ele = Array.from({ length: N + 1 }, (_, i) => { const p = at(i / N); return height(p[0], p[1]); });
for (let pass = 0; pass < 3; pass++) ele = ele.map((v, i) => (ele[Math.max(0, i - 1)] + v * 2 + ele[Math.min(N, i + 1)]) / 4);
ele[N] = ele[0];
let climb = 0; for (let i = 1; i <= N; i++) climb += Math.max(0, ele[i] - ele[i - 1]);
const eMin = Math.min(...ele), eMax = Math.max(...ele), iTop = ele.indexOf(eMax);
// climbs: stretches at 3% and more over 3 km and more
const climbs = []; { let s = -1; const step = KM / N; for (let i = 1; i <= N + 1; i++) { const gr = i <= N ? (ele[i] - ele[i - 1]) / (step * 10) : 0; if (gr >= 3 && s < 0) s = i - 1; if ((gr < 1.5 || i > N) && s >= 0) { const km = (i - 1 - s) * step; if (km >= 3) climbs.push({ a: s / N, b: (i - 1) / N, km, gain: ele[i - 1] - ele[s], pc: (ele[i - 1] - ele[s]) / (km * 10) }); s = -1; } } }
const fmt = (n) => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');
function profile(PW, PH) {
  const x = (f) => f * PW, y = (e) => PH - ((e - eMin + 60) / (eMax - eMin + 160)) * PH;
  const pts = ele.map((e, i) => [x(i / N), y(e)]);
  const line = 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  const bands = climbs.map((c) => { const seg = pts.filter((_, i) => i / N >= c.a && i / N <= c.b); return `<path class="pf-climb" d="M${seg[0][0].toFixed(1)} ${PH}L${seg.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')}L${seg[seg.length - 1][0].toFixed(1)} ${PH}Z"/>`; }).join('');
  let lastX = -1e9; const labels = climbs.map((c) => { const cx = x((c.a + c.b) / 2); if (cx - lastX < 150) return ''; lastX = cx; return `<text class="pf-lab" x="${cx.toFixed(0)}" y="${PH + 30}" text-anchor="middle">${c.km.toFixed(1)} km at ${c.pc.toFixed(1)}%</text>`; }).join('');
  const top = `<circle class="pf-dot" cx="${x(iTop / N).toFixed(1)}" cy="${y(eMax).toFixed(1)}" r="5"/><text class="pf-top" x="${(x(iTop / N) + 12).toFixed(0)}" y="${(y(eMax) - 8).toFixed(0)}">${fmt(eMax)} m</text>`;
  return `<path class="pf-area" d="${line}L${PW} ${PH}L0 ${PH}Z"/>${bands}<path class="pf-line" d="${line}"/>${top}${labels}`;
}
// tailwind stretches for a wind from the north-west (it blows to the south-east)
let tail = ''; { let open = false; for (let i = 1; i < route.length; i++) { const dx = route[i][0] - route[i - 1][0], dy = route[i][1] - route[i - 1][1], l = Math.hypot(dx, dy) || 1, dot = (dx + dy) / l / Math.SQRT2; if (dot > 0.45) { tail += (open ? 'L' : 'M' + route[i - 1][0].toFixed(1) + ' ' + route[i - 1][1].toFixed(1) + 'L') + route[i][0].toFixed(1) + ' ' + route[i][1].toFixed(1); open = true; } else open = false; } }
const WAY = [0, 0.13, 0.25, 0.37, 0.52, 0.66, 0.8, 0.91];
const way = WAY.map((f, i) => { const p = at(f); return `<circle class="wp${i === 0 ? ' wp--start' : ''}" style="--i:${i}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === 0 ? 11 : 8}"/>`; }).join('');

/* ---------------- roads, river, town, summits ---------------- */
const ROADS = [[[-30, 806], [300, 770], [384, 812], [540, 842], [760, 850], [980, 820], [1180, 768], [1340, 690], [1480, 652], [1640, 640]], [[560, 648], [524, 486], [436, 336], [306, 204], [262, -30]], [[1200, 252], [1332, 142], [1500, 92], [1640, 60]], [[1398, 450], [1540, 432], [1640, 398]], [[760, 850], [820, 930], [800, 1030]]];
const roads = ROADS.map((r) => dOf(spline(r, false, 10))).join('') + dOf(route);
const river = dOf(spline([[-30, 902], [260, 884], [520, 916], [800, 902], [1050, 884], [1250, 934], [1640, 962]], false, 10));
const R2 = rng(7); let town = '';
for (const [cx, cy, n, sp] of [[290, 752, 46, 70], [1350, 676, 16, 40], [985, 806, 10, 30]]) for (let i = 0; i < n; i++) { const a = R2() * 6.283, d = Math.sqrt(R2()) * sp, w = 7 + R2() * 12, h = 6 + R2() * 9; town += `<rect x="${(cx + Math.cos(a) * d * 1.3).toFixed(0)}" y="${(cy + Math.sin(a) * d * 0.7).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" transform="rotate(${(R2() * 30 - 15).toFixed(0)} ${cx} ${cy})"/>`; }
const peaks = [[1080, 356], [404, 118], [1500, 896]].map(([x, y]) => `<path class="pk" d="M${x - 8} ${y + 6}L${x} ${y - 8}L${x + 8} ${y + 6}Z"/><text class="pk-t" x="${x + 14}" y="${y + 5}">${fmt(height(x, y))}</text>`).join('');
// wind arrows on a staggered grid
let arrows = ''; for (let j = 0; j < 7; j++) for (let i = 0; i < 11; i++) arrows += `<use href="#arrow" x="${90 + i * 146 + (j % 2) * 73}" y="${130 + j * 122}"/>`;

const start = at(0), top = at(iTop / N);
const vars = {
  CONTOURS: contours, ROADS: roads, RIVER: river, TOWN: town, PEAKS: peaks, ROUTE: dOf(route), TAIL: tail, WAY: way, ARROWS: arrows,
  PROFILE_WIDE: profile(1160, 112), PROFILE_NARROW: profile(540, 112),
  KM: KM.toFixed(1), CLIMB: fmt(climb), TOPM: fmt(eMax), TOPX: top[0].toFixed(0), TOPY: top[1].toFixed(0), STARTX: start[0].toFixed(0), STARTY: start[1].toFixed(0),
};
let html = fs.readFileSync(new URL('./index.src.html', import.meta.url), 'utf8');
html = html.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => { if (!(k in vars)) throw new Error('no ' + k); return vars[k]; });
fs.writeFileSync(new URL('./index.html', import.meta.url), html);
console.log(`index.html ${Math.round(html.length / 1024)} KB; route ${KM} km, climbing ${fmt(climb)} m, top ${fmt(eMax)} m, ${climbs.length} climbs: ${climbs.map((c) => c.km.toFixed(1) + 'km ' + c.pc.toFixed(1) + '%').join(', ')}; contours ${Math.round(contours.length / 1024)} KB`);
