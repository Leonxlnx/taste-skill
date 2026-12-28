// Optional proof sheet for supplied artwork, short films and fonts. Only direct children of the named
// directory are considered. Files stay local and are decoded one at a time.
import fs from 'node:fs';
import path from 'node:path';
import { writeFile, writeJson } from './files.mjs';

const types = { jpg: 'jpeg', jpeg: 'jpeg', png: 'png', webp: 'webp', avif: 'avif', gif: 'gif', svg: 'svg+xml' };
const filmTypes = new Set(['mp4', 'webm']);
const fontTypes = new Set(['ttf', 'otf', 'woff', 'woff2']);
const labelFor = s => s.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, ' ');
const maximum = 24;
const MiB = 1024 * 1024;

export function collectAssets(folder, cover) {
  const root = path.resolve(folder);
  if (!fs.lstatSync(root).isDirectory()) throw Error('Name one local folder of images, videos or fonts.');
  const images = [], fonts = [], films = [];
  let omitted = 0, bytes = 0;
  for (const name of fs.readdirSync(root).sort()) {
    const ext = path.extname(name).slice(1).toLowerCase();
    const font = fontTypes.has(ext), film = filmTypes.has(ext);
    if (name.startsWith('.') || !(font || film || Object.hasOwn(types, ext))) continue;
    const file = path.join(root, name);
    if (images.length + fonts.length + films.length >= maximum || (film && films.length >= 4)) { omitted++; continue; }
    const stat = fs.lstatSync(file);
    if (!stat.isFile() || !stat.size || stat.size > 12 * MiB || stat.size + bytes > 48 * MiB) {
      omitted++;
      continue;
    }
    if (film) films.push({ name, file, type: ext });
    else if (font) fonts.push({ name, file, type: ext });
    else images.push({ name, file, type: types[ext] });
    bytes += stat.size;
  }
  if (!images.length && !fonts.length && !films.length) throw Error('No eligible images, videos or fonts directly inside this folder. See --help for formats and sizes.');
  if (cover !== undefined) {
    const hint = 'Use --cover 1:15,10,75,90 with image number and left,top,right,bottom as percentages.';
    if (!/^[1-9]\d?:\d{1,3}(?:,\d{1,3}){3}$/.test(cover)) throw Error(hint);
    const [n, l, t, r, b] = cover.split(/[:,]/).map(Number);
    if (!images[n - 1] || l >= r || t >= b || r > 100 || b > 100) throw Error(hint);
    return { cover: { image: images[n - 1], keep: [l, t, r, b] } };
  }
  return { images, films, fonts, omitted };
}

// Run only in a fresh blank document. No navigation or HTML insertion. In
// particular, SVGs load through Image rather than becoming part of the DOM.
function init({ count, films }) {
  const canvas = document.createElement('canvas');
  const columns = count === 1 ? 1 : count <= 4 ? 2 : count <= 9 ? 3 : 4;
  const w = Math.round(1440 / columns), h = Math.min(780, Math.round(w * 0.83));
  canvas.width = columns * w;
  const stills = Math.ceil(count / columns) * (h + 48), rowHeight = 270;
  canvas.height = stills + films * rowHeight;
  const g = canvas.getContext('2d');
  g.fillStyle = '#ecece9';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.imageSmoothingQuality = 'high';
  window.proof = { canvas, columns, w, h, g, stills, rowHeight };
}

async function draw({ i, type, label }) {
  const { columns, w, h, g } = window.proof;
  const left = (i % columns) * w, top = Math.floor(i / columns) * (h + 48);
  const img = new Image();
  const url = URL.createObjectURL(window.assetBlob('image/' + type));
  img.src = url;
  let dims = 'Unreadable', ok = false;
  try {
    await img.decode();
    const x = img.naturalWidth, y = img.naturalHeight;
    if (x && y) {
      const fit = Math.min((w - 28) / x, (h - 28) / y);
      g.drawImage(img, left + (w - x * fit) / 2, top + (h - y * fit) / 2 + 6, x * fit, y * fit);
      dims = x + ' × ' + y;
      ok = true;
    }
  } catch { /* Leave a labeled gap. */ }
  finally { URL.revokeObjectURL(url); }
  g.font = '600 16px system-ui, sans-serif';
  g.fillStyle = '#181a1d';
  g.textAlign = 'left';
  const space = w - 158;
  let end = label.length;
  while (end > 6 && g.measureText(label).width > space) {
    label = label.slice(0, --end - 5) + '…' + label.slice(-4);
  }
  g.fillText(label, left + 14, top + h + 18, space);
  g.font = '15px system-ui, sans-serif';
  g.fillStyle = ok ? '#54565b' : '#aa2914';
  g.textAlign = 'right';
  g.fillText(dims, left + w - 14, top + h + 18, 123);
  return ok;
}

// Seek while paused. A time on the proof is a requested position in seconds,
// not an assertion about a particular frame number or exact cut.
export async function drawFilm({ i, name, type }) {
  const { g, stills, rowHeight } = window.proof;
  const top = stills + i * rowHeight;
  const video = document.createElement('video');
  video.muted = true;
  video.preload = 'auto';
  const limit = performance.now() + 14000;
  const wait = event => new Promise((resolve, reject) => {
    const finish = ok => {
      clearTimeout(timer);
      video['on' + event] = video.onerror = null;
      if (ok) resolve(); else reject(Error('Unreadable video'));
    };
    const timer = setTimeout(() => finish(false), Math.max(0, limit - performance.now()));
    video['on' + event] = () => finish(true);
    video.onerror = () => finish(false);
  });
  const result = { name, ok: false };
  let url;
  try {
    url = URL.createObjectURL(window.assetBlob('video/' + type));
    const loaded = wait('loadeddata');
    video.src = url;
    await loaded;
    const { videoWidth: width, videoHeight: height, duration } = video;
    if (!width || !height || !Number.isFinite(duration) || duration <= 0) throw Error('No finite video');
    // Five evenly spaced seeks can miss the whole event. Keep both ends,
    // then fill three slots by distance in color, composition and time.
    const make = (w, h) => {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      return canvas.getContext('2d', { willReadFrequently: true });
    };
    const scale = Math.min(264 / width, 188 / height);
    const small = make(16, 9);
    const frames = [];
    async function sample(time, retry = false) {
      if (time || retry) {
        const ready = wait('seeked');
        video.currentTime = time;
        await ready;
        // A seek to the same time can finish before the frame reaches canvas.
        // Allow one paint. Background tabs can suspend animation callbacks.
        if (retry) await new Promise(done => {
          requestAnimationFrame(() => requestAnimationFrame(done));
          setTimeout(done, 96);
        });
      }
      if (video.readyState < 2) throw Error('No decoded frame');
      const frame = make(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
      frame.imageSmoothingQuality = 'high';
      frame.drawImage(video, 0, 0, frame.canvas.width, frame.canvas.height);
      small.clearRect(0, 0, 16, 9);
      small.drawImage(frame.canvas, 0, 0, 16, 9);
      const pixels = small.getImageData(0, 0, 16, 9).data;
      // Even at readyState 4 the first draw can leave an empty canvas.
      // Seek once to distinguish a late frame from actual transparency.
      const empty = !pixels.some(Boolean);
      if (empty && !retry) return sample(time, true);
      const black = pixels.every((v, k) => k % 4 === 3 ? v > 239 : v < 16);
      return { time: video.currentTime, image: frame.canvas, pixels, black };
    }
    for (let n = 0; n <= 8; n++)
      frames.push(await sample(n === 8 ? duration - Math.min(0.05, duration / 16) : duration * n / 8));
    const distance = (a, b) => {
      let delta = 0;
      for (let k = 0; k < a.pixels.length; k++) delta += Math.abs(a.pixels[k] - b.pixels[k]);
      return delta / a.pixels.length + 20 * Math.abs(a.time - b.time) / duration;
    };
    const selected = [frames[0], frames.at(-1)];
    // When the view disappears and returns, show what led into the dark
    // interval too. Limit the extra work to one seek per film.
    const drop = frames.findIndex((f, j) => f.black && j && !frames[j - 1].black && frames.slice(j + 1).some(l => !l.black));
    if (drop > 0) selected.push(await sample((frames[drop - 1].time * 2 + frames[drop].time) / 3));
    while (selected.length < 5) {
      const more = frames.filter(f => !selected.includes(f))
        .map(frame => ({ frame, delta: Math.min(...selected.map(s => distance(s, frame))) }));
      selected.push(more.sort((a, b) => b.delta - a.delta)[0].frame);
    }
    const times = [];
    for (const [n, frame] of selected.sort((a, b) => a.time - b.time).entries()) {
      const cx = n * 288 + 144;
      g.drawImage(frame.image, Math.round(cx - frame.image.width / 2), Math.round(top + 134 - frame.image.height / 2));
      times.push(frame.time);
      g.fillStyle = '#54565b';
      g.textAlign = 'center';
      g.font = '15px system-ui, sans-serif';
      g.fillText(frame.time.toFixed(2) + ' s', cx, top + 249);
    }
    Object.assign(result, { ok: true, width, height, duration, times });
    if (frames[0].black) result.darkOpening = true;
  } catch {
    g.fillStyle = '#ecece9';
    g.fillRect(0, top, 1440, rowHeight);
  } finally {
    video.removeAttribute('src');
    video.load();
    if (url) URL.revokeObjectURL(url);
  }
  g.fillStyle = '#181a1d';
  g.textAlign = 'left';
  g.font = '600 16px system-ui, sans-serif';
  g.fillText(name, 14, top + 26, 1050);
  g.fillStyle = result.ok ? '#54565b' : '#aa2914';
  g.textAlign = 'right';
  const info = result.ok ? result.width + ' × ' + result.height + '    ' + result.duration.toFixed(2) + ' s' : 'Unreadable video';
  g.fillText(info, 1426, top + 26, 300);
  return result;
}

// Load the actual web font, including compressed WOFF2. Chromium already
// decodes this format, checks the file and reports supported variation axes.
// Blob URLs keep font bytes out of the protocol's font metadata.
async function loadFace({ family, type }) {
  const url = URL.createObjectURL(window.assetBlob('font/' + type));
  try {
    const face = new FontFace(family, 'url("' + url + '")');
    document.fonts.add(face);
    await face.load();
    await document.fonts.ready;
    return true;
  } catch {
    return false;
  } finally { URL.revokeObjectURL(url); }
}

// Use native text. Canvas does not expose custom OpenType variation settings.
// Exercise just one axis per row, keeping the others at their default values.
function typeset(rows) {
  const add = (parent, css, text) => {
    const el = document.createElement('div');
    el.style.cssText = css;
    if (text !== undefined) el.textContent = text;
    parent.append(el);
    return el;
  };
  document.body.style.cssText = 'margin:0;width:1440px;color:#181a1d;background:#f8f8f6;font:18px system-ui,sans-serif';
  if (window.proof?.canvas) {
    window.proof.canvas.style.display = 'block';
    document.body.append(window.proof.canvas);
  }
  const ellipsis = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  for (const { family, name, ok, title, axes } of rows) {
    const row = add(document.body, 'display:grid;grid-template-columns:420px 1fr;gap:40px;padding:24px 32px;border-top:1px solid #c9c9c6;align-items:center');
    const info = add(row, 'min-width:0');
    add(info, ellipsis + 'font-size:23px;font-weight:600', ok ? title || name : 'Unreadable font');
    add(info, ellipsis + 'color:#58595d;font-size:16px;margin-top:3px', name);
    if (!ok) { info.style.color = '#aa2914'; continue; }
    const sample = (parent, text, size, axis, value) => {
      const el = add(parent, 'font-synthesis:none;font-optical-sizing:none;white-space:nowrap;line-height:1.28', text);
      el.style.fontFamily = family;
      el.style.fontSize = size + 'px';
      // A CSS default weight of 400 may differ from the actual default in the file.
      if (axes.length) el.style.fontVariationSettings = axes.map(a =>
        '"' + a.tag + '" ' + (a.tag === axis ? value : a.defaultValue)).join(', ');
      return el;
    };
    const grid = add(row, 'min-width:0;overflow:hidden');
    const main = sample(info, 'Page 26', 78);
    main.id = family;
    if (main.scrollWidth > main.clientWidth) main.style.fontSize = 78 * main.clientWidth / main.scrollWidth + 'px';
    if (!axes.length) {
      for (const [text, px] of [['Hamburgefonstiv & 0123456789', 46],
        ['Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz', 22]]) {
        const line = sample(grid, text, px);
        if (line.scrollWidth > line.clientWidth) line.style.fontSize = px * line.clientWidth / line.scrollWidth + 'px';
      }
    }
    for (const axis of axes.slice(0, 3)) {
      const group = add(grid, 'display:grid;grid-template-columns:142px repeat(3,1fr);align-items:center;min-height:80px');
      const tag = add(group, 'font-weight:600', axis.tag);
      add(tag, ellipsis + 'font-weight:400;font-size:15px;color:#58595d', axis.name);
      const values = [axis.minValue, axis.defaultValue, axis.maxValue];
      const examples = values.map((value, i) => {
        const cell = add(group, 'min-width:0;padding-left:14px;overflow:hidden');
        add(cell, 'color:#58595d;font-size:15px;font-variant-numeric:tabular-nums', ['Min ', 'Default ', 'Max '][i] + value);
        return sample(cell, 'Page 26', 44, axis.tag, value);
      });
      // Keep width differences visible. Never shrink just the expanded face.
      const fit = Math.min(1, ...examples.map(el => el.clientWidth / Math.max(1, el.scrollWidth)));
      if (fit < 1) for (const el of examples) el.style.fontSize = 44 * fit + 'px';
    }
    if (axes.length > 3) add(grid, 'font-size:16px', 'See fonts.json for all ' + axes.length + ' axes');
  }
}

async function proofFonts(tab, browser, fonts, out, select) {
  await tab.call('CSS.enable');
  const loaded = new Map(), rows = [];
  const stop = browser.on(({ sessionId, method, params }) => {
    if (sessionId === tab.sessionId && method === 'CSS.fontsUpdated' && params.font)
      loaded.set(params.font.fontFamily, params.font);
  });
  try {
    for (const [i, file] of fonts.entries()) {
      const family = 'ProofFace' + i;
      await select(file);
      const ok = await tab.evaluate(loadFace, { family, type: file.type });
      const font = loaded.get(family);
      const axes = (font?.fontVariationAxes || []).filter(a => /^[A-Za-z0-9 ]{4}$/.test(a.tag))
        .map(a => ({ ...a, name: labelFor(a.name) }));
      rows.push({ family, name: labelFor(file.name), ok, title: labelFor(font?.platformFontFamily || ''), axes });
    }
  } finally { stop(); }
  await tab.evaluate(typeset, rows);
  const { root } = await tab.call('DOM.getDocument', { depth: 0 });
  for (const row of rows.filter(r => r.ok)) {
    const { nodeId } = await tab.call('DOM.querySelector', { nodeId: root.nodeId, selector: '#' + row.family });
    const usage = await tab.call('CSS.getPlatformFontsForNode', { nodeId });
    row.fallback = !usage.fonts.length || usage.fonts.some(font => !font.isCustomFont);
  }
  const height = await tab.evaluate(families => {
    for (const family of families) {
      const hint = document.createElement('div');
      hint.style.cssText = 'color:#aa2914;font-size:16px';
      hint.textContent = 'Fallback in this Latin sample';
      document.getElementById(family).after(hint);
    }
    return Math.ceil(document.body.getBoundingClientRect().height);
  }, rows.filter(r => r.fallback).map(r => r.family));
  const { data } = await tab.call('Page.captureScreenshot', { format: 'jpeg', quality: 92,
    captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1440, height, scale: 1 } });
  const result = rows.map(({ family, ...details }) => details);
  writeJson(path.join(out, 'fonts.json'), result);
  return { data, failed: rows.filter(r => !r.ok).length };
}

// An optional crop study, on a fresh offline tab. One human-selected rectangle
// in the original, in percent. Compare centered cover with CSS that keeps it in
// frame. If no offset works, reduce one frame dimension and show the free space.
async function studyCover({ name, type, keep, sizes }) {
  const img = new Image(), url = URL.createObjectURL(window.assetBlob('image/' + type));
  img.src = url;
  try { await img.decode(); } finally { URL.revokeObjectURL(url); }
  const iw = img.naturalWidth, ih = img.naturalHeight;
  const [l, t, r, b] = keep.map(v => v / 100);
  if (!iw || !ih) throw Error('Empty image');
  const board = document.createElement('canvas'), screen = document.createElement('canvas');
  const g = board.getContext('2d'), ctx = screen.getContext('2d', { willReadFrequently: true });
  const col = ([w, h]) => Math.round(400 * w / h);
  board.width = sizes.reduce((n, size) => n + col(size) + 18, 18);
  board.height = 950;
  g.fillStyle = '#181a1d';
  g.fillRect(0, 0, board.width, board.height);
  g.font = '500 16px system-ui';
  g.imageSmoothingQuality = 'high';
  const channel = Array.from({ length: 256 }, (_, i) => {
    const v = i / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  // Find a recurrent color inside the selected subject. Nearest-neighbor
  // sampling avoids blending across edges. Skip near-grays and flecks.
  function sampleInk() {
    screen.width = screen.height = 32;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, l * iw, t * ih, (r - l) * iw, (b - t) * ih, 0, 0, 32, 32);
    const { data } = ctx.getImageData(0, 0, 32, 32), bins = new Uint16Array(512);
    let best = 0, pair = null;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 255) continue;
      const red = data[i], green = data[i + 1], blue = data[i + 2];
      const count = ++bins[(red >> 5) * 64 + (green >> 5) * 8 + (blue >> 5)];
      const spread = Math.max(red, green, blue) - Math.min(red, green, blue);
      if (count < 5 || spread < 24 || count * spread ** 2 <= best) continue;
      best = count * spread ** 2;
      ctx.fillStyle = 'rgb(' + [red, green, blue] + ')';
      const ink = channel[red] * .2126 + channel[green] * .7152 + channel[blue] * .0722 > .179 ? '#000' : '#fff';
      pair = { fill: ctx.fillStyle, ink };
    }
    return pair;
  }
  const swatch = sampleInk();
  if (swatch) {
    g.fillStyle = swatch.fill;
    g.fillRect(18, 923, board.width - 36, 27);
    g.fillStyle = swatch.ink;
    g.fillText('Subject color   ' + swatch.fill + '    Aa   ' + swatch.ink + ' on solid fill', 30, 942);
  }
  // Reject transparency. Try solid black or white against every pixel of
  // a clear rectangle at this size. Recheck the rendered words separately.
  function space(w, h, [x1, y1, x2, y2]) {
    const letter = w < 600 ? .84 : w < h ? .52 : .36;
    const bw = Math.round(letter * w), bh = Math.round((w < h ? .16 : .22) * h);
    if (bw < 160 || bh < 80) return;
    let best;
    for (const fx of (w < 600 ? [.5] : [.5, .08, .92])) for (const fy of [.12, .5, .88]) {
      const x = Math.round((w - bw) * fx), y = Math.round((h - bh) * fy);
      if (x + bw > x1 - w * .03 && x < x2 + w * .03 && y + bh > y1 - h * .03 && y < y2 + h * .03) continue;
      const { data } = ctx.getImageData(x, y, bw, bh);
      let low = 1, high = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 255) { low = 0; high = 1; break; }
        const Y = channel[data[i]] * .2126 + channel[data[i + 1]] * .7152 + channel[data[i + 2]] * .0722;
        low = Math.min(low, Y);
        high = Math.max(high, Y);
        if (low < .175 && high > .184) break;
      }
      const black = (low + .05) / .05, white = 1.05 / (high + .05);
      const ratio = Math.max(black, white);
      if (ratio >= 4.5 && (!best || ratio > best.ratio))
        best = { ratio, ink: black >= white ? '#000' : '#fff', box: [x, y, bw, bh] };
    }
    return best;
  }
  let left = 18;
  function preview([vw, vh]) {
    const width = col([vw, vh]), scale = 400 / vh;
    function frame(w, h, px, py) {
      const z = Math.max(w / iw, h / ih), fw = z * iw, fh = z * ih;
      const x = (w - fw) * px / 100, y = (h - fh) * py / 100;
      screen.width = w;
      screen.height = h;
      ctx.drawImage(img, x, y, fw, fh);
      return [x + l * fw, y + t * fh, x + r * fw, y + b * fh];
    }
    function sample(y, rect, caption, text) {
      const [x1, y1, x2, y2] = rect;
      const w = screen.width, h = screen.height, dx = (vw - w) / 2, dy = (vh - h) / 2;
      g.fillStyle = '#fafafa';
      g.fillText(caption, left, y - 11, width);
      g.fillStyle = '#35383d';
      g.fillRect(left, y, width, 400);
      g.save();
      g.translate(left + dx * scale, y + dy * scale);
      g.scale(scale, scale);
      g.beginPath();
      g.rect(0, 0, w, h);
      g.clip();
      g.drawImage(screen, 0, 0);
      for (const [weight, color] of [[3, '#171717'], [1.5, '#ffdc50']]) {
        g.strokeStyle = color;
        g.lineWidth = weight / scale;
        g.strokeRect(x1, y1, x2 - x1, y2 - y1);
      }
      if (text) {
        const [x, y, bw, bh] = text.box;
        g.lineWidth = 1 / scale;
        g.strokeStyle = g.fillStyle = text.ink;
        g.setLineDash([4 / scale, 4 / scale]);
        g.strokeRect(x, y, bw, bh);
        g.font = '600 ' + bh * .63 + 'px system-ui';
        g.fillText('Aa', x + bw * .06, y + bh * .73, bw * .88);
      }
      g.restore();
    }
    const original = frame(vw, vh, 50, 50);
    const inside = ([x, y, right, bottom], w, h) => x >= -.01 && y >= -.01 && right <= w + .01 && bottom <= h + .01;
    const centerFits = inside(original, vw, vh);
    sample(47, original, vw + ' × ' + vh + (centerFits ? '   Center' : '   Center cuts'));
    const w = Math.max(1, Math.min(vw, Math.floor(vh * iw / ((b - t) * ih) + 1e-7)));
    const h = Math.max(1, Math.min(vh, Math.floor(vw * ih / ((r - l) * iw) + 1e-7)));
    const z = Math.max(w / iw, h / ih);
    const at = (full, size, low, high, fraction) => {
      if (full - size < 1e-7) return 50;
      const lo = Math.max(0, (high * full - size) / (full - size));
      const hi = Math.min(1, low * full / (full - size));
      const percent = 100 * (lo + (hi - lo) * fraction);
      const short = Math.round(percent * 100) / 100;
      return short >= lo * 100 && short <= hi * 100 ? short : Math.round(percent * 1e6) / 1e6;
    };
    let best;
    for (const f of [null, .5, .25, .75, 0, 1]) {
      const pos = f === null ? [50, 50] : [at(iw * z, w, l, r, f), at(ih * z, h, t, b, f)];
      const target = frame(w, h, ...pos);
      if (!inside(target, w, h)) continue;
      const words = space(w, h, target);
      if (!best || (words?.ratio || 0) > (best.words?.ratio || 0) + .25) best = { pos, words };
    }
    if (!best) throw Error('Use the whole image. No crop retains that region.');
    const { pos, words } = best;
    const objectPosition = pos.join('% ') + '%';
    sample(515, frame(w, h, ...pos), w + ' × ' + h + '   ' + (words ? words.ink : 'Text outside'), words);
    left += width + 18;
    return { viewport: [vw, vh], centerFits, frame: [w, h], objectPosition, title: words ? { ink: words.ink, xywh: words.box } : null };
  }
  const frames = sizes.map(preview);
  return { report: { name, pixels: [iw, ih], keep, swatch, frames }, jpg: board.toDataURL('image/jpeg', .94).split(',')[1] };
}

export async function proofAssets(tab, { images, films, fonts, omitted, cover }, out, browser, sizes) {
  await tab.call('Network.enable');
  await tab.call('Network.emulateNetworkConditions', {
    offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0
  });
  // Use native file handles in this isolated, offline blank document. This
  // avoids serializing up to 48 MiB as JavaScript strings through the pipe.
  await tab.call('DOM.enable');
  await tab.evaluate(() => {
    if (location.href !== 'about:blank' || document.body.childElementCount) throw Error('Expected a blank preview');
    const input = document.createElement('input');
    input.type = 'file';
    input.hidden = true;
    document.body.append(input);
    window.assetBlob = type => {
      const file = input.files[0];
      return file.slice(0, file.size, type);
    };
  });
  const { root } = await tab.call('DOM.getDocument', { depth: 0 });
  const { nodeId } = await tab.call('DOM.querySelector', { nodeId: root.nodeId, selector: 'input' });
  const select = ({ file }) => tab.call('DOM.setFileInputFiles', { nodeId, files: [file] });
  if (cover) {
    const { image, keep } = cover;
    await select(image);
    const { report, jpg } = await tab.evaluate(studyCover, {
      type: image.type, name: labelFor(image.name), keep, sizes
    });
    writeFile(path.join(out, 'cover.jpg'), Buffer.from(jpg, 'base64'));
    writeJson(path.join(out, 'cover.json'), report);
    console.log('Open ' + out.replaceAll('\\', '/') + '/cover.jpg and cover.json. Center above, suggested frames below. Yellow marks the subject. Check actual text.');
    return;
  }
  if (images.length || films.length) await tab.evaluate(init, { count: images.length, films: films.length });
  let failed = 0;
  for (const [i, image] of images.entries()) {
    const label = (i + 1) + '. ' + labelFor(image.name);
    await select(image);
    if (!await tab.evaluate(draw, { i, label, type: image.type })) failed++;
  }
  const clips = [];
  for (const [i, film] of films.entries()) {
    await select(film);
    clips.push(await tab.evaluate(drawFilm, { i, name: labelFor(film.name), type: film.type }));
  }
  if (clips.length) writeJson(path.join(out, 'films.json'), clips);
  const type = fonts.length ? await proofFonts(tab, browser, fonts, out, select) : null;
  const bytes = type?.data ?? await tab.evaluate(() => window.proof.canvas.toDataURL('image/jpeg', 0.92).split(',')[1]);
  const file = path.join(out, 'sources.jpg');
  writeFile(file, Buffer.from(bytes, 'base64'));
  const parts = [];
  if (images.length) parts.push((images.length - failed) + (images.length - failed === 1 ? ' image' : ' images'));
  if (clips.length) {
    const good = clips.filter(clip => clip.ok).length;
    parts.push(good + (good === 1 ? ' video' : ' videos') + ' (see films.json for times)');
    if (clips.some(c => c.darkOpening)) parts.push('near-black opening detected — check posters');
    failed += clips.length - good;
  }
  if (type) {
    const count = fonts.length - type.failed;
    parts.push(count + (count === 1 ? ' font' : ' fonts') + ' (see fonts.json for axes)');
    failed += type.failed;
  }
  console.log('Open ' + file.replaceAll('\\', '/') + ' — ' + parts.join(', ') +
    ', ' + failed + ' unreadable, ' + omitted + ' skipped.');
  if (failed) process.exitCode = 1;
}
