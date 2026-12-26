# Compare

Use this loupe to inspect registered revisions of a label, illustration or scan. A fixed detail view keeps the same point in sight while you change versions. The expanding circle helps you spot where ink or contours moved. Different crops and viewpoints need alignment first.

Load `compare.css` and give the component its own element with two images in source and edited order.

```html
<div data-wb-compare>
  <img src="first.svg" alt="First proof, 300 mL">
  <img src="second.svg" alt="Corrected proof, 330 mL">
</div>
```

```js
import { mount } from './compare.mjs'
const cleanup = mount(root, { x: .54, y: .53, zoom: 2 })
```

Use opaque images of equal proportions with enough resolution for the largest zoom. Inline SVG works too. Keep IDs and definitions outside the cloned artwork, as in the demo.

Set `x` and `y` from zero to one. Both default to the center. Set `edited: false` to open on the source. Supply positive `levels` (default 2, 4 and 8) and a starting `zoom` from that list. Localize `labels`, `versionLabel`, `zoomLabel`, `moveLabel` and `swapLabel`. Set `--compare-ink` and `--compare-paper` for contrast.

Drag either view or use arrow keys. Shift moves farther. Activate the proof to recenter or the detail to swap versions.

Return `cleanup` from a React effect or call it before replacing the images. It restores the original nodes and is safe to repeat.
