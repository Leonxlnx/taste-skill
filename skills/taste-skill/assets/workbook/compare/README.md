# Compare

Inspect one point across two aligned image versions. Load `compare.css`. Place exactly two opaque images with matching proportions and crop in the wrapper, source first. Supply enough resolution for the largest zoom.

```html
<div data-wb-compare>
  <img src="first.svg" alt="First proof, 300 mL">
  <img src="second.svg" alt="Corrected proof, 330 mL">
</div>
```

```js
import { mount } from './compare.mjs'
const dispose = mount(document.querySelector('[data-wb-compare]'), {
  x: 0.54, y: 0.53, levels: [2, 4, 8], zoom: 2
})
```

Inline SVGs also work. Give each an `aria-label`. The viewer clones the artwork, so keep shared definitions and IDs outside the two SVGs.

`x` and `y` are fractions from 0 to 1 and default to 0.5. Set `edited: false` to open on the source. Supply positive zoom levels, defaulting to 2, 4 and 8. The first level applies if `zoom` is absent from the list.

Localize both `labels` in image order and the `versionLabel`, `zoomLabel`, `moveLabel` and `swapLabel` controls. Set `--compare-ink` and `--compare-paper` for contrast.

Click a location in the proof or drag either view. Arrow keys pan and Shift increases the step. Keyboard activation recenters the proof. Activating the detail swaps versions. Call `dispose()` before replacing images to restore the original nodes.
