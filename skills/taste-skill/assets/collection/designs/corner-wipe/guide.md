---
name: corner-wipe
description: Build a local media transition where a procession of flat color masks and the incoming image share a corner. Includes a scrub-ready geometry function and guidance for extracting the timing from stills.
---

# Nested corner wipe

Use when a sequence needs to change subjects inside a stable picture frame. [Chande Bootcamp 2026](https://chandebootcamp.com/) shows a central photograph staying in its column while new colors and a second photo expand from the lower left. [Awwwards lists the site](https://www.awwwards.com/sites/chande-bootcamp-2026). The scroll progression and diminishing borders are visible. The mathematical fit, stair photographs and local drag behavior below are independent choices.

## Start with the actual pair

- What region must stay unchanged? Use the existing image slot. Set a clipping context there. Leave document scroll, neighboring text and the viewport alone.
- Where is the incoming focal point? Start in the corner nearest an identifying feature. The viewer should see part of the subject before the final mask covers half the frame. Adjust image positioning separately for each crop.
- Does the brand have two flat colors with different lightness? Sample the material shared by the two photos for a third tone. Try four to six masks, placing a quiet dark tone immediately outside a light incoming photo. When the colors touch, all adjacent pairs must remain legible at thumbnail size.
- Who controls time? Bind to existing gallery state, a slider or supplied section progress. Use the included button interaction only for a standalone gallery.

## Recover the shape of the motion

1. Give the outgoing photo, every solid layer and the incoming photo identical full-frame geometry. Paint in that order. Use object-fit cover on both photos. Decode the target before launching. Moving the clip reveals more of a stationary composition and keeps straight lines stable.
2. Let `p` run from zero to one. With `n` colors, delay `d` in fractions of a layer's lifetime, and exponent `k`, compute `clock = p * (1 + n*d)`. For layer `i` from zero through `n`, set `s = clamp(clock - i*d, 0, 1)` and `hidden = (1 - s)^k`.
3. For the lower left origin, inset the top and right edges by `100 * hidden` percent each. Keep bottom and left at zero. Swap edges to change the origin. Equal fractions preserve the frame's aspect ratio in every mask. Pixel thickness may differ vertically and horizontally.
4. To estimate timing from a reference, divide each visible mask width by the frame width. At one stage the leading widths are about 0.68, 0.48 and 0.21. Apply `1 - cbrt(1 - width)`. The results are about 0.316, 0.196 and 0.076. Equal spacing suggests a cubic ease-out with `d ≈ 0.12`. The later frame has tightly spaced outer edges and a broad innermost step. Check both moments before choosing a curve.
5. For a lively cover image, solve `p = (n*d + 1 - (1 - desiredWidth)^(1/k)) / (1 + n*d)`. Use a desired incoming width around 0.68. For real slide changes start at zero and end at one.

## Fit another customer

For a ceramicist showing a vessel before and after firing, use the lower right near the foot of the pot. Let the terracotta rim transition through slip, ash and deep green glaze. Use `colors: ['#bf552d','#f1e2ca','#908679','#153f36']`, `stagger: 0.105`, `curve: 2.7` and a 950 ms duration. A portrait image can keep the same math. For a very wide crop, move the object position toward the base so the foot remains visible.

The pure `cornerMasks` export also works over a live DOM image, video or canvas. Provide one full-size solid per color, then the incoming media. With existing progress from a host, apply styles locally.

```js
import { cornerMasks } from './index.mjs'

function scrub(progress, solids, incoming, timing) {
  const paths = cornerMasks(progress, timing)
  solids.forEach((element, index) => {
    element.style.backgroundColor = timing.colors[index]
    element.style.clipPath = paths[index]
  })
  incoming.style.clipPath = paths[solids.length]
}
```

For the included gallery call `createWipe(element, options)`. Its `seek(p, fromIndex)` supports reversible scrubbing, `step(-1)` goes back and `destroy()` removes listeners and animation. Set `interactive` to false if another control drives the pictures. For an external timeline, honor reduced motion by supplying zero or one at the boundary. The standalone button supports tap, Space, Enter and arrow keys. Horizontal drag leaves vertical touch scrolling available.

## Inspect the result

- At zero only the original image remains. At one the next image covers every edge. Reverse slowly through the same positions and inspect a high-contrast feature for drift.
- Check midway that the outermost band is thinner than the innermost and that no mask overtakes its predecessor. With zero delay, expect a clean one-layer wipe.
- Try a square, a 390 px portrait and a 16 by 9 slot. Verify that only the media changes during a drag. Confirm that reduced motion steps directly and that removing the host midway leaves no callback.

### External controls

Send a `wipe:step` CustomEvent with `detail.direction` set to 1 or -1 to the mounting element. To jump to an exact frame, send `wipe:seek` with its zero-based `detail.index`. Listen there for `wipe:change` to update nearby captions or a picker using `detail.index` and `detail.alt`. The event fires after settling, so keep the previous caption visible during travel. Use the same input data for captions, including initialIndex at first paint.

For a continuous scroll binding, set interactive to false and send `wipe:seek` with `{index, progress}` in detail. Index is the zero-based source picture. Progress runs from 0 to 1 toward the next one. Use the same values on the return scroll. When driven this way the caption event only fires when the nearest picture changes. Under reduced motion hold the final appropriate frame or render the plates in sequence.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Formtag · Bildauswahl

Flip the printed right angle to choose one of the three source photographs. Carry the image into the print and the day pass.

Replace the photographs and their focus points. Keep the corner and order of inks consistent with the physical pass. Subscribe to wipe:change if another surface should inherit the selection.

Select the photograph that will appear in the proof.

### Kipp 40 · Drei Zimmer

A lower corner of the current room recedes in steps. The new room colour, place and finish appear together.

Use three 3:2 room views. Keep the lamp in the phone crop using focusX. Send progress within each interior pair through wipe:seek and stop at every complete view.

A step between complete interiors makes the change of scale and light easy to see.

### Dessau · Zwei Innenräume

A right-angle turn switches between the blue stair and orange sitting room.

Replace images with src, alt, focusX and focusY. Match colors to the room finishes. Set corner, curve, stagger and interactive. Send wipe:seek with index and progress for the connected transition.

Show two interior color treatments within one print while preserving the garden photograph beside them.
