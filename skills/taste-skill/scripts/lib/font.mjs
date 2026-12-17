// taste-skill lib/font.mjs - reads a TrueType font (glyf outlines) for `type.mjs wordmark`: the character map, the
// advance widths, pair kerning (GPOS 'kern', then the old kern table), the substitutions of a feature (single and
// alternate: ss01..ss20, salt, swsh, cv01..; ligatures: liga, dlig), and each glyph's outline as contours.
// No dependency. CFF (.otf) and WOFF2 are refused: Google Fonts serves TrueType to a plain client.

export function readFont(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const u8 = (o) => dv.getUint8(o), i8 = (o) => dv.getInt8(o), u16 = (o) => dv.getUint16(o), i16 = (o) => dv.getInt16(o), u32 = (o) => dv.getUint32(o);
  const f2 = (o) => i16(o) / 16384;
  const tag = (o) => String.fromCharCode(u8(o), u8(o + 1), u8(o + 2), u8(o + 3));
  const sig = u32(0);
  if (sig === 0x774f4632 || sig === 0x774f4646) throw new Error('font: WOFF/WOFF2 is not read here; give the .ttf');
  const T = {};
  for (let i = 0, n = u16(4); i < n; i++) { const r = 12 + 16 * i; T[tag(r)] = u32(r + 8); }
  if (T.glyf == null || T.loca == null) throw new Error('font: no TrueType outlines (glyf); a CFF .otf is not read here');
  const upm = u16(T.head + 18), longLoca = i16(T.head + 50) === 1;
  const numGlyphs = u16(T.maxp + 4), nH = u16(T.hhea + 34);
  const ascender = i16(T.hhea + 4), descender = i16(T.hhea + 6);
  let xHeight = 0, capHeight = 0;
  if (T['OS/2'] != null && u16(T['OS/2']) >= 2) { xHeight = i16(T['OS/2'] + 86); capHeight = i16(T['OS/2'] + 88); }
  const loca = (g) => (longLoca ? u32(T.loca + 4 * g) : 2 * u16(T.loca + 2 * g));
  const advance = (g) => u16(T.hmtx + 4 * Math.min(g, nH - 1));

  // character map: (3,10) format 12 first, else a format 4
  let cmap12 = null, cmap4 = null;
  for (let i = 0, n = u16(T.cmap + 2); i < n; i++) {
    const r = T.cmap + 4 + 8 * i, pid = u16(r), eid = u16(r + 2), off = T.cmap + u32(r + 4), fmt = u16(off);
    if (fmt === 12 && (pid === 3 || pid === 0)) cmap12 = off;
    if (fmt === 4 && ((pid === 3 && eid === 1) || pid === 0) && cmap4 == null) cmap4 = off;
  }
  const glyphOf = (cp) => {
    if (cmap12 != null) {
      for (let i = 0, n = u32(cmap12 + 12); i < n; i++) {
        const g = cmap12 + 16 + 12 * i, s = u32(g), e = u32(g + 4);
        if (cp >= s && cp <= e) return u32(g + 8) + cp - s;
      }
      return 0;
    }
    if (cmap4 == null || cp > 0xffff) return 0;
    const seg2 = u16(cmap4 + 6), ends = cmap4 + 14, starts = ends + seg2 + 2, deltas = starts + seg2, ros = deltas + seg2;
    for (let i = 0; i < seg2 / 2; i++) {
      const e = u16(ends + 2 * i); if (cp > e) continue;
      const s = u16(starts + 2 * i); if (cp < s) return 0;
      const d = u16(deltas + 2 * i), ro = u16(ros + 2 * i);
      if (!ro) return (cp + d) & 0xffff;
      const g = u16(ros + 2 * i + ro + 2 * (cp - s));
      return g ? (g + d) & 0xffff : 0;
    }
    return 0;
  };

  // outlines: contours of { x, y, on } in font units, y up
  const cache = new Map();
  const contours = (g, depth = 0) => {
    if (cache.has(g)) return cache.get(g);
    const out = [];
    const start = loca(g), end = loca(g + 1);
    if (end > start && depth < 8) {
      const o = T.glyf + start, nc = i16(o);
      if (nc >= 0) {
        const ends = []; for (let i = 0; i < nc; i++) ends.push(u16(o + 10 + 2 * i));
        const np = nc ? ends[nc - 1] + 1 : 0;
        let p = o + 10 + 2 * nc; p += 2 + u16(p);
        const flags = [];
        while (flags.length < np) { const f = u8(p++); flags.push(f); if (f & 8) { let r = u8(p++); while (r--) flags.push(f); } }
        const xs = [], ys = [];
        let v = 0;
        for (const f of flags) { if (f & 2) { const d = u8(p++); v += f & 16 ? d : -d; } else if (!(f & 16)) { v += i16(p); p += 2; } xs.push(v); }
        v = 0;
        for (const f of flags) { if (f & 4) { const d = u8(p++); v += f & 32 ? d : -d; } else if (!(f & 32)) { v += i16(p); p += 2; } ys.push(v); }
        let s = 0;
        for (const e of ends) { const c = []; for (let i = s; i <= e; i++) c.push({ x: xs[i], y: ys[i], on: !!(flags[i] & 1) }); out.push(c); s = e + 1; }
      } else {
        let p = o + 10, more = true;
        while (more) {
          const fl = u16(p), gi = u16(p + 2); p += 4;
          let dx, dy;
          if (fl & 1) { dx = i16(p); dy = i16(p + 2); p += 4; } else { dx = i8(p); dy = i8(p + 1); p += 2; }
          if (!(fl & 2)) { dx = 0; dy = 0; }
          let a = 1, b = 0, c = 0, d = 1;
          if (fl & 8) { a = d = f2(p); p += 2; } else if (fl & 0x40) { a = f2(p); d = f2(p + 2); p += 4; } else if (fl & 0x80) { a = f2(p); b = f2(p + 2); c = f2(p + 4); d = f2(p + 6); p += 8; }
          for (const ct of contours(gi, depth + 1)) out.push(ct.map((q) => ({ x: a * q.x + c * q.y + dx, y: b * q.x + d * q.y + dy, on: q.on })));
          more = !!(fl & 0x20);
        }
      }
    }
    cache.set(g, out);
    return out;
  };

  // layout tables: GPOS kerning and GSUB substitutions
  const coverage = (o, g) => {
    const fmt = u16(o);
    if (fmt === 1) { for (let i = 0, n = u16(o + 2); i < n; i++) if (u16(o + 4 + 2 * i) === g) return i; return -1; }
    for (let i = 0, n = u16(o + 2); i < n; i++) { const r = o + 4 + 6 * i; if (g >= u16(r) && g <= u16(r + 2)) return u16(r + 4) + g - u16(r); }
    return -1;
  };
  const classOf = (o, g) => {
    const fmt = u16(o);
    if (fmt === 1) { const s = u16(o + 2), n = u16(o + 4); return g >= s && g < s + n ? u16(o + 6 + 2 * (g - s)) : 0; }
    for (let i = 0, n = u16(o + 2); i < n; i++) { const r = o + 4 + 6 * i; if (g >= u16(r) && g <= u16(r + 2)) return u16(r + 4); }
    return 0;
  };
  // the subtables (offset, type) of every lookup a feature tag names
  const lookups = (base, feat) => {
    if (base == null) return [];
    const fl = base + u16(base + 6), ll = base + u16(base + 8), seen = new Set(), out = [];
    for (let i = 0, n = u16(fl); i < n; i++) {
      const r = fl + 2 + 6 * i; if (tag(r) !== feat) continue;
      const f = fl + u16(r + 4);
      for (let k = 0, m = u16(f + 2); k < m; k++) seen.add(u16(f + 4 + 2 * k));
    }
    for (const li of [...seen].sort((a, b) => a - b)) {
      const l = ll + u16(ll + 2 + 2 * li), type = u16(l);
      for (let k = 0, m = u16(l + 4); k < m; k++) {
        let st = l + u16(l + 6 + 2 * k), t = type;
        if ((base === T.GPOS && t === 9) || (base === T.GSUB && t === 7)) { t = u16(st + 2); st += u32(st + 4); }
        out.push({ st, t });
      }
    }
    return out;
  };
  const features = (base) => {
    if (base == null) return [];
    const fl = base + u16(base + 6), s = new Set();
    for (let i = 0, n = u16(fl); i < n; i++) s.add(tag(fl + 2 + 6 * i));
    return [...s].sort();
  };
  const pop = (v) => { let c = 0; while (v) { c += v & 1; v >>= 1; } return c; };
  const kernSubs = lookups(T.GPOS, 'kern').filter((x) => x.t === 2);
  const kernMemo = new Map();
  const kern = (l, r) => {
    const key = l * 65536 + r;
    if (kernMemo.has(key)) return kernMemo.get(key);
    let val = 0, found = false;
    for (const { st } of kernSubs) {
      const ci = coverage(st + u16(st + 2), l); if (ci < 0) continue;
      const fmt = u16(st), vf1 = u16(st + 4), vf2 = u16(st + 6), s1 = 2 * pop(vf1), s2 = 2 * pop(vf2), xa = vf1 & 4 ? 2 * pop(vf1 & 3) : -1;
      if (fmt === 1) {
        const ps = st + u16(st + 10 + 2 * ci), rec = 2 + s1 + s2;
        for (let i = 0, n = u16(ps); i < n; i++) { const o = ps + 2 + rec * i; if (u16(o) === r) { val = xa < 0 ? 0 : i16(o + 2 + xa); found = true; break; } }
      } else if (fmt === 2) {
        const c1 = classOf(st + u16(st + 8), l), c2 = classOf(st + u16(st + 10), r), n2 = u16(st + 14);
        const o = st + 16 + (c1 * n2 + c2) * (s1 + s2);
        val = xa < 0 ? 0 : i16(o + xa); found = true;
      }
      if (found) break;
    }
    if (!found && T.kern != null && u16(T.kern) === 0) {
      let o = T.kern + 4;
      for (let t = 0, nt = u16(T.kern + 2); t < nt && !found; t++) {
        const len = u16(o + 2), cov = u16(o + 4);
        if ((cov >> 8) === 0) for (let i = 0, n = u16(o + 6); i < n; i++) { const p = o + 14 + 6 * i; if (u16(p) === l && u16(p + 2) === r) { val = i16(p + 4); found = true; break; } }
        o += len;
      }
    }
    kernMemo.set(key, val);
    return val;
  };
  // single and alternate substitution of one glyph by a feature (nth alternate for type 3); null if none
  const substitute = (g, feat, nth = 0) => {
    for (const { st, t } of lookups(T.GSUB, feat)) {
      const fmt = u16(st), ci = coverage(st + u16(st + 2), g); if (ci < 0) continue;
      if (t === 1) return fmt === 1 ? (g + i16(st + 4)) & 0xffff : u16(st + 6 + 2 * ci);
      if (t === 3) { const as = st + u16(st + 6 + 2 * ci), n = u16(as); return u16(as + 2 + 2 * Math.min(nth, n - 1)); }
    }
    return null;
  };
  // ligatures of a feature over a run of glyphs: [{ g, from, to }] (to exclusive)
  const ligate = (gs, feat) => {
    const subs = lookups(T.GSUB, feat).filter((x) => x.t === 4);
    const out = [];
    for (let i = 0; i < gs.length;) {
      let hit = null;
      for (const { st } of subs) {
        const ci = coverage(st + u16(st + 2), gs[i]); if (ci < 0) continue;
        const set = st + u16(st + 6 + 2 * ci);
        for (let k = 0, n = u16(set); k < n && !hit; k++) {
          const lg = set + u16(set + 2 + 2 * k), comp = u16(lg + 2);
          let ok = i + comp <= gs.length;
          for (let c = 1; ok && c < comp; c++) ok = u16(lg + 2 + 2 * c) === gs[i + c];
          if (ok) hit = { g: u16(lg), from: i, to: i + comp };
        }
        if (hit) break;
      }
      if (hit) { out.push(hit); i = hit.to; } else { out.push({ g: gs[i], from: i, to: i + 1 }); i++; }
    }
    return out;
  };
  const bbox = (cs) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const c of cs) for (const q of c) { if (q.x < x0) x0 = q.x; if (q.x > x1) x1 = q.x; if (q.y < y0) y0 = q.y; if (q.y > y1) y1 = q.y; }
    return x0 === Infinity ? null : { x0, y0, x1, y1 };
  };
  return { upm, ascender, descender, xHeight, capHeight, numGlyphs, glyphOf, advance, contours, kern, substitute, ligate, bbox,
    features: () => ({ gsub: features(T.GSUB), gpos: features(T.GPOS) }) };
}

// contours as closed polylines (each quadratic split in `steps`), for measuring ink
export function flatten(cs, steps = 8) {
  const out = [];
  for (const c of cs) {
    if (c.length < 2) continue;
    let s = c.findIndex((q) => q.on), pts;
    if (s < 0) { const m = { x: (c[0].x + c[1].x) / 2, y: (c[0].y + c[1].y) / 2, on: true }; pts = [m, ...c.slice(1), c[0]]; }
    else pts = [...c.slice(s), ...c.slice(0, s)];
    const poly = [{ x: pts[0].x, y: pts[0].y }];
    let from = pts[0], ctrl = null;
    const quad = (p0, p1, p2) => { for (let i = 1; i <= steps; i++) { const t = i / steps, u = 1 - t; poly.push({ x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y }); } };
    for (let i = 1; i <= pts.length; i++) {
      const q = i === pts.length ? pts[0] : pts[i];
      if (q.on) { if (ctrl) quad(from, ctrl, q); else poly.push({ x: q.x, y: q.y }); from = q; ctrl = null; }
      else if (ctrl) { const m = { x: (ctrl.x + q.x) / 2, y: (ctrl.y + q.y) / 2 }; quad(from, ctrl, m); from = m; ctrl = q; }
      else ctrl = q;
    }
    out.push(poly);
  }
  return out;
}
// the ink along one line: [[from, to], ...] sorted, nonzero winding (overlapping contours of variable fonts count once).
// axis 'y': the horizontal line at y = v (x intervals); axis 'x': the vertical line at x = v (y intervals)
export function inkRuns(polys, v, axis = 'y') {
  const hits = [];
  for (const p of polys) {
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      const [a1, a2, b1, b2] = axis === 'y' ? [a.y, a.x, b.y, b.x] : [a.x, a.y, b.x, b.y];
      if (a1 === b1 || (v < Math.min(a1, b1)) || (v >= Math.max(a1, b1))) continue;
      hits.push({ at: a2 + (v - a1) / (b1 - a1) * (b2 - a2), w: b1 > a1 ? 1 : -1 });
    }
  }
  hits.sort((p, q) => p.at - q.at);
  const runs = [];
  let wind = 0, start = 0;
  for (const h of hits) {
    const was = wind; wind += h.w;
    if (!was && wind) start = h.at;
    else if (was && !wind && h.at > start) {
      const last = runs[runs.length - 1];
      if (last && start - last[1] < 1e-6) last[1] = h.at; else runs.push([start, h.at]);
    }
  }
  return runs;
}

// contours (font units, y up) placed at (ox, base) with y flipped, as SVG path data; quadratic splines with implied points
export function toPath(cs, ox = 0, base = 0, k = 1) {
  const X = (x) => +(ox + x * k).toFixed(1), Y = (y) => +(base - y * k).toFixed(1);
  let d = '';
  for (const c of cs) {
    if (c.length < 2) continue;
    let s = c.findIndex((q) => q.on), pts;
    if (s < 0) { const m = { x: (c[0].x + c[1].x) / 2, y: (c[0].y + c[1].y) / 2, on: true }; pts = [m, ...c.slice(1), c[0]]; }
    else pts = [...c.slice(s), ...c.slice(0, s)];
    const first = pts[0];
    d += `M${X(first.x)} ${Y(first.y)}`;
    let ctrl = null;
    for (let i = 1; i <= pts.length; i++) {
      const q = i === pts.length ? first : pts[i];
      if (q.on) { d += ctrl ? `Q${X(ctrl.x)} ${Y(ctrl.y)} ${X(q.x)} ${Y(q.y)}` : `L${X(q.x)} ${Y(q.y)}`; ctrl = null; }
      else if (ctrl) { const m = { x: (ctrl.x + q.x) / 2, y: (ctrl.y + q.y) / 2 }; d += `Q${X(ctrl.x)} ${Y(ctrl.y)} ${X(m.x)} ${Y(m.y)}`; ctrl = q; }
      else ctrl = q;
    }
    d += 'Z';
  }
  return d;
}
