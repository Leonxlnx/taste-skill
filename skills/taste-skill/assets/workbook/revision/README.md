# Revision

Review one edit in place. Each slot reserves the larger version’s space so the surrounding text stays put. Load `revision.css` and use the section as `root`.

```html
<section>
  <p>Price <span data-revision-slot><span>£24</span><strong>£27</strong></span></p>
  <div data-revision-stack>
    <div data-revision-when="review">
      <div data-revision-switch>
        <button type="button" data-revision="original">Original</button>
        <button type="button" data-revision="suggestion">Suggestion</button>
      </div>
      <button type="button" data-revision="accept">Accept</button>
      <button type="button" data-revision="reject">Reject</button>
    </div>
    <div data-revision-when="resolved">
      <button type="button" data-revision="undo">Undo</button>
    </div>
  </div>
</section>
```

```js
import { mount } from './revision.mjs'
const dispose = mount(root, {
  initial: 'suggestion',
  onChange({ state, view }) { console.log(state, view) }
})
```

Repeat slots for linked changes. Each must contain exactly two elements, original first. Keep unchanged words outside. For existing markup, supply `pairs` as wrapper elements, root-relative selectors or ordered sibling pairs. Set `--wb-revision-mark` for the highlight.

`initial` selects `original` or the default `suggestion`. The callback runs on changes. State starts at `review`. Accept shows the suggestion in `accepted` and Reject shows the original in `rejected`. Undo restores the previous preview. Save decisions in the application. Call `dispose()` before replacing the content to restore attributes and remove listeners.
