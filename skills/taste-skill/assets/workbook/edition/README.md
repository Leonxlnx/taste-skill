# Edition

Choose one or both inks for a print. Link `edition.css` and size the proof with room for its tabs to straddle the edges. Give it exactly two direct ink children.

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

Size both transparent, aligned layers to fill their plates. The first opens from the left. Set `aria-pressed` for the initial selection. If both are false, both inks start enabled.

```js
import { mount } from './edition.mjs'
const proof = document.querySelector('[data-wb-edition]')
const dispose = mount(proof, { onChange: inks => console.log(inks) })
```

Drag a tab and release to snap to the nearer edge. Tapping the only active ink swaps it for its partner. Space, Enter and arrow keys also change the selection. Escape cancels a drag. For a proof rotated clockwise by 90°, set `--wb-axis: y` for vertical input and adjust `--wb-touch` to allow horizontal page gestures.

The optional callback receives one or two ink names in document order on mount and each committed change. Use these names to update pricing and the chosen product in the application. Call `dispose()` to release any drag and restore the original tab states.
