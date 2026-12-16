#!/usr/bin/env node
/*
  Test real lettering against a local photograph. Node 22+ and Chrome, Edge or Chromium.
    node <skill>/scripts/layout.mjs hill.webp --keep 42,20,56,82 --title "Field work"
    node <skill>/scripts/layout.mjs hill.webp --keep 42,20,56,82 --title "Field work" --line "Alpine photography" --menu "Index,About" --action "Browse prints" --font figtree --at low-left,low-right,mid-left

  Give left,top,right,bottom as percentages of the original. Repeat --keep for
  up to four areas to protect. --keep 0,0,100,100 preserves the whole picture.
  One trusted JPEG, PNG, WebP or AVIF up to 12 MiB. Keep sensitive text off the command line.
  --title up to 64 characters, --line 70, --action 26, --menu up to three short labels.
  --at one or more positions from style.mjs (default all eight)
  --font system, figtree, public-sans, instrument-sans or familjen-grotesk
  --weight 300–900 (400–700 for Instrument Sans and Familjen Grotesk), default 600. --scale .65 to 1.4 adjusts the title.
  Bundled faces cover Latin.
  --name short run name. --json prints the placement report.
  Open .taste-skill/layout/<name>/pairs.jpg and index.html. The board contains
  a preview copy of your picture. layout.json uses CSS pixels from the top left.
  Recheck contrast and the real headings between the four sampled sizes.
*/
import './lib/help.mjs';
import { lstatSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { startChrome, openTab } from './lib/browser.mjs';
import { ensureDir, writeFile, writeJson } from './lib/files.mjs';
import { font as bundled } from './lib/style-type.mjs';
import { positions } from './lib/style-catalogue.mjs';
import { makeStudy } from './lib/layout-engine.mjs';
import { board } from './lib/layout-board.mjs';

function options() {
  const keys = ['title', 'line', 'action', 'menu', 'weight', 'font', 'name', 'at', 'scale'];
  const { positionals, values: v } = parseArgs({ allowPositionals: true, options: {
    ...Object.fromEntries(keys.map(k => [k, { type: 'string' }])),
    keep: { type: 'string', multiple: true }, json: { type: 'boolean' }
  } });
  if (positionals.length !== 1 || !positionals[0] || /^[/\\]{2}/.test(positionals[0]))
    throw Error('Name one local picture. See --help.');
  const file = resolve(positionals[0]);
  const mime = new Map([['jpg', 'jpeg'], ['jpeg', 'jpeg'], ['webp', 'webp'], ['avif', 'avif'], ['png', 'png']])
    .get(extname(file).slice(1).toLowerCase());
  const stat = lstatSync(file, { throwIfNoEntry: false });
  if (!mime || !stat?.isFile() || !stat.size || stat.size > 12 * 2 ** 20)
    throw Error('Use a regular JPEG, PNG, WebP or AVIF file up to 12 MiB.');
  const font = v.font ?? 'system';
  const weight = Number(v.weight ?? 600), scale = Number(v.scale ?? 1);
  if (!(scale >= .65 && scale <= 1.4)) throw Error('Use --scale between .65 and 1.4.');
  const face = bundled('assets/fonts/' + font);
  if (font !== 'system' && !face)
    throw Error('See --help for bundled fonts.');
  if (!Number.isInteger(weight) || weight < 300 || weight > 900) throw Error('Choose a weight from 300 to 900.');
  if (face && (weight < face.min || weight > face.max))
    throw Error(`This face supports weights from ${face.min} to ${face.max}.`);
  if (!v.keep?.length || v.keep.length > 4) throw Error('Mark one to four important areas with --keep. See --help.');
  const keep = v.keep.map(value => {
    const parts = value.split(',');
    const [l, t, r, b] = parts.map(Number);
    if (parts.length !== 4 || parts.some(p => !/^\d{1,3}(?:\.\d{1,3})?$/.test(p)) ||
        l >= r || r > 100 || t >= b || b > 100 || r - l < .1 || b - t < .1)
      throw Error('Use --keep left,top,right,bottom as percentages, for example --keep 5,0,52,84.');
    return [l, t, r, b];
  });
  const clean = s => (s || '').replace(/[\x00-\x20\x7f\u202a-\u202e\u2066-\u2069]+/g, ' ').trim();
  const title = clean(v.title), line = clean(v.line), action = clean(v.action);
  const menu = v.menu === undefined ? [] : v.menu.split(',').map(clean);
  if (!title || title.length > 64 || line.length > 70 || action.length > 26 ||
      menu.length > 3 || menu.some(s => !s || s.length > 22)) throw Error('Use a short title, line, action and up to three links. See --help.');
  const at = v.at === undefined ? Object.keys(positions) : v.at.split(',').map(clean);
  if (new Set(at).size !== at.length || at.some(p => !Object.hasOwn(positions, p)))
    throw Error('Choose different positions from ' + Object.keys(positions).join(', ') + '.');
  const name = v.name ?? 'study';
  if (!/^[a-z0-9][a-z0-9_-]{0,47}$/i.test(name)) throw Error('Give --name a short plain folder name.');
  return { file, mime, json: v.json, out: join('.taste-skill', 'layout', name),
    input: { title, line, menu, action, keep, at, font, weight, scale } };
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

async function run({ file, mime, json, out, input }) {
  ensureDir(out);
  const font = f => readFileSync(new URL('../assets/fonts/' + input.font + '/' + f, import.meta.url));
  const face = input.font === 'system' ? null : 'data:font/woff2;base64,' + font('latin.woff2').toString('base64');
  const bytes = readFileSync(file);
  const raster = (mime === 'jpeg' && bytes[0] === 255 && bytes[1] === 216) ||
    (mime === 'png' && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') ||
    (mime === 'webp' && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') ||
    (mime === 'avif' && bytes.toString('ascii', 4, 8) === 'ftyp');
  if (!raster) throw Error('Check the format of the picture.');
  const browser = startChrome({ args: ['--disable-gpu', '--disable-webgl', '--disable-extensions', '--disable-background-networking'] });
  try {
    await browser.ready;
    const tab = await openTab(browser);
    await tab.call('Network.enable');
    await tab.call('Network.emulateNetworkConditions', {
      offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0
    });
    const still = await tab.evaluate(preview, 'data:image/' + mime + ';base64,' + bytes.toString('base64'));
    if (!still?.src) throw Error('Use a readable image up to 50 megapixels.');
    const config = { src: still.src, face, input };
    let result;
    try { result = await tab.evaluate(makeStudy, { ...config, serialize: true }); }
    catch (err) {
      if (!err.message.includes('Measurement failed')) throw err;
      throw Error('Could not fit the study. Try a shorter title, line or menu.');
    }
    const { jpg, studies, native } = result;
    const report = { format: 'taste-layout/1', original: still.original, native, input, studies };
    const html = board(makeStudy, { ...config, ready: studies, original: still.original }, face && font('OFL.txt').toString('utf8'));
    writeFile(join(out, 'pairs.jpg'), Buffer.from(jpg, 'base64'));
    writeJson(join(out, 'layout.json'), report);
    writeFile(join(out, 'index.html'), html);
    if (json) console.log(JSON.stringify(report));
    else console.log('Open ' + out.replaceAll('\\', '/') + '/pairs.jpg and index.html. ' +
      'Four sizes per composition in layout.json. Inspect the final type in the actual page.');
  } finally { await browser.close(); }
}

try { await run(options()); }
catch (err) {
  console.error('layout: ' + (err.code?.startsWith('ERR_PARSE_ARGS') ? 'Check --help for supported flags.' : err.message));
  process.exitCode = 1;
}
