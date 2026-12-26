# Difference

Review layout shifts between two revisions of the same page. This is useful for catching a moved headline or a shrunken link. It measures integer layout boxes. It misses color changes, substitutions inside unchanged boxes, additions and removals.

Load `difference.css` and give the host a definite height. Pass two trusted, equally sized HTML elements. Give each a fixed width and height in CSS, with media queries if needed. Mark direct, positioned children with matching unique labels such as `data-watch="Story title"`. Leave their transforms free. Avoid IDs since both snapshots are cloned. Optional `data-commit` values identify each revision.

```js
import { mount } from './difference.mjs'
const dispose = mount(host, {
  name: 'Understory', base, head,
  description: 'Cover with a red moth',
  onReview({label, decision, base, head}) {
    // Store the decision and both rectangles here.
  }
})
// On unmount
dispose()
```

Select a marker to magnify its change. In the focused preview, arrows select changes or pan when enlarged. Plus and minus zoom. Escape fits the page. Base and Head hide annotations.

Accept or Flag advances to the next unresolved change. Repeat a decision to clear it. The callback receives `accepted`, `flagged` or `null`. Decisions stay in memory per label and pair of rectangles until disposal. Remounting replaces the previous instance. Cleanup is safe to repeat.
