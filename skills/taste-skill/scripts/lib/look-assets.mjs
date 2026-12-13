// Optional proof sheet for supplied artwork and fonts. Only direct children of the named
// directory are considered. Files stay local and are decoded one at a time.
import fs from 'node:fs';
import path from 'node:path';
import { writeFile, writeJson } from './files.mjs';

const types = { jpg: 'jpeg', jpeg: 'jpeg', png: 'png', webp: 'webp', avif: 'avif', gif: 'gif', svg: 'svg+xml' };
const fontTypes = new Set(['ttf', 'otf', 'woff', 'woff2']);
const labelFor = s => s.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, ' ');
const maximum = 24;
const MiB = 1024 * 1024;

export function collectAssets(folder) {
  const root = path.resolve(folder);
  if (!fs.lstatSync(root).isDirectory()) throw Error('Name one local folder of images or fonts.');
  const images = [], fonts = [];
  let omitted = 0, bytes = 0;
  for (const name of fs.readdirSync(root).sort()) {
    const ext = path.extname(name).slice(1).toLowerCase();
    const font = fontTypes.has(ext);
    if (name.startsWith('.') || !(font || Object.hasOwn(types, ext))) continue;
    const file = path.join(root, name);
    if (images.length + fonts.length >= maximum) { omitted++; continue; }
    const stat = fs.lstatSync(file);
    if (!stat.isFile() || !stat.size || stat.size > 12 * MiB || stat.size + bytes > 48 * MiB) {
      omitted++;
      continue;
    }
    if (font) fonts.push({ name, file, type: ext });
    else images.push({ name, file, type: types[ext] });
    bytes += stat.size;
  }
  if (!images.length && !fonts.length) throw Error('No eligible images or fonts directly inside this folder. See --help for formats and sizes.');
  return { images, fonts, omitted };
}

// Run only in a fresh blank document. No navigation or HTML insertion. In
// particular, SVGs load through Image rather than becoming part of the DOM.
function init(count) {
  const canvas = document.createElement('canvas');
  const columns = count === 1 ? 1 : count <= 4 ? 2 : count <= 9 ? 3 : 4;
  const w = Math.round(1440 / columns), h = Math.min(780, Math.round(w * 0.83));
  canvas.width = columns * w;
  canvas.height = Math.ceil(count / columns) * (h + 48);
  const g = canvas.getContext('2d');
  g.fillStyle = '#ecece9';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.imageSmoothingQuality = 'high';
  window.proof = { canvas, columns, w, h, g };
}

async function draw({ i, src, label }) {
  const { columns, w, h, g } = window.proof;
  const left = (i % columns) * w, top = Math.floor(i / columns) * (h + 48);
  const img = new Image();
  img.src = src;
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

// Load the actual web font, including compressed WOFF2. Chromium already
// decodes this format, checks the file and reports supported variation axes.
// Blob URLs keep font bytes out of the protocol's font metadata.
async function loadFace({ family, data, type }) {
  const raw = atob(data);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: 'font/' + type }));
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

async function proofFonts(tab, browser, fonts, out) {
  await tab.call('DOM.enable');
  await tab.call('CSS.enable');
  const loaded = new Map(), rows = [];
  const stop = browser.on(({ sessionId, method, params }) => {
    if (sessionId === tab.sessionId && method === 'CSS.fontsUpdated' && params.font)
      loaded.set(params.font.fontFamily, params.font);
  });
  try {
    for (const [i, file] of fonts.entries()) {
      const family = 'ProofFace' + i;
      const data = fs.readFileSync(file.file).toString('base64');
      const ok = await tab.evaluate(loadFace, { family, data, type: file.type });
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

export async function proofAssets(tab, { images, fonts, omitted }, out, browser) {
  await tab.call('Network.enable');
  await tab.call('Network.emulateNetworkConditions', {
    offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0
  });
  if (images.length) await tab.evaluate(init, images.length);
  let failed = 0;
  for (const [i, image] of images.entries()) {
    const label = labelFor(image.name);
    const src = 'data:image/' + image.type + ';base64,' + fs.readFileSync(image.file).toString('base64');
    if (!await tab.evaluate(draw, { i, label, src })) failed++;
  }
  const type = fonts.length ? await proofFonts(tab, browser, fonts, out) : null;
  const bytes = type?.data ?? await tab.evaluate(() => window.proof.canvas.toDataURL('image/jpeg', 0.92).split(',')[1]);
  const file = path.join(out, 'sources.jpg');
  writeFile(file, Buffer.from(bytes, 'base64'));
  const parts = [];
  if (images.length) parts.push((images.length - failed) + (images.length - failed === 1 ? ' image' : ' images'));
  if (type) {
    const count = fonts.length - type.failed;
    parts.push(count + (count === 1 ? ' font' : ' fonts') + ' (see fonts.json for axes)');
    failed += type.failed;
  }
  console.log('Open ' + file.replaceAll('\\', '/') + ' — ' + parts.join(', ') +
    ', ' + failed + ' unreadable, ' + omitted + ' skipped.');
  if (failed) process.exitCode = 1;
}
