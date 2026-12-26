# Palette

Format a line without losing your place in the manuscript. The sheet folds into the line that received the change. Use this for a short set of reversible block edits. A rich text editor with its own selection model and history needs a dedicated adapter.

Put `data-wb-palette` on a container. Give each editable block `data-passage` and mark the starting block `data-initial`. Copy the controls and panel structure from `demo.html`. Keep one wrapper inside the panel. Give each option a unique ID, an accessible label, a `data-command` name and optional search aliases in `data-search`. Match the list and panel IDs to their controls.

```js
const dispose = mount(root, {
  open: false,
  actions: {
    italic(line) {
      const wasItalic = line.classList.contains('italic')
      line.classList.toggle('italic')
      return () => line.classList.toggle('italic', wasItalic)
    }
  }
})
```

Provide one synchronous action per option. Preserve the editable text nodes so native selections survive. Each action returns its undo function. Typing in the document clears formatting history and returns undo to the browser.

With focus inside the editor, Control or Command plus K opens the palette. Add a lowercase `data-key` to bind a shortcut with the same modifier. Use the arrow keys to choose, Enter to apply and Escape to return.

Call `dispose()` before replacing the markup or unmounting. It preserves edits and can run twice.
