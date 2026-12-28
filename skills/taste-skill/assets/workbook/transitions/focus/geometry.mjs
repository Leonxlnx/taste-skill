// Rectangles share the same coordinate system. Pixels refer to the painted
// photograph, which can extend well outside its visible window.
const clamp = (n, low, high) => Math.max(low, Math.min(n, high))
const mix = (a, b, t) => a + (b - a) * t
const ease = t => t * t * (3 - 2 * t)

function between(a, b, t) {
  return {
    x: mix(a.x, b.x, t), y: mix(a.y, b.y, t),
    w: mix(a.w, b.w, t), h: mix(a.h, b.h, t)
  }
}

// A uniformly scaled, translated CSS box still uses the original fit and
// object-position. Convert it into the rectangle occupied by the actual ink.
export function cover(box, ratio, px, py) {
  const w = Math.max(box.w, box.h * ratio)
  const h = w / ratio
  return { x: box.x + (box.w - w) * px, y: box.y + (box.h - h) * py, w, h }
}

export function path(first, sheet, spread) {
  const { photo, crop } = first
  const x = (crop.x + crop.w / 2 - photo.x) / photo.w
  const y = (crop.y + crop.h / 2 - photo.y) / photo.h
  const w = Math.max(spread.w, spread.h * photo.w / photo.h, photo.w)
  const h = w * photo.h / photo.w
  const wide = {
    x: spread.x + clamp(spread.w / 2 - w * x, spread.w - w, 0),
    y: spread.y + clamp(spread.h / 2 - h * y, spread.h - h, 0),
    w, h
  }
  // Where the sheet fits inside the wide view, the frame can close ahead
  // of the print. This clears room for type while the paper is still moving.
  // Only pull edges inward, so no frame can expose an empty strip.
  const narrow = spread.x <= sheet.x && spread.x + spread.w >= sheet.x + sheet.w
  const short = spread.y <= sheet.y && spread.y + spread.h >= sheet.y + sheet.h
  return t => {
    if (t < .42) {
      const u = ease(t / .42)
      return { photo: between(photo, wide, u), crop: between(crop, spread, u) }
    }
    const u = ease((t - .42) / .58)
    const v = ease(Math.min(1, (t - .42) / .33))
    const frame = between(spread, sheet, u)
    const inset = between(spread, sheet, v)
    if (narrow) { frame.x = inset.x; frame.w = inset.w }
    if (short) { frame.y = inset.y; frame.h = inset.h }
    return { photo: between(wide, sheet, u), crop: frame }
  }
}

export function keyframe({ photo, crop }, sheet) {
  const { x, y, w, h } = photo
  const left = (crop.x - x) / w
  const top = (crop.y - y) / h
  const inset = [top, 1 - left - crop.w / w, 1 - top - crop.h / h, left]
    .map(v => (100 * Math.max(0, v)).toFixed(4) + '%').join(' ')
  return {
    transform: `translate(${x - sheet.x}px, ${y - sheet.y}px) scale(${w / sheet.w})`,
    clipPath: `inset(${inset})`
  }
}
