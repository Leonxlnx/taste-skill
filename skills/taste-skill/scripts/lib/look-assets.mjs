// Optional proof sheet for supplied artwork. Only direct children of the named
// directory are considered. Files stay local and are decoded one at a time.
import fs from 'node:fs';
import path from 'node:path';
import { writeFile } from './files.mjs';

const types = { jpg: 'jpeg', jpeg: 'jpeg', png: 'png', webp: 'webp', avif: 'avif', gif: 'gif', svg: 'svg+xml' };
const maximum = 24;
const MiB = 1024 * 1024;

export function collectAssets(folder) {
  const root = path.resolve(folder);
  if (!fs.lstatSync(root).isDirectory()) throw Error('Name one local folder of images.');
  const images = [];
  let omitted = 0, bytes = 0;
  for (const name of fs.readdirSync(root).sort()) {
    const ext = path.extname(name).slice(1).toLowerCase();
    if (name.startsWith('.') || !Object.hasOwn(types, ext)) continue;
    const file = path.join(root, name);
    if (images.length >= maximum) { omitted++; continue; }
    const stat = fs.lstatSync(file);
    if (!stat.isFile() || !stat.size || stat.size > 12 * MiB || stat.size + bytes > 48 * MiB) {
      omitted++;
      continue;
    }
    images.push({ name, file, type: types[ext] });
    bytes += stat.size;
  }
  if (!images.length) throw Error('No eligible images directly inside this folder. See --help for formats and sizes.');
  return { images, omitted };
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

export async function proofAssets(tab, { images, omitted }, out) {
  await tab.call('Network.enable');
  await tab.call('Network.emulateNetworkConditions', {
    offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0
  });
  await tab.evaluate(init, images.length);
  let failed = 0;
  for (const [i, image] of images.entries()) {
    const label = image.name.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g, ' ');
    const src = 'data:image/' + image.type + ';base64,' + fs.readFileSync(image.file).toString('base64');
    if (!await tab.evaluate(draw, { i, label, src })) failed++;
  }
  const bytes = await tab.evaluate(() => window.proof.canvas.toDataURL('image/jpeg', 0.92).split(',')[1]);
  const file = path.join(out, 'sources.jpg');
  writeFile(file, Buffer.from(bytes, 'base64'));
  console.log('Open ' + file.replaceAll('\\', '/') + ' — ' + (images.length - failed) +
    ' images, ' + failed + ' unreadable, ' + omitted + ' skipped.');
  if (failed) process.exitCode = 1;
}
