# Reframe

Resize one working preview without replacing the page or resetting its controls. Link `reframe.css` and use the outer section as `root`.

```html
<section data-wb-reframe>
  <button type="button" data-rf-width="1120">Desktop</button>
  <button type="button" data-rf-width="768">Tablet</button>
  <button type="button" data-rf-width="390">Phone</button>
  <output data-rf-readout aria-live="off"></output>
  <div data-rf-viewport tabindex="0" role="region" aria-label="Preview">
    <article data-rf-page>
      <header data-rf-part>Overview</header>
      <section data-rf-part><label>Title <input></label></section>
    </article>
  </div>
</section>
```

Use flex or grid for the page. Put each moving section directly inside it and apply transforms to descendants. Style the contents with `@container reframe`. The browser viewport stays the same, so viewport media queries and device features need separate testing.

```js
import { mount } from './reframe.mjs'
const dispose = mount(root, {
  initial: 768,
  duration: 480,
  onChange(width) { console.log(width) }
})
```

All options are optional. Supply positive preset widths in pixels. The initial choice follows `initial`, then `aria-pressed="true"`, then the widest preset that fits. The smallest shrinks to fit. Wider selections scroll inside the preview.

Left and Right cycle through buttons. On a new user selection, `onChange(width)` receives the preset width before shrinking. The optional readout shows the rendered width. Duration defaults to 480 ms. Call `dispose()` before replacing the page to restore width, buttons and readout.
