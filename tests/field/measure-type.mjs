// Self contained since we also run it in a blank tab without the project.
// Run on the browser side. Use the actual pair advance to preserve kerning.
// A row contributes only if both letters have visible ink on that scanline.
export async function measure(name, file, sizes, sample, em = 192) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(2.4 * em);
  canvas.height = Math.ceil(1.7 * em);
  const g = canvas.getContext('2d', { willReadFrequently: true });
  const rows = [];
  for (const [weight, track, width = 100] of sizes) {
    const key = name + '-' + weight + '-' + width;
    const desc = { weight: String(weight) };
    if (width !== 100) desc.variationSettings = '"wdth" ' + width;
    const font = new FontFace(key, 'url(data:font/woff2;base64,' + file + ')', desc);
    await font.load();
    document.fonts.add(font);
    g.font = weight + ' ' + em + 'px "' + key + '"';
    g.fontKerning = 'normal';
    const cache = new Map();
    function glyph(ch) {
      if (cache.has(ch)) return cache.get(ch);
      const { width, height } = canvas;
      g.clearRect(0, 0, width, height);
      g.fillText(ch, Math.floor(.23 * em), Math.floor(1.22 * em));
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
    rows.push({ name, weight, width, track, pairs: gaps.size, native: hits(0), proposed: hits(track), tight: hits(-.06) });
    document.fonts.delete(font);
  }
  return rows;
}
