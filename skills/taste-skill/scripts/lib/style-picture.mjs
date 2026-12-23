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
  // A coarse tie-breaker for reordered shortlists. Never store the size,
  // filename, path or any picture bytes in style history.
  return { file, mime, bin: 1 + stat.size % 251 };
}

// Check signatures before giving bytes to a decoder, here and in the editor.
export function isStill(bytes, mime) {
  const match=(offset,...codes)=>codes.every((b,i)=>bytes[offset+i]===b);
  return (mime === 'jpeg' && match(0,255,216)) ||
    (mime === 'png' && match(0,137,80,78,71,13,10,26,10)) ||
    (mime === 'webp' && match(0,82,73,70,70) && match(8,87,69,66,80)) ||
    (mime === 'avif' && match(4,102,116,121,112));
}

function data(name) {
  const { file, mime } = picture(name);
  const bytes = readFileSync(file);
  if (!isStill(bytes,mime)) throw Error('Check the format of the picture.');
  return 'data:image/' + mime + ';base64,' + bytes.toString('base64');
}

// Strip source metadata. Use the same decoded still for the report and the board.
export async function preview(uri) {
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

// The first preview always belongs to the selected lead. For multi-print
// layouts, fill the remaining places in input order. Decode each file once.
export const printCount = id => ({proofs:4,'shelf-life':4,catalogue:4,sampler:4,foldout:2}[id] || 1);

export function proofPhotos(picks, images, files, read) {
  const known = new Map(picks.map(({lead=1}, i) => [lead, images[i].still]));
  return async ({id, lead=1}, fragment, limit) => {
    if (!limit && !fragment.includes('class="work"')) return;
    const n = limit ?? (['pinboard','edition'].includes(id) ? 4 : id==='dispatch' ? 3 :
      Math.min(4, printCount(id) + Number(fragment.includes('class="other"') && id!=='sampler')));
    const order = [lead,...files.map((_,i)=>i+1).filter(i=>i!==lead)].slice(0,n);
    const photos = [];
    for (const i of order) {
      if (!known.has(i)) known.set(i,(await read(files[i-1])).src);
      photos.push(known.get(i));
    }
    return photos;
  };
}

export async function pictureLab(use) {
  // This blank tab only decodes stills and paints 2D canvases. Starting a
  // fallback GL device can stall even image.decode() on a busy machine.
  const browser = startChrome({ args: [
    '--mute-audio', '--disable-gpu', '--disable-software-rasterizer',
    '--disable-webgl', '--disable-extensions', '--disable-background-networking'
  ] });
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
