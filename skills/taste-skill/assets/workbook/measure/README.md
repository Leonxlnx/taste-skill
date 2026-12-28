# Measure

Compare a proposed grid gap with the original while editing or after saving. Load `measure.css`. Put a grid with at least two items directly inside a left-to-right host. The two equal columns stack when the host is narrower than 640 px.

```html
<section id="catalog">
  <div data-measure-grid>
    <article>First item</article>
    <article>Second item</article>
  </div>
</section>
```

```js
import { mount } from './measure.mjs'
const dispose = mount(document.querySelector('#catalog'), {
  gap: 8,
  proposal: 40,
  saved: false,
  onSave: pixels => console.log(pixels)
})
```

Both axes share a gap in whole pixels from 0 to 128. The original `gap` defaults to 16. The `proposal` defaults to that gap. Persist the number in `onSave` and pass it back as `proposal` with `saved: true` to reopen a saved edit.

Drag the handle or use arrow keys to change the gap by one pixel. Hold Shift for eight. Home and End select the limits. Escape cancels a drag. A German `lang` on the host or nearest ancestor selects German controls.

Set `--measure-accent` and `--measure-ink` for the handle. Call `dispose()` on removal to restore the previous grid gap and remove the controls.
