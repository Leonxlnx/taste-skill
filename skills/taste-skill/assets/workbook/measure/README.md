# Measure

Review a gap on a working catalog. Drag the blue handle to change both axes of the grid. The handle follows the moving edge, and the number tracks the space between items. Compare the original with the proposal before or after saving.

Use this for two equal columns that stack below 640 pixels. It needs at least two items and a left-to-right layout. Masonry layouts and separate row and column settings need different controls.

Link `measure.css`. Put your items in a direct child of the host.

```html
<main id="shop">
  <section data-measure-grid>
    <article>Soft Step</article>
    <article>Sunday Nap</article>
  </section>
</main>
```

```js
import { mount } from './measure.mjs'
const cleanup = mount(document.querySelector('#shop'), {
  gap: 8, proposal: 40, saved: false, onSave: pixels => console.log(pixels)
})
```

Values are whole pixels from 0 to 128. The original `gap` defaults to 16. The proposal defaults to that gap. Pass `saved: true` to redisplay a saved proposal. Call `cleanup()` on removal or return it from a React effect.

Arrow keys change one pixel. Shift changes the step to eight. German controls follow the nearest `lang` attribute. The demo remembers the saved number in local storage when available. Otherwise the proposal lasts until reload. Nothing is transmitted.
