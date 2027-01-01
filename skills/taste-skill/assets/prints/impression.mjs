// A dry press changes the relief of the sheet. Use coverage from one
// existing brand shape, drawn at export size with transparent margins.
// Returns a translucent light and shadow pass. The stock shows through it.

function blur(a, b, width, height, r) {
  // Separable running box with constant extension. In particular, a symbol
  // intentionally cropped at the edge should not get a raised rectangle.
  const norm = 1 / (2 * r + 1);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    let sum = a[row] * (1 + r);
    for (let k = 1; k <= r; k++) sum += a[row + Math.min(width - 1, k)];
    for (let x = 0; x < width; x++) {
      b[row + x] = sum * norm;
      sum += a[row + Math.min(width - 1, x + r + 1)] - a[row + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < width; x++) {
    let sum = b[x] * (1 + r);
    for (let k = 1; k <= r; k++) sum += b[x + width * Math.min(height - 1, k)];
    for (let y = 0; y < height; y++) {
      a[y * width + x] = sum * norm;
      sum += b[x + width * Math.min(height - 1, y + r + 1)] - b[x + width * Math.max(0, y - r)];
    }
  }
}

function colour(value) {
  if (typeof value !== 'string' || !/^#[a-f0-9]{6}$/i.test(value)) throw TypeError('Expected #rrggbb');
  return value.slice(1).match(/../g).map(v => parseInt(v,16));
}

export function impression({width, height, coverage}, {
  cut = 'deboss', radius = 2, strength = .48, light = 230, shade = '#522621', shine = '#ffffff'
} = {}) {
  const count = width * height;
  if (![width, height].every(v => Number.isSafeInteger(v) && v > 0 && v <= 8192) || count > 4194304) {
    throw RangeError('Use positive integral dimensions up to 8192 per edge and 4 megapixels overall');
  }
  if (!(coverage instanceof Uint8Array || coverage instanceof Uint8ClampedArray) || coverage.length !== count) {
    throw TypeError('Provide one byte of coverage per pixel');
  }
  if (!['deboss','emboss'].includes(cut) || !Number.isInteger(radius) || radius < 1 || radius > 24 ||
      !Number.isFinite(light) || !Number.isFinite(strength) || strength < 0 || strength > 1) {
    throw RangeError('Check the cut, light direction, strength (0–1) and radius (1–24 px)');
  }
  const dark = colour(shade), bright = colour(shine);
  const surface = Float32Array.from(coverage, x => x / 255);
  const buffer = new Float32Array(count);
  const pixels = new Uint8ClampedArray(count * 4);
  if (!strength) return {width, height, pixels};
  for (let i=0; i<3; i++) blur(surface,buffer,width,height,radius);

  // The bevel faces the light on opposite sides of a pressed or raised edge.
  const a = (light % 360) * Math.PI / 180;
  const dx = Math.cos(a), dy = Math.sin(a);
  const sign = cut === 'deboss' ? 1 : -1;
  for (let y=0, i=0; y<height; y++) for (let x=0; x<width; x++, i++) {
    const gx = surface[x+1 < width ? i+1 : i] - surface[x ? i-1 : i];
    const gy = surface[y+1 < height ? i+width : i] - surface[y ? i-width : i];
    const slope = sign * radius * (gx * dx + gy * dy);
    if (Math.abs(slope) < .001) continue;
    const c = slope > 0 ? bright : dark;
    // White paper has much less headroom for reflected light than for shade.
    const opacity = strength * Math.abs(slope) * (slope > 0 ? 2.8 : .68);
    pixels[4*i] = c[0];
    pixels[4*i+1] = c[1];
    pixels[4*i+2] = c[2];
    pixels[4*i+3] = 255 * opacity;
  }
  return {width, height, pixels};
}
