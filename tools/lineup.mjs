#!/usr/bin/env node
// Compare several completed looks, including projects in separate folders.
// Keep the browser page independent of the source tree and of the original sites.
import { readFileSync, lstatSync } from 'node:fs';
import { writeFile } from '../skills/taste-skill/scripts/lib/files.mjs';
import { compareLayouts } from '../skills/taste-skill/scripts/lib/look-report.mjs';

const help = [
  'node tools/lineup.mjs [--screens | --pages] first/report.json second/report.json [more reports]',
  'Compare 2 to 26 trusted local look reports. Order sets the letters A to Z.',
  'Use the same viewport sizes. Open .taste-skill/lineup.html offline.',
  'By default only measurements, comparisons and letters go into the page.',
  '--screens reads the matching JPEGs beside each trusted report in a blank local',
  'browser tab and includes smaller copies. Keep the resulting page private.',
  '--pages also includes the page.jpg strips from --full reports, including the end.'
].join('\n');

const label = i => String.fromCharCode(65 + i);
function read(file, index, screens, pages) {
  const fail = () => { throw Error('Expected a local look report under 2 MB for ' + label(index) + '.'); };
  let report;
  try {
    const stat = lstatSync(file);
    if (!stat.isFile() || stat.size > 2e6 || !file.endsWith('.json')) fail();
    report = JSON.parse(readFileSync(file, 'utf8'));
  } catch { fail(); }
  if (report?.format !== 'taste-look/1' || !Array.isArray(report.views) ||
      !report.views.length || report.views.length > 40) fail();

  // An allowlist matters here. Reports can include form values and instructions
  // from the page. Shape fields can also be malformed, even on a trusted disk.
  if(pages&&report.page!=='page.jpg')fail();
  const numbers = (a, max, length, min = 0) => Array.isArray(a) && a.length === length &&
    a.every(n => Number.isSafeInteger(n) && n >= min && n <= max);
  const box = a => numbers(a, 100000, 4, -100000) && a[2] > 0 && a[3] > 0 ? a : null;
  const seen = new Set();
  return report.views.map(v => {
    const { width, height, shape: a } = v || {};
    const key = width + 'x' + height;
    if (!numbers([width, height], 1920, 2, 280) || seen.has(key) || !a || typeof a !== 'object' || Array.isArray(a)) fail();
    seen.add(key);
    const shape = { heading: box(a.heading), media: box(a.media), action: box(a.action) };
    for (const k of ['question', 'numbered']) if (a[k] === true) shape[k] = true;
    if (Number.isInteger(a.accent) && a.accent >= 0 && a.accent < 12) shape.accent = a.accent;
    if (numbers(a.tones, 32, 24)) shape.tones = a.tones;
    if (numbers(a.type, 4096, 4, -1000) && a.type[0] > 0 && a.type[1] > 0 && a.type[1] <= 1000 && a.type[2] >= 0)
      shape.type = a.type;
    if (numbers(a.fill, 255, 3)) shape.fill = a.fill;
    if (Array.isArray(a.menu) && a.menu.length >= 1 && a.menu.length <= 12 && a.menu.every(box)) shape.menu = a.menu;
    if (Array.isArray(a.spread) && a.spread.length >= 2 && a.spread.length <= 5 && a.spread.every(box)) shape.spread = a.spread;
    if (Array.isArray(a.rhythm) && a.rhythm.length <= 6 && numbers(a.rhythm, 100000, a.rhythm.length)) shape.rhythm = a.rhythm;
    const view={width,height,shape,...(screens&&{image:v.image})};
    if(pages&&v.frames!==undefined){
      if(!Array.isArray(v.frames)||!v.frames.length||v.frames.length>100||v.frames[0]!==0||
        !numbers(v.frames,1e7,v.frames.length)||v.frames.some((n,k)=>k&&n<v.frames[k-1]))fail();
      view.frames=v.frames;
    }
    return view;
  });
}

// Count strong hues only. Group nearby colors across lightness differences.
// Neutral buttons, transparent controls and image fills give no evidence.
function hue([r,g,b]) {
  const high = Math.max(r,g,b), d = high - Math.min(r,g,b);
  if (d < 62 || d / high < .42) return;
  const h = high === r ? (g-b)/d : high === g ? 2+(b-r)/d : 4+(r-g)/d;
  return ['red','orange','yellow','lime','green','mint','cyan','sky blue','blue','violet','magenta','pink'][Math.round(2*h+12)%12];
}

// A group can repeat a navigation row or a reading order while every pair
// looks different. Keep these observations separate from duplicate warnings.
// The same arrangement often makes sense within a single product.
// A corner caption next to a centered exhibit, a small object and a
// staggered gallery have different reading orders from a two-column split.
function facing(h,m,spread) {
  if (!m || m[2]<25 || m[3]<50 || Math.abs(m[0]+m[2]/2-50)<8) return false;
  const overlap=Math.min(h[1]+h[3],m[1]+m[3])-Math.max(h[1],m[1]);
  if (overlap<.7*h[3] || !(h[0]+h[2]<=m[0]+3 || m[0]+m[2]<=h[0]+3)) return false;
  return !spread?.some(([l,t,w,b])=>t<h[1] && t+b<=h[1]+4 &&
    Math.min(l+w,h[0]+h[2])-Math.max(l,h[0])>=.4*Math.min(w,h[2]));
}

function scenePosition(h,m) {
  if (!m || m[2]<83 || m[3]<65 || m[1]>=16 || m[1]+m[3]<70) return;
  const x=h[0]+h[2]/2,y=h[1]+h[3]/2;
  if (x<m[0] || x>m[0]+m[2] || y<m[1] || y>m[1]+m[3] || y>96) return;
  const col=x<37?'left':x>63?'right':'center';
  const row=y<34?'upper':y>66?'lower':'middle';
  return row==='middle'&&col==='center'?'center':row+' '+col;
}

function recurring(reports) {
  const groups = new Map(), sizes = new Map();
  for (const [i, views] of reports.entries()) for (const { width, height, shape } of views) {
    const key = width + '×' + height;
    sizes.set(key, (sizes.get(key) || 0) + 1);
    const add = what => {
      const bucket = key + ' ' + what;
      if (!groups.has(bucket)) groups.set(bucket, { size: key, what, pages: [] });
      groups.get(bucket).pages.push(i);
    };
    const { heading: h, media: m, action: a, menu } = shape;
    if(shape.strokes)add('Fine diagonal patterns recur. Compare the artwork at full size. Textures in photographs can also register.');
    if (shape.type && h) {
      const [size,,leading,tracking] = shape.type;
      if (size >= .078 * width && size >= 48 && leading && leading < 100 && tracking <= -28)
        add('Large headings repeat tight spacing and short line heights. Compare a quieter title at the same width.');
    }
    const color = shape.fill && hue(shape.fill);
    if (color) add('Several openings use a solid ' + color + ' control. Check if the work itself could open directly.');
    if (menu?.length >= 3) {
      const row = [...menu].sort((a, b) => a[0] - b[0]);
      const centers = row.map(([, y, , h]) => y + h / 2);
      if (Math.max(...centers) <= 14 && Math.max(...centers) - Math.min(...centers) <= 3 &&
          row[0][0] <= 12 && row.at(-1)[0] + row.at(-1)[2] >= 88 &&
          row[1][0] - row[0][0] - row[0][2] >= 24)
        add('A single link or control at the top left faces a group on the right.');
    }
    if (!h || h[3] < 6 || h[0] < -4 || h[1] < -4 || h[1] > 94) continue;
    const placement=scenePosition(h,m);
    if (placement) add('A title at the '+placement+' sits over a large picture.');
    else if (m && h[2] >= 38 && m[2] >= 70 && m[3] >= 25 && m[1] < 65 &&
             h[1] + h[3] <= m[1] + 2 && h[1] < 28)
      add('A wide picture follows a title near the top.');
    else if (width>=740 && facing(h,m,shape.spread))
      add('A title and tall picture face each other, even when the sides change.');
    if (a && h[1] < 43 && a[1] >= h[1] + h[3] && a[1] < h[1] + h[3] + 24 &&
        a[0] < 17 && Math.abs(a[0] - h[0]) < 5 && a[2] >= 7 && a[2] <= 80 && a[3] >= 3 && a[3] <= 13)
      add('An action sits just under the title on the same left edge.');
  }
  return [...groups.values()].filter(g => g.pages.length >= Math.max(3, sizes.get(g.size) * .6))
    .sort((a, b) => b.pages.length - a.pages.length);
}

async function run(files) {
  if (files.length === 1 && files[0] === '--help') return console.log(help);
  const pages=files[0]==='--pages',screens=pages||files[0]==='--screens';
  if(screens)files=files.slice(1);
  if (files.length < 2 || files.length > 26) throw Error(help);
  const reports = files.map((file,i)=>read(file,i,screens,pages));
  const pairs = [];
  for (let i = 0; i < reports.length; i++) {
    for (let j = i + 1; j < reports.length; j++) {
      const both = reports[i].some(v => reports[j].some(b => b.width === v.width && b.height === v.height));
      if (!both) continue;
      const result = compareLayouts(reports[i], reports[j]);
      pairs.push({ i, j, ...result });
    }
  }
  if (!pairs.length) throw Error('The reports share no viewport sizes. Run look with the same sizes and try again.');
  const used = new Set(pairs.flatMap(p => [p.i, p.j]));
  const missing = reports.map((_, i) => label(i)).filter((_, i) => !used.has(i));
  if (missing.length) throw Error('No matching viewport for ' + missing.join(', ') + '. Run look with the same sizes.');
  if (screens) {
    const {pictures}=await import('./lineup-screens.mjs');
    await pictures(reports,files,pairs,pages);
    console.log('Private review includes reduced copies of the opening screenshots.'+(pages?' Includes full-page strips.':''));
  }
  pairs.sort((a, b) => b.inspect - a.inspect || Number(!!b.reason) - Number(!!a.reason) || b.matches.length - a.matches.length);
  const patterns = recurring(reports);
  const data = JSON.stringify({ reports, pairs, patterns }).replaceAll('<', '\\u003c');
  const template = readFileSync(new URL('./lineup.html', import.meta.url), 'utf8');
  const out = '.taste-skill/lineup.html';
  writeFile(out, template.replace('<!--measurements-->', () => data));
  const review = pairs.filter(p => p.inspect);
  console.log(reports.length + ' reports, ' + pairs.length + ' comparable pairs. Open ' + out + '.');
  for (const p of patterns.slice(0, 8))
    console.log('REPEATED ' + p.size + ' ' + p.pages.map(label).join(', ') + '  ' + p.what);
  for (const p of review.slice(0, 8))
    console.log('REVIEW ' + label(p.i) + ' and ' + label(p.j) + '  ' +
      (p.reason || p.matches.map(m => m.width + 'px ' + m.features.join(', ')).join(' / ')));
  if (review.length > 8) console.log('Review ' + (review.length - 8) + ' more in the page.');
}
try { await run(process.argv.slice(2)); }
catch (error) { console.error(error.message); process.exitCode = 1; }
