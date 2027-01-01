// Sample the exit as well as the opening. Keep the sheet bounded even with infinite scrolling.
export function positions(height, scroll, phone, strip) {
  const max = strip ? (phone ? 12 : 21) : (phone ? 6 : 9);
  const step = strip ? 0.5 : 0.8;
  const count = Math.min(max, 1 + Math.ceil(scroll / (height * step)));
  if (count === 1) return [0];
  return Array.from({ length: count }, (_, n) => Math.round(n * scroll / (count - 1)));
}

// Text covers part of its own background. Flag long stretches with little
// supporting tone in the finished image. Neither JPEG color nor a line box
// is an exact background measurement. Never report a ratio from this test.
export async function inspectType({ data, swatches }) {
  const img = new Image();
  img.src = 'data:image/jpeg;base64,' + data;
  await img.decode();
  const el = document.createElement('canvas');
  el.width = 180;
  el.height = 96;
  const g = el.getContext('2d', { willReadFrequently: true });
  const linear = Array.from({ length: 256 }, (_, i) => {
    const s = i / 255;
    return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
  });
  return swatches.filter(({ lines, a, minimum }) => lines.some(([x, y, w, h]) => {
    const n = Math.min(24, Math.max(1, Math.floor(w / (1.3 * h))));
    for (let k = 0; k < n; k++) {
      const width = Math.min(el.width, Math.ceil(w / n)), height = Math.min(el.height, Math.ceil(.76 * h));
      g.drawImage(img, x + k * w / n, y + .12 * h, w / n, .76 * h, 0, 0, width, height);
      const p = g.getImageData(0, 0, width, height).data;
      let clean = 0;
      for (let i = 0; i < p.length; i += 4) {
        const b = .2126 * linear[p[i]] + .7152 * linear[p[i + 1]] + .0722 * linear[p[i + 2]];
        if (Math.max(a, b) + .05 >= .9 * minimum * (Math.min(a, b) + .05)) clean++;
      }
      if (clean < .37 * p.length / 4) return true;
    }
  })).map(s => s.where);
}

// The three common openings fit across a single 1536 px sheet. Keep the
// individual files for type, focus, clipping and small controls.
export async function overview(images) {
  const height = 600, gap = 8, label = 23;
  const canvas = document.createElement('canvas');
  const fit = im => Math.round(height * im.width / im.height);
  canvas.width = images.reduce((w, im) => w + fit(im) + gap, gap);
  canvas.height = height + label + 2 * gap;
  const g = canvas.getContext('2d');
  g.fillStyle = '#171819';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = '#f6f7f8';
  g.font = '13px system-ui, sans-serif';
  g.imageSmoothingQuality = 'high';
  let x = gap;
  for (const im of images) {
    const image = new Image();
    image.src = 'data:image/jpeg;base64,' + im.data;
    await image.decode();
    g.fillText(im.width + ' × ' + im.height + (im.reduced ? '   Reduced motion' : ''), x, gap + 16);
    g.drawImage(image, x, gap + label, fit(im), height);
    x += fit(im) + gap;
  }
  return canvas.toDataURL('image/jpeg', 0.94).split(',')[1];
}

// Serialized into about:blank. Only the script's captures and their measured positions arrive here.
export async function sheet(frames) {
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d');
  const gap = 8, label = 23;
  const rows = [], samples = [];
  const tile = document.createElement('canvas');
  tile.width = 32;
  tile.height = 24;
  const pixels = tile.getContext('2d', { willReadFrequently: true });
  // A solid CSS ancestor may be covered by a photograph, a canvas or a moving layer.
  // Look for nearly flat patches where text should have ink. This is a visual
  // review hint. A contrast audit needs the actual foreground and background colors.
  const checking = frames.some(f => f.ink?.length);
  const patch = document.createElement('canvas');
  patch.width = 52;
  patch.height = 24;
  const probe = checking && patch.getContext('2d', { willReadFrequently: true });
  const linear = checking && Array.from({ length: 256 }, (_, v) => {
    const s = v / 255;
    return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
  });
  const levels = checking && new Float32Array(32 * 18);
  const flat = (image, [x, y, w, h]) => {
    probe.drawImage(image, x * image.width, y * image.height, w * image.width, h * image.height, 0, 0, 52, 24);
    const rgb = probe.getImageData(0, 0, 52, 24).data;
    // Either end of a word can cross a light edge. Exclude the empty top and
    // bottom of the line box. A few dark specks in a photo cannot rescue a word.
    for (const start of [0, 20]) {
      let n = 0;
      for (let j = 3; j < 21; j++) for (let i = (j * 52 + start) * 4, stop = i + 128; i < stop; i += 4)
        levels[n++] = linear[rgb[i]] * .2126 + linear[rgb[i + 1]] * .7152 + linear[rgb[i + 2]] * .0722;
      levels.sort();
      const cut = Math.floor(levels.length * .05);
      if ((levels[levels.length - 1 - cut] + .05) / (levels[cut] + .05) < 1.68) return true;
    }
    return false;
  };
  // Join only forward progress. Trim overlaps halfway between shots. Keep a
  // dark gap for missing pixels on long pages instead of inventing a seam.
  const page = document.createElement('canvas'), strips = [];
  let left = gap, depth = 0;
  let top = gap, opening;
  const preview = document.createElement('canvas');
  preview.width = 60;
  preview.height = 40;
  for (const phone of [false, true]) {
    const group = frames.filter(f => (f.width < 600) === phone);
    if (!group.length) continue;
    if (frames[0].full) {
      const { width, height } = group[0];
      let prev = group[0].y - height, y = -height;
      const cuts = [];
      for (const f of group) {
        const d = f.y - prev;
        if (d <= 0) continue;
        y += d > height ? height * 1.06 : d;
        cuts.push([f, y, Math.max(0, height - d) / 2]);
        prev = f.y;
      }
      const scale = Math.min((phone ? 225 : 516) / width, 1640 / (y + height));
      const w = Math.round(width * scale);
      for (const [f, top, trim] of cuts) f.cut = { top, trim, left, w, scale };
      strips.push({ left, width, w, top: gap + label, depth: Math.ceil((y + height) * scale), scale });
      left += w + gap;
      depth = Math.max(depth, Math.ceil((y + height) * scale));
    }
    const lines = Math.ceil(group.length / (phone ? 6 : 3));
    const columns = Math.ceil(group.length / lines);
    const w = phone ? 222 : 452;
    const h = Math.round(w * group[0].height / group[0].width);
    for (let i = 0; i < group.length; i += columns) {
      rows.push({ items: group.slice(i, i + columns), top, w, h });
      top += label + h + gap;
    }
  }
  canvas.width = Math.max(...rows.map(row => gap + row.items.length * (row.w + gap)));
  canvas.height = top;
  const strip = page.getContext('2d');
  if (strips.length) {
    page.width = left;
    page.height = depth + label + 2 * gap;
    strip.fillStyle = '#171819';
    strip.fillRect(0, 0, left, page.height);
    strip.fillStyle = 'white';
    strip.font = '13px system-ui';
    strip.imageSmoothingQuality = 'high';
    for (const p of strips) strip.fillText(p.width + 'px', p.left, gap + 16);
  }
  g.fillStyle = '#171819';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.font = '13px system-ui, sans-serif';
  g.imageSmoothingQuality = 'high';
  for (const row of rows) {
    for (const [j, frame] of row.items.entries()) {
      const x = gap + (row.w + gap) * j;
      const image = new Image();
      image.src = 'data:image/jpeg;base64,' + frame.data;
      await image.decode();
      g.drawImage(image, x, row.top + label, row.w, row.h);
      if (frame.cut) {
        const { top, trim, left, w, scale } = frame.cut;
        const skip = image.height * trim / frame.height;
        const a = Math.round((top + trim) * scale);
        strip.drawImage(image, 0, skip, image.width, image.height - skip, left, gap + label + a, w, Math.round((top + frame.height) * scale) - a);
      }
      if (frame.width === 1440 && !opening) {
        const ctx = preview.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(image, 0, 0, 60, 40);
        opening = btoa(String.fromCharCode(...ctx.getImageData(0, 0, 60, 40).data));
      }
      if (frame.hold !== undefined || frame.ink?.length) {
        const sample = { width: frame.width, y: frame.y, box: frame.hold };
        const box = frame.ink?.find(r => flat(image, r));
        if (box) {
          sample.faint = [Math.round(frame.width * (box[0] + box[2] / 2)), Math.round(frame.height * (box[1] + box[3] / 2))];
          sample.menu = box[4];
        }
        if (sample.box) {
          const [l, t, w, h] = sample.box;
          pixels.drawImage(image, l * image.width, t * image.height, w * image.width, h * image.height, 0, 0, 32, 24);
          sample.grid = btoa(String.fromCharCode(...pixels.getImageData(0, 0, 32, 24).data));
        }
        samples.push(sample);
      }
      g.fillStyle = '#f6f7f8';
      const caption = frame.ms !== undefined ? frame.ms + 'ms   ' + frame.y + 'px' :
        frame.step === undefined ? '↓ ' + frame.y + 'px' :
        (frame.step === 0 ? 'Start' : (frame.failed ? 'Check step ' : 'Step ') + frame.step);
      g.fillText(frame.width + 'px     ' + caption, x, row.top + 16);
    }
  }
  return { jpeg: canvas.toDataURL('image/jpeg', 0.9).split(',')[1], samples, opening, strips, page: depth ? page.toDataURL('image/jpeg', 0.9).split(',')[1] : null };
}

const alike = (a, b, delta, min = 4) => Array.isArray(a) && Array.isArray(b) &&
  a.length === b.length && a.length >= min && a.length <= 6 &&
  a.every((v, i) => Number.isFinite(v) && Number.isFinite(b[i]) && Math.abs(v - b[i]) <= delta);

// Compare the visible pixels inside a large pinned subject. Captions scrolling beside it are
// intentionally outside the sample. Ignore blank fields, repeated positions and discontinuities.
// Compare to the first sample as well as the last to retain slow accumulated movement.
export function quietHolds(samples, height) {
  function similar(a, b) {
    if (!alike(a.box, b.box, 0.018)) return false;
    const left = Buffer.from(a.grid, 'base64'), right = Buffer.from(b.grid, 'base64');
    let sum = 0, large = 0, lo = 255, hi = 0;
    for (let i = 0; i < left.length; i += 4) {
      const d = Math.max(Math.abs(left[i] - right[i]), Math.abs(left[i+1] - right[i+1]), Math.abs(left[i+2] - right[i+2]));
      const l = (left[i] + left[i+1] + left[i+2]) / 3;
      lo = Math.min(lo, l);
      hi = Math.max(hi, l);
      sum += d;
      if (d >= 20) large++;
    }
    const n = left.length / 4;
    return hi - lo > 32 && sum < 5 * n && large < 0.04 * n;
  }
  const spans = [];
  let first, previous, count = 0;
  const flush = () => {
    if (count >= 3 && previous.y - first.y >= 1.2 * height) spans.push({ from: first.y, to: previous.y });
    first = previous = null;
    count = 0;
  };
  for (const sample of samples) {
    if (!sample.box) { flush(); continue; }
    if (previous && sample.y === previous.y) continue;
    if (previous && (sample.y < previous.y || sample.y - previous.y > height * 1.5 ||
        !similar(first, sample) || (first !== previous && !similar(previous, sample)))) flush();
    if (!first) first = sample;
    previous = sample;
    count++;
  }
  flush();
  return spans;
}

// Coarse value pattern and, only when one hue dominates, an accent class. Values are
// averages over 1/24 of the view. No image bytes or headline copy go to the report.
export function lightPattern(bytes) {
  const tones = Array(24).fill(0);
  const hues = Array(12).fill(0);
  let count = 0;
  for (let i = 0; i < 2400; i++) {
    const [r, g, b] = bytes.subarray(4 * i, 4 * i + 3);
    const cell = Math.floor(i / 600) * 6 + Math.floor(i % 60 / 10);
    tones[cell] += (0.2126 * r + 0.7152 * g + 0.0722 * b) / 800;
    if (Math.max(r, g, b) - Math.min(r, g, b) <= 60) continue;
    const angle = Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b);
    hues[(12 + Math.round(angle * 6 / Math.PI)) % 12]++;
    count++;
  }
  const peak = Math.max(...hues);
  return { tones: tones.map(Math.round), accent: count >= 48 && peak > count * 0.75 ? hues.indexOf(peak) : null };
}

function sameLight(a, b, flip, middle = false, min = middle ? .82 : .5) {
  if (![a, b].every(t => Array.isArray(t) && t.length === 24 && t.every(Number.isFinite))) return false;
  if (middle) { a = a.slice(6, 18); b = b.slice(6, 18); }
  const mean = vals => vals.reduce((x, y) => x + y, 0) / vals.length;
  const norm = vals => {
    const avg = mean(vals);
    const sd = Math.sqrt(mean(vals.map(v => (v - avg) ** 2)));
    if (sd >= 3) return vals.map(v => (v - avg) / sd);
  };
  const x = norm(a), y = norm(b);
  if (!x || !y || Math.abs(mean(a) - mean(b)) > 4) return false;
  const corr = mean(x.map((v, i) => v * y[flip ? i + 5 - 2 * (i % 6) : i]));
  return corr >= min;
}

function opening(a, b) {
  // Check only strong combinations. Shared CTA positions, white backgrounds or
  // a brand color on their own are common across very different pages.
  const sameAccent = Number.isInteger(a.accent) && a.accent === b.accent;
  const valid = (row, len) => Array.isArray(row) && row.length === len && row.every(Number.isFinite);
  if (!valid(a.heading, 4) || !valid(b.heading, 4)) return;
  const sameTitle = flipped => {
    const [x, y, w] = b.heading;
    return alike(a.heading.slice(0, 3), [flipped ? 100 - x - w : x, y, w], 11, 3);
  };
  if (a.question === true && b.question === true && sameTitle(false)) {
    if (a.numbered === true && b.numbered === true) return 'Same placement for a numerical question.';
    if (sameAccent) return 'Similar question, placement and accent.';
  }
  // A photograph or drawing can occupy the same plane even when the title
  // has been cut in half. Here the tones, title origin and frame must agree.
  if ([a, b].every(s => valid(s.media, 4) && s.media[2] >= 85 && s.media[3] >= 78 &&
      s.media[1] <= 15 && s.media[1] + s.media[3] >= 75 && s.heading[3] >= 6) &&
      alike(a.media, b.media, 9) && alike(a.heading.slice(0, 2), b.heading.slice(0, 2), 8, 2) &&
      sameLight(a.tones, b.tones, false, false, .78))
    return 'Same title position and pattern of light.';
  if (!sameAccent) return;
  // Copy length can move the far edge while the opening stays on the same grid.
  if (alike(a.heading.slice(0, 2), b.heading.slice(0, 2), 4, 2) &&
      Math.abs(a.heading[3] - b.heading[3]) <= 4 && alike(a.media, b.media, 7) && alike(a.rhythm, b.rhythm, 12, 3))
    return 'Similar title alignment, picture, accent and pacing.';
  for (const flip of [false, true]) {
    if (!sameTitle(flip)) continue;
    if (flip && sameTitle(false)) continue;
    if (sameLight(a.tones, b.tones, flip)) return (flip ? 'Mirrored' : 'Similar') + ' title placement, lighting and accent.';
  }
}

// Compare the relation between the title and the visual at two sizes. A different
// line break or a change of paint can leave this entire composition intact.
function responsiveOpening([a, b], [c, d]) {
  const shapes = [a, b, c, d];
  const valid = box => Array.isArray(box) && box.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0;
  if (!shapes.every(s => valid(s?.heading))) return;
  // A demo made with HTML often has no media element. Compare the largest
  // control below the title. On a phone its position shifts as the copy wraps.
  const row = ({ heading: [x, y, w, h], action: r, media }, i) => {
    const phone = i >= 2;
    return media === null && valid(r) && x >= 0 && x <= 15 && y >= 0 && y <= 28 &&
      (phone ? w >= 60 && h >= 6 : w >= 30 && w <= 65 && h >= 14) &&
      r[1] >= y + h && r[2] >= (phone ? 75 : 50) && r[2] <= 100 && r[3] >= 3 && r[3] <= 9;
  };
  const anchor = ({ heading: [x, y, , h] }) => [x, y, h];
  if (shapes.every(row) && alike(anchor(a), anchor(b), 5, 3) && alike(anchor(c), anchor(d), 5, 3) &&
      alike(a.action.slice(0, 2), b.action.slice(0, 2), 9, 2))
    return 'Title above a wide control in both layouts. Check both sizes.';
  // A gradient drawing has no image rectangle. Tall headings and the action
  // below them can still describe the same placement at both breakpoints.
  if (shapes.some(s => s.media === null) && shapes.every((s, i) => valid(s.action) &&
      (s.media === null || valid(s.media)) &&
      s.heading[3] >= (i < 2 ? 14 : 9) && s.action[1] >= s.heading[1] + s.heading[3] + 4 &&
      s.action[2] >= (i < 2 ? 9 : 26) && s.action[3] >= 4 && s.action[3] <= 12) &&
      alike(a.heading, b.heading, 6) && alike(c.heading, d.heading, 5) &&
      alike(a.action, b.action, 4) && alike(c.action, d.action, 5))
    return 'Both place the action underneath the title. Try the result between them.';
  if (!shapes.every(s => valid(s.media))) return;
  // A full-size drawing can contain a lot of empty space next to its subject. Use
  // the actual light distribution under the title when the outer boxes disagree.
  if (Math.max(a.media[2], b.media[2]) >= 85 && Math.max(c.media[2], d.media[2]) >= 85 &&
      shapes.every(s => s.media[2] >= 45 && s.media[3] >= 25 && s.media[1] < 55 && s.media[1] + s.media[3] >= 45) &&
      Math.min(a.heading[3], b.heading[3]) >= 20 && Math.min(c.heading[3], d.heading[3]) >= 10 &&
      alike(a.heading, b.heading, 6) && alike(anchor(c), anchor(d), 4, 3) && sameLight(a.tones, b.tones, false, true))
    return 'Similar title placement and light. Check inside the frame.';
  const center = ([x, y, w, h]) => [x + w / 2, y + h / 2];
  // A wide title split around a narrow exhibit can sit higher or lower on
  // the same composition. The phone then puts both parts above the work.
  const across = ({ heading: [x, y, w, h], media: [left, top, width, tall] }) =>
    left - x >= 15 && x + w - left - width >= 15 && width >= 20 && tall >= 50 &&
    Math.abs(left + width / 2 - 50) <= 8 && y >= top && y + h <= top + tall;
  if (across(a) && across(b) && alike(a.media, b.media, 9) && [c, d].every(({ heading: h, media: m }) =>
      h[2] >= 60 && m[2] >= 60 && m[3] >= 26 && m[1] >= h[1] + h[3]) &&
      alike(c.heading, d.heading, 8) && alike(c.media, d.media, 10))
    return 'Both titles cross a central work on desktop and sit above it on phones.';
  // A central picture and its neighbors can stay in place while the title
  // moves into a corner. Require the same lead on a phone as well.
  const panelRow = r => Array.isArray(r) && r.length >= 2 && r.length <= 5 && r.every(valid);
  if (panelRow(a.spread) && panelRow(b.spread) && a.spread.length === b.spread.length &&
      a.spread.every((box, i) => {
        const peer = b.spread[i];
        return alike(box.slice(2), peer.slice(2), 8, 2) && Math.abs(box[0] - peer[0]) <= 5 && Math.abs(box[1] - peer[1]) <= 15;
      }) && Math.min(c.media[2], d.media[2]) >= 70 && Math.min(c.media[3], d.media[3]) >= 25 &&
      alike(center(c.media), center(d.media), 6, 2) && Math.abs(c.media[3] - d.media[3]) <= 8)
    return 'Both show visuals in a row, then one on phones. Check their order.';
  // A tighter crop can move the phone picture off-center. Keep the two
  // title boxes and the top edges of both pictures as independent anchors.
  const split = ({ heading: [x, , w, h], media: [left, top, width, height] }) =>
    h >= 14 && left <= 55 && left + width >= 45 && width >= 45 && width <= 70 && height >= 50 && top <= 20 && top >= -10 &&
    (left + width <= x + 5 ? 'right' : x + w <= left + 5 && 'left');
  const after = ({ heading: [, y, , h], media: [x, top, w, height] }) =>
    h >= 8 && x <= 25 && x + w >= 75 && w >= 75 && height >= 30 && top >= y + h && top <= 57;
  if (split(a) && split(a) === split(b) && after(c) && after(d) &&
      alike(a.heading, b.heading, 5) && alike(c.heading, d.heading, 5) &&
      alike(a.media.slice(0, 3), b.media.slice(0, 3), 5, 3) && Math.abs(a.media[3] - b.media[3]) <= 16 &&
      Math.abs(c.media[1] - d.media[1]) <= 5 && Math.abs(c.media[3] - d.media[3]) <= 10)
    return 'Both put type and picture side by side, then stacked on phones.';
  const stacked = ({ heading: [, y, , h], media: [left, top, width, height] }) =>
    left <= 10 && left + width >= 90 && height >= 16 && top >= y + h - 2;
  if (!stacked(c) || !stacked(d) || !alike(center(c.media), center(d.media), 6, 2) ||
      Math.abs(c.media[3] - d.media[3]) > 7 || Math.abs(c.heading[1] - d.heading[1]) > 6) return;
  const side = ({ heading: [x, , w], media: [left, , width] }) =>
    x + w <= left + 2 ? 'left' : left + width <= x + 2 ? 'right' : null;
  if (side(a) && side(a) === side(b) && Math.min(a.media[2], b.media[2]) >= 40 &&
      alike(a.media, b.media, 7) && alike(center(a.heading), center(b.heading), 6, 2))
    return 'Same desktop split and phone picture position.';
  if (stacked(a) && stacked(b) && Math.min(a.heading[2], b.heading[2]) >= 60 && alike(a.heading, b.heading, 8) &&
      Math.abs(a.media[3] - b.media[3]) < 10 && Math.abs(a.media[1] - b.media[1]) < 18)
    return 'Both place a title above a wide visual at both sizes.';
}

// The same wide photo strip can survive a new palette, new column widths,
// or a genuinely different phone layout. Require a second independent cue:
// a substantial headline just below it, aligned on the same baseline.
function stripOpening(a,b,width) {
  function strip(v) {
    const row = v.spread, h = v.heading;
    const valid = box => Array.isArray(box) && box.length === 4 && box.every(Number.isFinite) &&
      box[2] > 0 && box[3] > 0;
    if (!Array.isArray(row) || row.length < 2 || row.length > 5 || !row.every(valid) ||
        !valid(h) || !valid(v.media) || h[2] < 21 || h[3] < 6 || h[1] > 93 || h[1] + h[3] > 108) return;
    if (!row.some(box => alike(box,v.media,2))) return;
    const top = row[0][1], end = top + row[0][3];
    if (top < -1 || top > 25 || end < 51 || h[1] < end - 1 || h[1] > end + 13) return;
    let right = row[0][0];
    for (const [x,y,w,height] of row) {
      if (x < -1 || x + w > 101 || w < 15 || height < 38 || x < right - 1 || x > right + 5 ||
          Math.abs(y - top) > 4 || Math.abs(y + height - end) > 4) return;
      right = x+w;
    }
    if (right - row[0][0] < 79) return;
    return {row,top,end,h};
  }
  const p = strip(a), q = strip(b);
  if (!p || !q || p.row.length !== q.row.length || Math.abs(p.top-q.top) > 5 ||
      Math.abs(p.end-q.end) > 8 || Math.abs(p.h[1]-q.h[1]) > 7 ||
      Math.abs(p.h[1]+p.h[3]-q.h[1]-q.h[3]) > 7 ||
      Math.abs(p.h[2]-q.h[2]) > 20 || Math.abs(p.h[3]-q.h[3]) > 6) return;
  const aligned = [0,.5,1].some(anchor=>Math.abs(p.h[0]+anchor*p.h[2]-q.h[0]-anchor*q.h[2])<=4);
  if (aligned && p.row.every(([x,,w],i)=>Math.abs(x-q.row[i][0])<=9 && Math.abs(w-q.row[i][2])<=15))
    return 'At '+width+'px both open with '+p.row.length+' tall images above a similarly placed title. Check what each opening needs to show first.';
}

// Compare observable relationships. Never count two missing observations as evidence of similarity.
// No promise about the quality of a design. A shared product system will quite properly match itself.
export function compareLayouts(views, previous) {
  const matches = [];
  let reason, desktop, phone;
  for (const { width, height, shape: a } of views) {
    const b = previous.find(v => v?.width === width && v.height === height)?.shape;
    if (!b) continue;
    if (width === 1440) {
      desktop = [a, b];
      reason = opening(a, b) || reason;
    }
    if (!reason && width >= 1024) reason = stripOpening(a,b,width);
    if (width === 390) phone = [a, b];
    // A linked photo contributes one box. Give titles on the same origin room to wrap.
    const links = Number(alike(a.action, a.media, 1)) + Number(alike(b.action, b.media, 1));
    const parts = links ? ['heading', 'media'] : ['heading', 'media', 'action'];
    const matchesAtWidth = parts.filter(k => alike(a[k], b[k], 7) || (links === 2 && k === 'heading' &&
      alike(a[k], b[k], 10) && alike(a[k].slice(0, 2), b[k].slice(0, 2), 3, 2)));
    if (alike(a.rhythm, b.rhythm, 12, 3)) matchesAtWidth.push('rhythm');
    if (matchesAtWidth.length >= 2 && (matchesAtWidth.includes('media') || matchesAtWidth.includes('rhythm')))
      matches.push({ width, features: matchesAtWidth });
  }
  if (!reason && desktop && phone) reason = responsiveOpening(desktop, phone);
  return { matches, ...(reason && { reason }), inspect: !!reason || matches.some(m => m.width === 1440 && m.features.length >= 3) || matches.length >= 2 };
}

// A slow contact sheet can exhaust the deadline after measurement.
// Report only counts and numbers from completed passes. No paths or labels.
export function partial(views,pages=[]){
  const hits=[];
  for(const [i,v] of [...views,...pages].entries()){
    if(!Number.isSafeInteger(v.width))continue;
    const at=i>=views.length?'also-'+(i-views.length+1):v.width+'px';
    for(const pass of [v,...(v.tasks||[v.task])]){
      const samples=pass?.reflow||[];
      const big=samples.findLast(s=>s.extra>2)||samples.find(s=>s.clipped);
      if(!big||!Number.isSafeInteger(big.standard)||!Number.isSafeInteger(big.extra))continue;
      const y=(big.across||big.clipped)?.y;
      hits.push(at+' at '+big.standard+'px type '+(big.extra>2?big.extra+'px too wide':'clipped text or control')+
        (Number.isSafeInteger(y)?' near '+y+'px':''));
      break;
    }
    const fixes=v.findings.filter(f=>f.level==='fix').length;
    if(fixes)hits.push(at+' '+fixes+' to fix');
  }
  return hits.length?'Partial findings only. '+hits.slice(0,5).join('. ')+'. Rerun the affected width alone, e.g. --at 320.':'';
}

export function summarize(report, out) {
  const byCode = new Map();
  for (const { width, findings, edges } of report.views.concat(report.pages || [])) {
    for (const f of findings) {
      const key = f.level + ' ' + f.code + (f.where.startsWith('also-') || ['task', 'hold', 'ink', 'motion', 'state-mismatch'].includes(f.code) ? ' ' + f.where + ' ' + f.what : '');
      if (!byCode.has(key)) byCode.set(key, { ...f, widths: new Set() });
      const set = byCode.get(key).widths;
      if (f.code === 'resize' && edges) {
        for (const [w, extra] of edges) if (extra > 1) set.add(w);
      } else set.add(width);
    }
  }
  const lines = [...byCode.values()].sort((a, b) => a.level.localeCompare(b.level));
  const broken = lines.some(f => f.level === 'fix');
  const tasks = (report.taskSheets || []).map((file, i) => {
    const counts = report.views.flatMap(v => {
      const t = v.tasks ? v.tasks[i] : v.task;
      return t ? [v.width + 'px ' + t.completed + '/' + t.steps] : [];
    });
    return 'Task ' + (i + 1) + ' · ' + counts.join(', ') + '. Review ' + file + '.';
  });
  const first = report.overview || report.views[0]?.image || 'story.jpg';
  const story = report.views.some(v => v.frames?.length > 1) && !report.taskSheets?.includes('story.jpg');
  const message = [
    'Looked at ' + report.views.map(v => v.width).join(', ') + 'px in ' + (report.elapsedMs / 1000).toFixed(1) +
      's. Open ' + out.replaceAll('\\', '/') + '/' + first + (story && first !== 'story.jpg' ? ' and story.jpg.' : '.'),
    report.page && 'Open page.jpg. Cover the hero and check the rest.',
    report.inside && 'Check inside.jpg without the opening and close.',
    report.values && 'Open values.jpg. Compare visual weight across the page.',
    report.pages && 'At 320px in argument order · ' + report.pages.map(p => p.image).join(', '),
    ...tasks,
    ...report.views.filter(v => v.motion?.file).map(({ motion: m }) =>
      'Watch ' + m.file + ' (' + (m.range === 'task' ? 'task' : m.start + ' to ' + m.end + 'px') + '). Timed samples in ' + report.motionSheet + '.'),
    ...lines.slice(0, 8).map(f => f.level.toUpperCase() + ' ' + f.code + ' ' + [...f.widths].join('/') + ' ' + f.where + ' · ' + f.what),
    lines.length > 8 && 'Also in report.json · ' + lines.slice(8).map(f => f.code).join(', ') + '.',
    report.similarity?.inspect && 'REVIEW ' + (report.similarity.reason || 'Similar opening or rhythm.') + ' Compare sheets. Does this layout fit both jobs?',
    !lines.length && !tasks.length && !report.similarity?.inspect && 'No findings in this sample. Test the main action.'
  ].filter(Boolean).join('\n');
  return { message, broken };
}
