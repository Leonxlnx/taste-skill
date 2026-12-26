#!/usr/bin/env node
/*
  Use the colors of the material, ordered from the base to the highlight.
    node <skill>/scripts/gradient.mjs 121d21,046c74,66d8bf,faf8bf --shape fold --at low-left
    node <skill>/scripts/gradient.mjs 461f24,e66327,edbd8e,ffefca --shape sky --angle 6 --seed 19
  Use 2–6 comma-separated RGB hex colors, six digits each, no # needed.
  Or use --image photo.jpg instead of colors. Sample one trusted local
  JPEG, PNG, WebP or AVIF in offline Chrome. Only the colors survive.
  --sheet compares all shapes in sheet.png, desktop and phone side by side.
  To export one, replace --sheet with --shape NAME and keep the seed.
  --shape fold, sky, glass, fan, pleat, tide, veil, prism, rim, slice, satin,
  fiber, shade, loom, halo or screen. Default drawn locally.
  --angle 0–359 degrees clockwise. --focus x,y in percent fixes the center
  on both screens. By default it shifts to make room for the lettering.
  --at none (default), high-left, low-left, mid-left, high-right, mid-right,
  low-right, high-center or low-center. Reserves a flat area on both screens.
  --ink auto, dark or light. If needed, adjust the base shade inside this area.
  --grain 0–8 (default 0). --seed 0–4294967295. --large for higher resolution.
  --name short run name. --json prints the recipe and coordinates.
  Output in .taste-skill/gradient/<name>/ includes wide.png, phone.png,
  surface.css, gradient.json and an offline editor in index.html.
  Check the real type and artwork after resizing. Contrast applies only
  within the stated box. Only --image needs a browser.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { randomInt } from 'node:crypto';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { ensureDir, writeFile, writeJson } from './lib/files.mjs';
import { positions } from './lib/style-catalogue.mjs';
import * as engine from './lib/gradient-engine.mjs';
import { editor } from './lib/gradient-board.mjs';

function settings() {
  const keys = ['shape','angle','focus','seed','name','at','ink','grain','image'];
  const { positionals, values: v } = parseArgs({ allowPositionals: true, options: {
    ...Object.fromEntries(keys.map(k => [k,{ type:'string' }])),
    json: { type:'boolean' }, sheet: { type:'boolean' }, large: { type:'boolean' }
  } });
  const colors = positionals[0]?.toLowerCase().split(',').map(s => s.trim().replace(/^#/,''));
  if (v.sheet && (v.shape!==undefined||v.large)) throw Error('Use --sheet without --shape or --large.');
  if (v.image!==undefined) {
    if (!v.image || positionals.length) throw Error('Use --image instead of a color list.');
  } else if (positionals.length !== 1 || colors.length < 2 || colors.length > 6 ||
      !colors.every(c => /^[0-9a-f]{6}$/.test(c)) || new Set(colors).size<2)
    throw Error('Use two to six colors such as 204038,55b193,ffe5b8. See --help.');
  const num = (key,n,max) => {
    if (n === undefined) return 0;
    if (!/^\d+$/.test(n) || +n>max) throw Error('Give --'+key+' a whole number between 0 and '+max+'.');
    return +n;
  };
  const seed = v.seed === undefined ? randomInt(2**32) : num('seed',v.seed,2**32-1);
  const shape = v.shape ?? engine.forms[seed % engine.forms.length];
  const at = v.at ?? 'none', ink = v.ink ?? 'auto';
  const focus = v.focus?.split(',').map(n=>num('focus',n,100)) ?? null;
  if (!engine.forms.includes(shape)) throw Error('Choose a shape from --help.');
  if (focus && focus.length!==2) throw Error('Use --focus x,y in percent.');
  if (at!=='none' && !Object.hasOwn(positions,at)) throw Error('Choose a text position from --help.');
  if (!['auto','light','dark'].includes(ink) || (at==='none' && ink!=='auto'))
    throw Error('Use --at for a reserved area, then --ink light or dark.');
  const name = v.name ?? 'study';
  if (!/^[a-z0-9][a-z0-9_-]{0,47}$/i.test(name)) throw Error('Give --name a short plain folder name.');
  const recipe = { colors, shape, seed, angle:num('angle',v.angle,359),
    grain:num('grain',v.grain,8), focus, at, ink };
  return { recipe, image:v.image, sheet:v.sheet, out:join('.taste-skill','gradient',name), json:v.json, sizes:v.large ?
    {wide:[2560,1600],phone:[1170,2532]} : {wide:[1440,900],phone:[780,1688]} };
}

// Opaque 8-bit sRGB. Predict each byte from its left neighbor to keep smooth
// fields small. The HTML editor uses the browser's own encoder on demand.
function png({width,height,bytes}) {
  const u32 = n => { const b=Buffer.alloc(4); b.writeUInt32BE(n); return b; };
  const chunk = (id, data=Buffer.alloc(0)) => {
    const body = Buffer.concat([Buffer.from(id),data]);
    return Buffer.concat([u32(data.length),body,u32(crc32(body))]);
  };
  const rows = Buffer.alloc((1+3*width)*height);
  let p=0, i=0;
  for (let y=0;y<height;y++) {
    rows[p++] = 1;
    for (let x=0;x<width;x++,i+=4)
      for (let c=0;c<3;c++) rows[p++] = bytes[i+c] - (x ? bytes[i+c-4] : 0);
  }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([u32(width),u32(height),Buffer.from([8,2,0,0,0])])),
    chunk('sRGB',Buffer.from([0])), chunk('IDAT',deflateSync(rows,{level:4})), chunk('IEND')
  ]);
}

async function run({recipe, image, sheet, out, sizes, json}) {
  if(image||sheet){
    const {pictureStops,contactSheet}=await import('./lib/lens-sheet.mjs');
    if(image)recipe.colors=await pictureStops(image,recipe.ink);
    if(sheet){
      const {image:preview,report}=contactSheet(engine,recipe);
      ensureDir(out);
      writeFile(join(out,'sheet.png'),png(preview));
      writeJson(join(out,'sheet.json'),report);
      if(json)return console.log(JSON.stringify(report));
      console.log(out.replaceAll('\\','/')+'/sheet.png · '+recipe.colors.join(',')+' · seed '+recipe.seed);
      for(const row of report.order)console.log(row.join(' · '));
      return;
    }
  }
  ensureDir(out);
  const report = { format:'taste-gradient/1', recipe, views:{} };
  for (const [view, dimensions] of Object.entries(sizes)) {
    const field = engine.paint(recipe,...dimensions);
    const { width, height, focus, safe } = field;
    const data = png(field);
    writeFile(join(out,view+'.png'),data);
    report.views[view] = {width,height,focus,safe,bytes:data.length};
  }
  writeFile(join(out,'surface.css'),engine.surfaceCSS(recipe));
  writeFile(join(out,'index.html'),editor(engine,recipe,sizes,Object.keys(positions)));
  writeJson(join(out,'gradient.json'),report);
  if (json) return console.log(JSON.stringify(report));
  console.log(recipe.shape+' · seed '+recipe.seed+'. Open '+out.replaceAll('\\','/')+'/index.html.');
  for (const [view,{width,height,safe}] of Object.entries(report.views))
    console.log(view+'.png '+width+'×'+height+(safe?
      ' · '+safe.ink+' at '+safe.rect.join(',')+'% (left, top, right, bottom) · '+safe.contrast+':1':''));
}

try { await run(settings()); }
catch (err) {
  console.error('gradient: ' + (err.code?.startsWith('ERR_PARSE_ARGS') ? 'Check --help for supported flags.' : err.message));
  process.exitCode = 1;
}
