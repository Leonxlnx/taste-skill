// node tests/field/type-spacing.mjs
// Measure the bundled fonts in one blank browser tab. No project, server or network.
// This estimates where pairs touch at display sizes. Inspect real titles at their
// final size too. Rasterization, shaping, ligatures and language all affect fit.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { direct } from '../../skills/taste-skill/scripts/direct.mjs';
import { CPU_GL, startChrome } from '../../skills/taste-skill/scripts/lib/browser.mjs';

const sample = [
  'Common Beat Walk In Pairs Open Air Dance & music identities. Köln im südlichen Rheinland.',
  'Eine Werkstatt für Möbel, Muster und Zeit. A day in the life of letters. A closer look at the printing house.',
  'A different direction. Words in the right place. Soft type, big ideas. Smaller, quieter, quicker.',
  'Lately and today. Your search results. The difference between products. Mastering rhythm without losing your place.',
  'Design for movement. Zeit für einen Tapetenwechsel. Das schwächste Glied.',
  'KUNST FREI PLATZ LONDON COMMON BEAT OPEN AIR BÜCHER WIEN PROJEKTE COSMOS 1248 100 9675 2350'
].join(' ');

const families = new Map();
for (let series = 1; series <= 12; series++) {
  const { type } = direct('portfolio', 'Studio', { type: true, seed: 1, series });
  const [, weight, gap] = type.note.match(/^Title weight (\d+), menu \d+\. Try (-[\d.]+)em/);
  assert.match(type.folder, /^assets\/fonts\/[a-z-]+$/);
  const family = families.get(type.folder) || { name: type.family, sizes: [] };
  family.sizes.push([Number(weight), Number(gap)]);
  families.set(type.folder, family);
}
assert.equal(families.size, 4);

// Run on the browser side. Use the actual pair advance to preserve kerning.
// A row contributes only if both letters have visible ink on that scanline.
async function measure(name, file, sizes, sample) {
  const font = new FontFace(name, 'url(data:font/woff2;base64,' + file + ')', { weight: '100 900' });
  await font.load();
  document.fonts.add(font);
  const canvas = document.createElement('canvas'), em = 192;
  canvas.width = 320;
  canvas.height = 274;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  return sizes.map(([weight, track]) => {
    g.font = weight + ' ' + em + 'px "' + name + '"';
    g.fontKerning = 'normal';
    const cache = new Map();
    function glyph(ch) {
      if (cache.has(ch)) return cache.get(ch);
      const { width, height } = canvas;
      g.clearRect(0, 0, width, height);
      g.fillText(ch, 60, 204);
      const pixels = g.getImageData(0, 0, width, height).data;
      const bounds = [];
      for (let y = 0; y < height; y++) {
        let start = Infinity, end = -Infinity;
        for (let x = 0; x < width; x++) {
          if (pixels[4 * (y * width + x) + 3] < 96) continue;
          start = Math.min(start, x);
          end = Math.max(end, x + 1);
        }
        bounds.push([start, end]);
      }
      const result = { bounds, advance: g.measureText(ch).width };
      cache.set(ch, result);
      return result;
    }
    const gaps = new Map();
    for (const word of sample.match(/[\p{Letter}0-9]+/gu)) {
      for (let i = 1; i < word.length; i++) {
        const pair = word.slice(i - 1, i + 1);
        if (gaps.has(pair) || /^(ff|fi|fl)$/.test(pair)) continue;
        const left = glyph(pair[0]), right = glyph(pair[1]);
        const offset = g.measureText(pair).width - right.advance;
        const clearance = Math.min(...left.bounds.map(([, end], n) => offset + right.bounds[n][0] - end));
        if (Number.isFinite(clearance)) gaps.set(pair, clearance / em);
      }
    }
    const hits = value => Array.from(gaps.values()).filter(gap => gap + value < 0).length;
    return { name, weight, track, pairs: gaps.size, native: hits(0), proposed: hits(track), tight: hits(-.06) };
  });
}

const browser = startChrome({ args: [...CPU_GL, '--disable-background-networking'] });
try {
  await browser.ready;
  const { targetId } = await browser.call('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.call('Target.attachToTarget', { targetId, flatten: true });
  const rows = [];
  for (const [folder, { name, sizes }] of families) {
    assert.equal(new Set(sizes.map(([weight]) => weight)).size, 3);
    const url = new URL('../../skills/taste-skill/' + folder + '/latin.woff2', import.meta.url);
    const args = [name, readFileSync(url, 'base64'), sizes, sample];
    const expression = '(' + measure.toString() + ')(...' + JSON.stringify(args) + ')';
    const { result, exceptionDetails } = await browser.call('Runtime.evaluate',
      { expression, returnByValue: true, awaitPromise: true }, sessionId);
    assert(!exceptionDetails, exceptionDetails?.exception?.description);
    rows.push(...result.value);
  }
  console.table(rows);
  for (const row of rows) {
    assert(row.pairs > 200 && row.proposed <= row.native + 2 && row.proposed <= row.tight,
      'Inspect ' + row.name + ' ' + row.weight + ' in the browser');
  }
  console.log('ok - all 12 title settings, estimated overlaps at native, suggested and -0.06em tracking');
} finally {
  await browser.close();
}
