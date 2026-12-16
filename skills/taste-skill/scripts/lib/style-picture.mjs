// Trusted stills only. Run on a blank offline tab. No project server or app code.
import './help.mjs';
import { lstatSync, readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { startChrome, openTab } from './browser.mjs';

export function picture(name) {
  if (typeof name !== 'string' || !name || name.includes('://') || /^[/\\]{2}/.test(name))
    throw Error('Name one local picture. See --help.');
  const file = resolve(name);
  const mime = new Map([['jpg', 'jpeg'], ['jpeg', 'jpeg'], ['webp', 'webp'], ['avif', 'avif'], ['png', 'png']])
    .get(extname(file).slice(1).toLowerCase());
  const stat = lstatSync(file, { throwIfNoEntry: false });
  if (!mime || !stat?.isFile() || !stat.size || stat.size > 12 * 2 ** 20)
    throw Error('Use a regular JPEG, PNG, WebP or AVIF file up to 12 MiB.');
  return { file, mime };
}

function data(name) {
  const { file, mime } = picture(name);
  const bytes = readFileSync(file);
  const raster = (mime === 'jpeg' && bytes[0] === 255 && bytes[1] === 216) ||
    (mime === 'png' && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') ||
    (mime === 'webp' && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') ||
    (mime === 'avif' && bytes.toString('ascii', 4, 8) === 'ftyp');
  if (!raster) throw Error('Check the format of the picture.');
  return 'data:image/' + mime + ';base64,' + bytes.toString('base64');
}

// Strip source metadata. Use the same decoded still for the report and the board.
async function preview(uri) {
  const image = new Image();
  image.src = uri;
  try { await image.decode(); } catch { return; }
  const w = image.naturalWidth, h = image.naturalHeight;
  if (!w || !h || w * h > 50e6) return;
  const scale = Math.min(1, 2000 / Math.max(w, h));
  const el = document.createElement('canvas');
  el.width = Math.max(1, Math.round(w * scale));
  el.height = Math.max(1, Math.round(h * scale));
  const ctx = el.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, el.width, el.height);
  return { src: el.toDataURL('image/webp', .96), original: [w, h] };
}

export async function pictureLab(use) {
  const browser = startChrome({ args: ['--disable-gpu', '--disable-webgl', '--disable-extensions', '--disable-background-networking'] });
  try {
    await browser.ready;
    const tab = await openTab(browser);
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions', {
      offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0
    });
    const read = async file => {
      const still = await tab.evaluate(preview, data(file));
      if (!still?.src) throw Error('Use a readable image up to 50 megapixels.');
      return still;
    };
    return await use(tab, read);
  } finally { await browser.close(); }
}
