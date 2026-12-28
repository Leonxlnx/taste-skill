# Palette

Apply reversible formatting to the focused block while keeping the text selection. Load `palette.css`. Keep a single wrapper inside the panel and put the search field in a flex row so it has room to expand.

```html
<div data-wb-palette>
  <p data-passage data-initial contenteditable="true">Edit this line.</p>
  <button type="button" class="wbp-open" aria-controls="commands">Format</button>
  <button type="button" class="wbp-undo" disabled>Undo</button>
  <span class="wbp-status" role="status"></span>
  <div class="wbp-panel" id="commands" hidden>
    <div>
      <div style="display: flex">
        <input class="wbp-query" role="combobox" aria-label="Find a command"
               aria-controls="formats" aria-expanded="false">
        <button type="button" class="wbp-close">Close</button>
      </div>
      <ul role="listbox" id="formats" aria-label="Formats">
        <li id="italic" role="option" aria-label="Italic" data-command="italic"
            data-search="emphasis" data-key="i">Italic</li>
      </ul>
      <p class="wbp-empty" hidden>No matches.</p>
    </div>
  </div>
</div>
```

```js
import { mount } from './palette.mjs'
const root = document.querySelector('[data-wb-palette]')
const dispose = mount(root, {
  open: false,
  actions: {
    italic(line) {
      const previous = line.style.fontStyle
      line.style.fontStyle = previous === 'italic' ? 'normal' : 'italic'
      return () => { line.style.fontStyle = previous }
    }
  }
})
```

Give each option a unique ID, an `aria-label` for search and a matching synchronous action that returns an undo function. Preserve the text nodes. Repeat `data-passage` for each block and mark one `data-initial`. Typing in a block clears the formatting history and returns undo to the browser.

Within the editor, Ctrl or Command with K toggles the palette. Use a lowercase `data-key` for a shortcut with the same modifier. Use Up and Down to choose, Enter to apply and Escape to return. Call `dispose()` on unmount. It preserves edits.
