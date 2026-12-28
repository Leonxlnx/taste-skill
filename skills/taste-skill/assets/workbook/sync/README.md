# Sync

Share one undo history across several live layouts. Use this for small, synchronous edits in memory. Load `sync.css` and pass the `data-wb-sync` wrapper as `root`.

```html
<section data-wb-sync>
  <button type="button" data-sync-action="toggle">Switch layout</button>
  <button type="button" data-sync-action="undo">Undo</button>
  <button type="button" data-sync-action="redo">Redo</button>
  <div data-sync-track style="height: 8rem">
    <div data-sync-panel="list">List view</div>
    <div data-sync-panel="grid" hidden>Grid view</div>
  </div>
</section>
```

Repeat the track for each preview. Give every track a size and the same panel keys. Use opaque backgrounds on its direct child panels and keep shared controls outside moving layers.

```js
import { mount } from './sync.mjs'

const dispose = mount(root, {
  initial: 'list',
  reduce(state, action, control) {
    if (action !== 'toggle') return state
    return state === 'list' ? 'grid' : 'list'
  },
  render(state, previous, action) {
    return state
  }
})
```

`render` updates content and returns the shared panel key. The first action is `init`. Button clicks and form control changes call `reduce` except for the reserved `undo` and `redo` actions. Return a new immutable state for an edit or the same state to skip it.

A nonempty `history` overrides `initial`. List states oldest first. The default `limit` is 80, with a minimum of 2. A new edit discards redo history. Use Ctrl/Command+Z to undo and Ctrl/Command+Shift+Z or Ctrl/Command+Y to redo. Text inputs retain native shortcuts.

Reduced motion switches panels immediately. Call `dispose()` on removal to leave the last state visible. Coordinate persistence and concurrent changes in the application.
