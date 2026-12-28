# Fieldwork

Compare counts across exactly three days and three habitats with equal sampling effort. Each petal represents one observation on a shared scale. The center sums the recorded counts. A plus marks an unrecorded count and the outline tracks the selected observation across groupings.

Load `fieldwork.css` and render the controls before mounting.

```html
<div data-wb-fieldwork>
  <button type="button" data-by="day">By day</button>
  <button type="button" data-by="habitat">By habitat</button>
  <div data-plot>
    <button type="button" data-step="-1" aria-label="Previous group">←</button>
    <button type="button" data-step="1" aria-label="Next group">→</button>
  </div>
  <form>
    <label>Count <input type="number" min="0" step="1" required></label>
    <button type="submit">Save count</button>
    <button type="button" data-review>Next discrepancy</button>
  </form>
</div>
```

Import `mount` from `./fieldwork.mjs`. Call `const dispose = mount(root, { records, scale, start, onSelect })`. Only `records` is required. Supply one `{ day, habitat, species, count, tally }` per combination for one to three species. First appearance sets label order. Use short labels and nonnegative integer counts, or `null` for a missing count. An optional `tally` flags a mismatched count for review.

`scale` sets a minimum axis maximum. `start` is a zero-based record index and defaults to the first missing count or the first record. Arrow keys move within and between groups. The optional `data-review` button selects another missing or mismatched count.

The module edits copies. Use `onSelect(record, { saved, next, by })` to persist the count when `saved` is true. Set `--fw-0`, `--fw-1`, `--fw-2` and `--fw-ink` for contrast. Call `dispose()` on unmount.
