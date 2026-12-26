## Edition

Use Edition for a print sold in either of two inks or both together. Dragging a tab wipes its ink across the proof. Releasing it snaps to the nearer edge. Tapping the only active ink swaps it for its partner. Use ordinary swatches when colours never overlap.

Load `edition.css` and give the proof a size and enough room for the tabs to straddle its edges.

```html
<div data-wb-edition role="group" aria-label="Inks">
  <div data-ink="lake">
    <div data-plate><img src="lake.svg" alt="Blue waves"></div>
    <button type="button" data-tab aria-pressed="true">Lake</button>
  </div>
  <div data-ink="sun">
    <div data-plate><img src="sun.svg" alt="Red sun"></div>
    <button type="button" data-tab aria-pressed="true">Sun</button>
  </div>
</div>
```

Size the artwork to fill each plate. Use transparent, aligned layers. The first opens from the left. Set `aria-pressed` for the starting selection. Both buttons support Space, Enter and arrow keys. Escape cancels a drag.

```js
import { mount } from './edition.mjs'
const dispose = mount(proof, { onChange: inks => quote(inks) })
```

The optional callback receives selected ink names in document order on mount and each committed change. Return `dispose` from a React effect or call it before removing the proof. Repeated cleanup is safe.

The demo rotates the sheet clockwise on phones and sets `--wb-axis: y` for vertical input. Its bag lasts until reload. No data leaves the page.
