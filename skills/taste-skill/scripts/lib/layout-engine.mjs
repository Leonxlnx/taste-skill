// Called both in the offline measurement tab and in an exported local study.
// Work in CSS pixels throughout. The marked areas always outrank the type.
export async function makeStudy({ src, face, input, serialize, ready }) {
  const img = new Image();
  img.src = src;
  await img.decode();
  if (face && !Array.from(document.fonts).some(f => f.family === 'Study')) {
    const narrow = ['instrument-sans', 'familjen-grotesk'].includes(input.font);
    const font = new FontFace('Study', 'url(' + face + ')', { weight: narrow ? '400 700' : '300 900' });
    document.fonts.add(await font.load());
  }
  const iw = img.naturalWidth, ih = img.naturalHeight;
  const { title, line, menu, action, weight, keep, at, scale: typeScale = 1 } = input;
  const locked = keep.map(area => area.map(n => n / 100));
  const min = Math.min, max = Math.max, round = Math.round;
  const bound = (x, a, b) => min(max(a, x), b);
  const two = n => round(n * 100) / 100;
  const canvas = (w, h) => {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    return el.getContext('2d', { willReadFrequently: true });
  };
  const measure = canvas(1, 1);
  function set(ctx, size, bold, space) {
    ctx.font = bold + ' ' + size + 'px ' + (face ? 'Study, ' : '') + 'system-ui, sans-serif';
    ctx.letterSpacing = space * size + 'px';
    ctx.textBaseline = 'alphabetic';
  }
  // Prefer one clean line or a balanced break. Never split a name inside a word.
  const breaks = str => {
    const result = [[str]];
    for (let i = 1; i < str.length; i++) if (str[i] === ' ') result.push([str.slice(0, i), str.slice(i + 1)]);
    return result;
  };
  function typeset(text, width, cap, bold, space, double, split) {
    if (!text) return [];
    set(measure, 100, bold, space);
    let best;
    for (const lines of (double ? breaks(text) : [[text]])) {
      const lengths = lines.map(s => measure.measureText(s).width);
      const widest = max(...lengths);
      const size = min(cap, Math.floor(98 * width / max(1, widest)));
      // A balanced, readable wrap wins over an undersized single line.
      const score = size < (space ? 29 : 15) ? 0 : size * (lines.length < 2 ? 1 : (split ? 1.16 : .69) * (.8 + .2 * min(...lengths) / widest));
      if (!best || score > best.score) best = { score, size, lines };
    }
    const size = max(1, best.size);
    set(measure, size, bold, space);
    return best.lines.map(text => {
      const m = measure.measureText(text);
      const width = Math.ceil(max(m.width, m.actualBoundingBoxRight) + max(0, m.actualBoundingBoxLeft));
      const up = Math.ceil(m.actualBoundingBoxAscent);
      const down = Math.ceil(max(0, m.actualBoundingBoxDescent));
      return { text, weight: bold, size, space, width, up, down, offset: Math.ceil(max(0, m.actualBoundingBoxLeft)) };
    });
  }
  const fit = (rows, least, limit) => rows.every(r => r.size >= least && r.width <= limit + 1);
  const overlap = (a, b, d) => a[0] - d < b[2] && b[0] - d < a[2] && a[1] - d < b[3] && b[1] - d < a[3];
  function group(parts, gap, anchor, edge) {
    const rows = [];
    let last = 0, wide = 0;
    for (const [role, lines] of parts) {
      for (let i = 0; i < lines.length; i++) {
        const r = lines[i];
        if (rows.length) last += i === 0 ? gap : round(r.size * (role === 'title' ? .13 : .4));
        rows.push({ role, ...r, baseline: last + r.up });
        last += r.up + r.down;
        wide = max(wide, r.width);
      }
    }
    return { rows, width: wide, height: last, anchor, edge };
  }
  function put(block, x, y, align = block.anchor[0]) {
    const { rows, width, height, edge } = block;
    x = round(x); y = round(y);
    return {
      edge, box: [x, y, x + width, y + height],
      rows: rows.map(({ width: w, offset, baseline, up, down, ...row }) => ({
        ...row, x: x + round((width - w) * align) + offset, y: y + baseline, width: w, up, down
      }))
    };
  }
  // [title, navigation, action]. Attach a missing third point to the title.
  // An entry also determines line break, scale and orientation of the menu.
  const layout = {
    'low-left':    [[0, 1], [1, 0], [1, 1], .34, .093, true, true],
    'low-right':   [[1, 1], [0, 0], null, .43, .111, false, false],
    'mid-left':    [[0, .51], [0, 0], [0, 1], .33, .072, false, true],
    'mid-right':   [[1, .53], [1, 1], null, .29, .096, true, false],
    'high-right':  [[1, 0], [0, 0], [1, 1], .45, .135, false, false],
    'low-center':  [[.5, 1], [.5, 0], null, .61, .095, false, false],
    'high-center': [[.5, 0], [0, 1], [1, 1], .65, .143, false, false],
    'high-left':   [[0, 0], [1, 0], [0, 1], .4, .103, false, false]
  };
  const edgeOf = ([x, y]) => y === 0 ? 'top' : y === 1 ? 'bottom' : x ? 'right' : 'left';
  function arrange(w, h, id, f, mat = false, shift = 0) {
    const [anchor, nav, end, amount, scale, split, rail] = layout[id];
    const small = w < 600, upright = w < h;
    const side = mat && w > h && id.startsWith('mid');
    const gutter = round(min(w, h) * (small ? .057 : .051));
    const gap = round(min(w, h) * .018 + 8);
    const available = w - gutter * 2;
    const sw = small ? 16 : w > 1100 ? 20 : 17;
    const size = small ? 16 : w > 1100 ? 18 : 16;
    const attach = !end || mat || (upright && (nav[1] === end[1] || f < .65));
    const vertical = rail && !small && !mat;
    const words = menu.length ? (vertical ? menu : [menu.join('\u2003')]) : [];
    const width = side ? round(w * .36) : mat ? available : round(min(available, small ? w * .91 * f : w * amount * (upright ? 1.4 : 1) * f));
    const cap = max(small ? 32 : 46, round(min(h * .215, w * (small ? scale * 1.7 : scale) * typeScale) * f));
    const names = typeset(title, width, cap, weight, -.029, true, split && !mat && !small);
    const detail = typeset(line, width, sw, 500, 0, true, false);
    const cta = typeset(action, attach ? width : available * .48, size, 680, 0, false);
    let links = words.flatMap(s => typeset(s, side ? width : available, size, 520, 0, false));
    if (links.some(r => r.size < 15)) links = menu.flatMap(s => typeset(s, side ? width : available, size, 520, 0, false));
    if (!fit(names, small ? 29 : 37, width) || !fit(detail, 15, width) ||
        !fit(cta, 15, available) || !fit(links, 15, available)) return;
    const parts = [['title', names], ['line', detail]];
    if (attach) parts.push(['action', cta]);
    const name = group(parts, gap, anchor, edgeOf(anchor));
    const controls = group([['menu', links]], gap, nav, edgeOf(nav));
    const button = group([['action', cta]], gap, end, end && edgeOf(end));
    if (side) {
      const area = 2 * gutter + width, margin = anchor[0] ? w - area : 0;
      const at = b => margin + gutter + (width - b.width) * anchor[0];
      if (name.height + 2 * (controls.height + gap + gutter) > h || controls.width > width) return;
      const groups = [put(name, at(name), (h - name.height) * .5)];
      if (links.length) groups.push(put(controls, at(controls), nav[1] ? h - gutter - controls.height : gutter, anchor[0]));
      return { groups, zone: [margin ? 0 : area, 0, w - area, h] };
    }
    if (mat) {
      const top = anchor[1] === 0;
      const paired = links.length && controls.width + gap + name.width < available && anchor[0] !== .5;
      const band = (paired ? max(name.height, controls.height) : name.height + (links.length ? controls.height + gap * 1.25 : 0)) + 2 * gutter;
      if (band > h * .62) return;
      const iy = top ? round(band) : 0, bh = h - round(band);
      const x = rows => gutter + (available - rows.width) * anchor[0];
      const groups = [put(name, x(name), top ? band - gutter - name.height : bh + gutter)];
      if (links.length) groups.push(put(controls, paired ? w - x(controls) - controls.width : x(controls),
        top ? gutter : h - gutter - controls.height, anchor[0]));
      return { groups, zone: [0, iy, w, bh] };
    }
    const groups = [];
    for (const block of [name, controls, ...(attach ? [] : [button])]) {
      if (!block.rows.length) continue;
      const [x, y] = block.anchor;
      const dx = (x === 0 || x === 1) && y !== 0 && y !== 1 && w > h && f > .89 ? round(w * .046) : 0;
      const g = put(block, gutter + dx + x * (available - dx * 2 - block.width),
        gutter + (y + (block === name ? shift : 0)) * (h - gutter * 2 - block.height));
      if (g.box[1] < gutter - 1 || g.box[3] > h - gutter + 1 || g.box[0] < gutter - 1 || g.box[2] > w - gutter + 1 ||
          groups.some(v => overlap(v.box, g.box, gap * 1.6))) return;
      groups.push(g);
    }
    return { groups, zone: [0, 0, w, h] };
  }
  // Determine the legal range of object-position in each axis, then sample
  // both ends and the centered crops. If necessary, reduce the picture area.
  const extent = [min(...locked.map(r => r[0])), min(...locked.map(r => r[1])),
    max(...locked.map(r => r[2])), max(...locked.map(r => r[3]))];
  function crops([ox, oy, width, height]) {
    const [l, t, r, b] = extent;
    const w = min(width, height * iw / ((b - t) * ih));
    const h = min(height, width * ih / ((r - l) * iw));
    const x = ox + (width - w) / 2, y = oy + (height - h) / 2;
    const z = max(w / iw, h / ih);
    const interval = (full, size, a, b) => {
      const room = full - size;
      if (room < .001) return [.5];
      const low = bound((full * b - size) / room, 0, 1);
      const high = bound(full * a / room, 0, 1);
      const inset = min(.02 * size / room, (high - low) / 2);
      return [...new Set([bound(.5, low + inset, high - inset), low + inset, (low + high) / 2, high - inset])];
    };
    const result = [];
    for (const zoom of [1, 1.16]) {
      const fw = iw * z * zoom, fh = ih * z * zoom;
      if ((r - l) * fw > w + .01 || (b - t) * fh > h + .01) continue;
      for (const px of interval(fw, w, l, r)) for (const py of interval(fh, h, t, b)) {
        const left = x + (w - fw) * px, top = y + (h - fh) * py;
        const boxes = locked.map(([a, b, c, d]) => [left + a * fw, top + b * fh, left + c * fw, top + d * fh]);
        result.push({ frame: [x, y, w, h], image: [left, top, fw, fh], boxes, zoom,
          position: two(100 * px) + '% ' + two(100 * py) + '%', px, py });
      }
    }
    return result;
  }
  const gamma = Array.from({ length: 256 }, (_, i) =>
    i < 11 ? i / 3294.6 : ((i / 255 + .055) / 1.055) ** 2.4);
  const luminance = (data, i) => .2126 * gamma[data[i]] + .7152 * gamma[data[i + 1]] + .0722 * gamma[data[i + 2]];
  const inverse = y => y < .0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - .055;
  const source = canvas(min(iw, 1280), min(ih, 1280));
  source.drawImage(img, 0, 0, source.canvas.width, source.canvas.height);
  const rw = source.canvas.width, rh = source.canvas.height;
  const pixels = source.getImageData(0, 0, rw, rh).data;
  function colorAt(x, y) {
    return 4 * (bound(Math.floor(y * rh), 0, rh - 1) * rw + bound(Math.floor(x * rw), 0, rw - 1));
  }
  const palette = [];
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
    const i = colorAt((x + .5) / 24, (y + .5) / 24);
    if (pixels[i + 3] < 255) continue;
    palette.push({ y: luminance(pixels, i), hex: '#' + [...pixels.slice(i, i + 3)].map(n => n.toString(16).padStart(2, '0')).join('') });
  }
  palette.sort((a, b) => a.y - b.y);
  const paper = light => {
    const sample = palette[Math.floor(palette.length * (light ? .91 : .09))];
    if (sample?.y >= .28 || sample?.y <= .12) return { fill: sample.hex, ink: sample.y >= .28 ? '#000' : '#fff' };
    return light ? { fill: '#f5f6f7', ink: '#000' } : { fill: '#1b1c1e', ink: '#fff' };
  };
  // Sample the contours of the actual words. Large and small type have
  // different contrast targets. Confirm the final composite at native size.
  function letter(ctx, row, x = 0, y = 0) {
    set(ctx, row.size, row.weight, row.space);
    ctx.fillText(row.text, row.x - x, row.y - y);
  }
  function mask(group, step) {
    const [l, t, r, b] = group.box;
    const area = canvas(r - l + 6, b - t + 6);
    for (const row of group.rows) {
      area.fillStyle = row.size >= 24 ? '#fff' : '#000';
      letter(area, row, l - 3, t - 3);
    }
    const w = area.canvas.width, h = area.canvas.height;
    const data = area.getImageData(0, 0, w, h).data;
    const points = [];
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
      const i = 4 * (x + y * w);
      if (data[i + 3] >= 52) points.push(x + l - 3, y + t - 3, data[i] > 128 ? 3 : 4.5);
    }
    return points;
  }
  function treatment(points, crop) {
    const [x, y, width, height] = crop.image;
    let black = 0, white = 0, bavg = 0, wavg = 0;
    for (let i = 0; i < points.length; i += 3) {
      const index = colorAt((points[i] - x) / width, (points[i + 1] - y) / height);
      if (pixels[index + 3] !== 255) return null;
      const gray = inverse(luminance(pixels, index));
      const small = points[i + 2] > 3;
      const b = max(0, ((small ? .47 : .37) - gray) / max(.001, 1 - gray));
      const w = max(0, 1 - (small ? .45 : .57) / max(.001, gray));
      if (b > black) black = b;
      if (w > white) white = w;
      bavg += b; wavg += w;
    }
    return { black, white, bavg: 3 * bavg / points.length, wavg: 3 * wavg / points.length };
  }
  function measures(w, h, blocks, crop) {
    const edges = new Map();
    for (const { g, points } of blocks) {
      const s = treatment(points, crop);
      if (!s || !points.length) return;
      const [x, y, r, b] = g.box;
      const depth = { top: b / h, bottom: 1 - y / h, left: r / w, right: 1 - x / w }[g.edge];
      const arr = edges.get(g.edge) || [];
      arr.push({ g, s, depth });
      edges.set(g.edge, arr);
    }
    const fades = [], groups = [];
    let cost = 0;
    for (const [edge, list] of edges) {
      const penalty = color => {
        const a = max(...list.map(({ s }) => s[color]));
        const mean = max(...list.map(({ s }) => s[color[0] + 'avg']));
        return { a, score: a * .72 + mean };
      };
      const black = penalty('black'), white = penalty('white');
      const dark = black.score + (black.a > .23 ? .28 : 0) <= white.score;
      const { a, score } = dark ? black : white;
      const depth = two(max(...list.map(t => t.depth)) + .025);
      if (depth >= .93 || score > .67 || (dark && a > .29)) return;
      if (a > 0) {
        const side = edge === 'left' || edge === 'right';
        const lo = min(...list.map(({ g }) => side ? g.box[1] / h : g.box[0] / w));
        const hi = max(...list.map(({ g }) => side ? g.box[3] / h : g.box[2] / w));
        // Taper across the group as well as away from its edge. In particular,
        // a mid-height title need not tint the sky and the whole foreground.
        const first = lo < .19 ? 0 : two(lo - .025);
        const last = hi > .81 ? 1 : two(hi + .025);
        const cross = [max(0, two(first - .24)), first, last, min(1, two(last + .24))];
        fades.push({ edge, alpha: two(a + .015), light: dark, end: depth, clear: min(1, two(depth + .28)), cross });
      }
      cost += score * (.46 + depth);
      for (const { g } of list) groups.push({ ...g, ink: dark ? '#000' : '#fff' });
    }
    return { groups, fades, cost };
  }
  const shade = canvas(1, 1);
  function paint(ctx, study, labels = true, guides = false) {
    const { width, height, surface, crop, groups, fades } = study;
    ctx.fillStyle = surface;
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(...crop.frame);
    ctx.clip();
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, ...crop.image);
    ctx.restore();
    for (const { edge, alpha, light, end, clear, cross } of fades) {
      const axes = { left: [0, 0, width, 0], right: [width, 0, 0, 0], top: [0, 0, 0, height], bottom: [0, height, 0, 0] };
      const [a, b, c, d] = cross;
      const local = b > 0 || c < 1;
      if (local) {
        if (shade.canvas.width !== width || shade.canvas.height !== height) {
          shade.canvas.width = width;
          shade.canvas.height = height;
        } else shade.clearRect(0, 0, width, height);
      }
      const target = local ? shade : ctx;
      const gradient = target.createLinearGradient(...axes[edge]);
      const color = light ? '255,255,255,' : '0,0,0,';
      gradient.addColorStop(end, 'rgba(' + color + alpha + ')');
      gradient.addColorStop(clear, 'rgba(' + color + '0)');
      target.fillStyle = gradient;
      target.fillRect(0, 0, width, height);
      if (local) {
        const horizontal = edge === 'top' || edge === 'bottom';
        const mask = shade.createLinearGradient(...(horizontal ? axes.left : axes.top));
        if (b) mask.addColorStop(a, 'transparent');
        mask.addColorStop(b, '#000');
        mask.addColorStop(c, '#000');
        if (c < 1) mask.addColorStop(d, 'transparent');
        shade.globalCompositeOperation = 'destination-in';
        shade.fillStyle = mask;
        shade.fillRect(0, 0, width, height);
        shade.globalCompositeOperation = 'source-over';
        ctx.drawImage(shade.canvas, 0, 0);
      }
    }
    if (labels) for (const g of groups) {
      ctx.fillStyle = g.ink;
      for (const row of g.rows) letter(ctx, row);
    }
    if (guides) for (const [l, t, r, b] of crop.boxes) {
      for (const [weight, color] of [[4, '#16191a'], [2, '#fff554']]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = weight;
        ctx.strokeRect(l, t, r - l, b - t);
      }
    }
  }
  function check(study, ctx) {
    paint(ctx, study, false);
    let pass = true;
    for (const g of study.groups) {
      const [l, t, r, b] = g.box;
      const w = r - l + 6, h = b - t + 6;
      const data = ctx.getImageData(l - 3, t - 3, w, h).data;
      const points = mask(g, 1);
      let weak = 0, worst = 21;
      for (let i = 0; i < points.length; i += 3) {
        const j = 4 * (points[i] - l + 3 + (points[i + 1] - t + 3) * w);
        const lum = luminance(data, j);
        const ratio = g.ink === '#fff' ? 1.05 / (lum + .05) : (lum + .05) / .05;
        if (ratio < points[i + 2]) weak++;
        worst = min(worst, ratio);
      }
      g.minRatio = Math.floor(worst * 100) / 100;
      g.weakSamples = weak;
      if (weak) pass = false;
    }
    return pass;
  }
  function solve(width, height, id, proof) {
    const base = { width, height };
    const pool = [];
    const ink = paper(id.startsWith('high') || id.endsWith('left'));
    const options = crops([0, 0, width, height]);
    const gap = .035 * min(width, height);
    const shifts = id.startsWith('mid') ? [0, .11, -.12, .21, -.21] : [0, id.startsWith('low') ? -.095 : .095];
    const scales = width < height ? [1, .84, .71, .59, .48] : [1, .84, .71];
    for (const shift of shifts) for (const factor of scales) {
      const set = arrange(width, height, id, factor, false, shift);
      if (!set) continue;
      const blocks = set.groups.map(g => ({ g, points: mask(g, 2) }));
      for (const crop of options) {
        const [x, y, w, h] = crop.frame;
        if (x > .1 || y > .1 || w < width - .1 || h < height - .1) continue;
        if (blocks.some(({ g }) => crop.boxes.some(b => overlap(g.box, b, gap)))) continue;
        const result = measures(width, height, blocks, crop);
        if (!result) continue;
        const { groups, fades, cost } = result;
        const loss = cost + Math.abs(shift) * .82 + (1 - factor) * .79 + (crop.zoom - 1) * .61 +
          (Math.abs(crop.px - .5) + Math.abs(crop.py - .5)) * .062;
        pool.push({ ...base, loss, mode: 'overlay', surface: ink.fill, crop, groups, fades });
      }
    }
    pool.sort((a, b) => a.loss - b.loss);
    for (const study of pool.slice(0, 10)) {
      if (study.loss > 1.13) break;
      delete study.loss;
      if (check(study, proof)) return study;
      // The export uses the actual full-size composite for the last check.
      // Keep any correction local to the edge that needs it.
      for (const g of study.groups.filter(g => g.weakSamples)) {
        const fade = study.fades.find(f => f.edge === g.edge);
        if (fade && !fade.adjusted) {
          fade.alpha = two(min(.58, fade.alpha + .095));
          fade.adjusted = true;
        }
      }
      if (check(study, proof)) return study;
    }
    // A solid surface is a real option. The picture never sacrifices the
    // selected object just to satisfy an anchor or to fill a phone.
    for (const f of [1, .77, .61, .48]) {
      const set = arrange(width, height, id, f, true);
      if (!set) continue;
      const view = { ...base, mode: 'margin', surface: ink.fill, crop: crops(set.zone)[0],
        groups: set.groups.map(g => ({ ...g, ink: ink.ink })), fades: [] };
      if (check(view, proof)) return view;
    }
    throw Error('Shorten the longest text or reduce the number of menu labels.');
  }
  const sizes = [[1440, 900], [390, 844], [768, 1024], [320, 720]];
  const frames = sizes.map(s => canvas(...s));
  const studies = ready || at.map(id => ({ id, views: sizes.map(([w, h], i) => solve(w, h, id, frames[i])) }));
  function sheet() {
    const n = min(2, at.length), across = 720, high = 450, gap = 14;
    const narrow = round(high * 390 / 844);
    const step = across + narrow + gap * 3, row = high + 61;
    const c = canvas(n * step, Math.ceil(at.length / 2) * row + gap);
    c.fillStyle = '#e5e8e8';
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.fillStyle = '#152225';
    c.font = '600 19px system-ui';
    c.imageSmoothingQuality = 'high';
    studies.forEach(({ id, views }, i) => {
      const x = step * (i % n) + gap * 1.5, y = Math.floor(i / n) * row + 46;
      c.fillText(id.replace('-', ' '), x, y - 14);
      for (const j of [0, 1]) {
        paint(frames[j], views[j]);
        c.drawImage(frames[j].canvas, x + (j ? across + gap : 0), y, j ? narrow : across, high);
      }
    });
    return c.canvas.toDataURL('image/jpeg', .94).split(',')[1];
  }
  if (serialize) return { studies, native: [iw, ih], jpg: sheet() };
  return { studies, native: [iw, ih], image: img, paint, sheet };
}
