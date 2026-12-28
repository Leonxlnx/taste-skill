# Roll a photograph around its subject

Use this when the viewing angle changes the reading of a real photograph. A climber sees a route in profile, a surveyor from above. Pick a visible hold as the pivot. Keep a fixed detail on screen through the turn. If changing orientation would imply a different camera position or reveal an unseen face, use actual frames instead.

Copy `roll.mjs` and `roll.css` to the project. Give the stage its own height and zero padding. Use an uncropped image with matching dimensions. No source switching between different crops.

```html
<link rel="stylesheet" href="./roll.css">
<figure>
  <div data-roll style="aspect-ratio: 5 / 4">
    <div data-roll-plate>
      <img src="./wall.webp" width="1600" height="1200" alt="The corner hold sits above a long crack">
    </div>
  </div>
  <figcaption class="views" hidden>
    <button type="button" data-roll-to="0">As photographed</button>
    <button type="button" data-roll-to="1">Follow the crack</button>
  </figcaption>
</figure>
```

```js
import { registeredRoll } from './roll.mjs'

const stage = document.querySelector('[data-roll]')
const controls = stage.nextElementSibling
const view = registeredRoll(stage, {
  controls, pivot: [745, 520], angle: -36,
  anchor: (w,h) => w > h ? [.58,.5] : [.5,.4]
})
controls.hidden = false
// Call view.destroy() and hide the controls on unmount.
```

- `pivot` is a point strictly inside the source image, in intrinsic pixels. `anchor` is the same point in viewport fractions from the top left. Use a pair or a function of width and height in CSS pixels. The angle in degrees may be positive or negative, up to 90 either way. Check that the crop remains sharp. A pivot near an edge requires a large zoom.
- Buttons switch views. Left or Right selects and focuses the corresponding button. A horizontal drag also works on the stage. Use separate controls for any action inside the picture. Vertical scrolling remains native. Under reduced motion the view changes instantly and the image ignores drag.
- `view.go(1)` turns, `view.go(0, true)` resets immediately. `onSelect(index)` runs on a new selection, including the first one. `onFrame(p)` gets progress in [0,1]. Use that to synchronize a label or lighting. Restore your own changes in cleanup.
- For an irregular foreground, put `<div data-roll-matte aria-hidden="true"><div data-roll-upright>...</div></div>` after the image inside the plate. Supply a `matte` polygon of at least three source-pixel pairs tracing the visible area. The inner layer follows the screen while the mask rotates with the picture. Keep essential text outside the mask in reading order.
- For custom painting, `rollPlan({viewport:[w,h],image:[iw,ih],pivot,anchor,angle})` returns the anchor in CSS pixels as `x,y`. Its `at(p)` returns the rotation in radians and the covering scale. Translate to the anchor, rotate, scale, then draw the image with the pivot at the origin. Recalculate on resize.
