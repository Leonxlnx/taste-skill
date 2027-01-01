---
name: studio-border
description: Compose oversized edge illustrations around a measured content opening. Use as a procedural background, transparent cutout asset, or placement tool for the customer's own artwork.
---

# Illustrated border

In [Figma's design process section](https://www.figma.com/), the [recorded example](https://mobbin.com/sites/sections/234652c1-e11c-4093-a71c-b065634d19c1) shows parts of large graphic objects around a small search field. The line weight stays consistent while the amount of visible object changes. This study uses independently drawn stationery. Automatic clearance, optional motion and the drawing API are additions.

## Find the useful space first

Read the customer's content, art guidelines and intended placements. Answer these questions in the implementation.

1. What must fit intact? Measure the widest title, actual product, form or copy block at every relevant breakpoint. Include focus rings and translated text. Add a gutter of one text line on each side. If the content measures 480 × 120 in a 1000 × 570 frame with a 28 px gutter, reserve 536 × 176. Set `clearWidth` to 0.536 and `clearHeight` to 0.309. Set `centerX` and `centerY` to the content center divided by the frame dimensions.
2. What can be recognized from a fragment? A ruler needs a graduated edge. A pencil needs the lead and exposed wood. A pair of scissors needs its crossing blades and rivet. Aim each distinctive part into the frame and let the rest extend past the trim.
3. Which assets belong together? Find a small family with the same drawing scale, perspective and material. Use authorized cutouts with tight transparent bounds. Retain the supplied files' proportions and marks. Leave a customer's logo whole in the opening when cropping it is prohibited.
4. Is this a background or an export? Use `mount` under live content for resizing. Use `paintBorder` for a one-off asset. Keep text in the host so it can reflow independently.

## Compose a new set

- Set a single flat paper color. Use dark ink and three fills. A warm primary carries the two strongest silhouettes, a cooler second fill balances them diagonally, and an ivory highlight supplies small metal or wood details. Invert line contrast on dark stock. Compare each fill against both its contour and the stock.
- Work in a nominal 1000 × 570 space. Begin with a 3.8-unit contour and a detail weight around 0.65 times that. Use the same physical stroke on a large ruler and small clip. In a scaled drawing context divide the desired stroke by the local transform scale.
- Place one anchor near 10 percent of the top edge and one around 80 percent. Offset the bottom anchors to break column alignment. Alternate broad silhouettes and open wire shapes. Start with six to eight objects. Along an edge, `at` is a fraction measured from the left or top. `inset` is the signed center distance in design units. Negative values expose less of an object.
- For a drawing of local span 100, set `size` near 220 to 350. Keep the distinctive tip about a quarter of the short frame dimension inside the trim. Vary angles in response to that tip. The asset's center can remain outside the visible frame.
- Compute each item's rotated rectangle with orthogonal axes u and v, center c, half sizes a and b. Its extent along any unit vector s is `a*abs(dot(u,s)) + b*abs(dot(v,s))`. Two rectangles separate when the projected center distance exceeds the sum of those extents on any axis of either rectangle. Check the content rectangle and all previously placed tools. Reserve space for the stroke and maximum angular travel.
- On collision, reduce size and inset together by a factor of 0.92 and retry. Remove a low-priority piece when its smallest useful size no longer fits. Move the anchor or reorder the array if an important piece disappears. Never create an internal rectangular cut through a silhouette.
- When the aspect ratio reverses, turn the whole arrangement clockwise and recompute the actual content rectangle upright. For product labels that must stay upright, disable `turnPortrait` and author explicit portrait positions. Recalculate after fonts load, layout changes and long-copy updates.

## Use the tool

The module exports `layoutBorder(width, height, options)` for geometry without a DOM. Use the returned `window` to align content. Each placement includes the source index and resolved size, angle and center. Use `paintBorder` for an intrinsic-resolution PNG. Same-origin files or trusted embedded PNG, JPEG, WebP or AVIF data keep canvas export available.

```js
import { paintBorder } from './index.mjs'

async function stationeryOverlay(canvas, settings) {
  canvas.width = 1800
  canvas.height = 1080
  const layout = await paintBorder(canvas, {
    ...settings,
    paper: 'transparent',
    speed: 0,
    seed: 0,
    clearWidth: 0.58,
    clearHeight: 0.35
  })
  const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
  return { png, layout }
}
```

For a textile workshop, supply trimmed cutouts of thread spools, a tape measure, shears and a folded fabric swatch. On linen stock try `#f3ead7`, ink `#28221d` and fills `#e34e38`, `#387568`, `#fff9ed`. Place the shears from the right with the pivot just inside the trim. Replace each item's `src` with its cutout and keep a related native `kind` as a fallback. Uploaded artwork keeps its own colors. Reduce the count to five if the shears and tape measure have intricate edges. Use the customer's registration form dimensions to position the opening in the lower third.

## Verify the asset

Inspect a 1000 × 570 landscape, 390 × 844 portrait and the smallest real slot. Overlay the measured content bounds temporarily. With transparent paper the opening should have zero alpha everywhere. Check at several seeds and during any rotation. A seed of zero preserves authored angles. Keep motion off for print, reduced motion and busy forms. Leave pointer events and keyboard focus to the content. Confirm that replacing a thin drawing with a square cutout causes a new fit, that uploaded imagery decodes before export, and that hidden or removed backgrounds stop scheduling frames.
