# Revision

Review one edit where it will appear. Use this for a corrected price, a replacement phrase or several related changes. Each pair reserves the larger version’s space, so surrounding text stays put. Prefer a document diff for long passages or edits where reflow itself matters.

Load `revision.css` and import `mount` from `revision.mjs`. Within one root, put each changed fragment and its replacement in a shared wrapper. Keep unchanged words outside it.

```html
<span data-revision-slot><span>£24</span><strong>£27</strong></span>
```

Group two native buttons with `data-revision-switch`. Set their `data-revision` values to `original` and `suggestion`. Include `accept` and `reject` buttons in the same `data-revision-when="review"` panel. Give a sibling `resolved` panel an `undo` button. Use `type="button"` throughout. Put both panels in `data-revision-stack` to reserve their height.

```js
const dispose = mount(root, {
  initial: 'suggestion',
  onChange({ state, view }) { updateDraft(state, view) }
})
```

For existing markup, pass `pairs` as an array of wrapper elements, root-relative selectors or ordered sibling pairs. States are `review`, `accepted` and `rejected`. Undo restores the previous preview. The host owns persistence. Theme the highlight with `--wb-revision-mark`.

Call `dispose()` before replacing the content. It restores attributes and removes listeners. A React effect can return the cleanup function directly.
