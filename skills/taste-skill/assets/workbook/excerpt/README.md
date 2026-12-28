# Excerpt

Connect several claims to passages in one long, selectable HTML document. Load `excerpt.css` and put the complete article in a bounded, vertically scrolling reader. Use the section as `root`.

```html
<section data-wb-excerpt>
  <button type="button" data-excerpt-cite aria-controls="delivery">Delivery date</button>
  <button type="button" data-excerpt-cite aria-controls="returns">Returns</button>
  <div data-excerpt-reader role="region" aria-label="Terms" tabindex="0" style="max-height: 24rem">
    <article>
      <p><span id="delivery">Orders ship on Fridays.</span></p>
      <p><span id="returns">Returns are accepted for 30 days.</span></p>
    </article>
  </div>
  <div data-excerpt-status role="status"></div>
</section>
```

Match each button’s `aria-controls` to a unique inline passage ID. The optional status element announces the selected quotation. Set `--excerpt-stroke` to a light, contrasting highlight.

Import `mount` from `./excerpt.mjs` and call `const dispose = mount(root, { align: 0.38 })`. Alignment ranges from 0 at the top to 1 at the bottom and defaults to 0.38.

Switching citations keeps the original reading position. Press the active citation again or Escape to return. Manual scrolling clears the bookmark. Reduced motion skips the animated scroll and highlight sweep. Call `dispose()` before replacing the content to restore button and status state.
