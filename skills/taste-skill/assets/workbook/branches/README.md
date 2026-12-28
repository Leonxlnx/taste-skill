# Branches

Compare two synchronous implementations against the same input. Choose one to keep it visible or press Escape to return to the previous choice. Use trusted local renderers.

Load `branches.css`. Keep exactly two sibling output sections in the stage, each with a single wrapper. Render into a child of that wrapper so the choice buttons stay in place.

```html
<div data-wb-branches>
  <label>Text <input data-input value="North Pier"></label>
  <button type="button" data-compare>Compare</button>
  <div data-stage>
    <section data-output>
      <div><output></output><button type="button" data-choose>Keep original</button></div>
    </section>
    <section data-output>
      <div><output></output><button type="button" data-choose>Keep edit</button></div>
    </section>
  </div>
</div>
```

```js
import { mount } from './branches.mjs'
const root = document.querySelector('[data-wb-branches]')
const render = format => (value, panel) => {
  panel.querySelector('output').textContent = format(value)
}
let selected = 0
const dispose = mount(root, {
  run: [render(s => s), render(s => s.toUpperCase())],
  selected,
  onChoose(index, panel, value) { selected = index }
})
```

Each renderer receives the string, its section and an `AbortSignal`. The original runs on mount. The second runs on first comparison or on mount with `selected: 1`. Both update on subsequent input. Closing without choosing skips `onChoose`.

For changing button labels, add spans inside `data-compare` with `data-when="initial"`, `data-when="compare"` and `data-when="single"`. Call `dispose()` on unmount to abort the signal and restore control attributes. Renderers own the preview content.
