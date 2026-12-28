# Difference

Compare integer layout boxes in two revisions of the same page. This catches moves and size changes. It skips unmatched elements, color changes and substitutions inside unchanged boxes.

Load `difference.css` and give the host a definite height. Supply trusted, equally sized HTML elements with fixed dimensions at each breakpoint. Match their direct, positioned children with unique `data-watch` labels. Leave transforms free and avoid IDs in the snapshots because both are cloned.

```html
<style>
  .page { width: 640px; height: 480px }
  .page > [data-watch] { position: absolute; left: 20px }
  .page[data-commit="b"] > [data-watch] { left: 45px }
</style>
<div id="review" style="height: 32rem"></div>
<template id="revisions">
  <section class="page" data-commit="a">
    <h1 data-watch="Story title">Tides</h1>
  </section>
  <section class="page" data-commit="b">
    <h1 data-watch="Story title">Tides</h1>
  </section>
</template>
```

Here the optional `data-commit` labels distinguish two styles. The second headline moves 25px to the right.

```js
import { mount } from './difference.mjs'
const [base, head] = document.querySelector('#revisions').content.children
const dispose = mount(document.querySelector('#review'), {
  name: 'Layout review', base, head, description: 'Story cover',
  onReview({ label, decision, base, head }) {
    // Store the decision and both rectangles here.
  }
})
```

Select a marker to magnify its change. In the focused preview, arrows select changes or pan when enlarged. Plus and minus zoom. Escape fits the page. Base and Head hide annotations.

Accept or Flag advances to the next unresolved change. Repeat a decision to clear it. The callback receives `accepted`, `flagged` or `null` and two `{ x, y, w, h }` rectangles in pixels. Decisions stay in memory per label and rectangle pair. Remounting replaces the previous instance. Call `dispose()` on unmount.
