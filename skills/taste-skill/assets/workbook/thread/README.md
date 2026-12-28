# Thread

Use Thread for a close read of a draft where a comment needs to travel with the exact words under discussion. It suits stable prose with one conversation per paragraph. It does not reconcile simultaneous edits, overlapping selections or passages spanning several paragraphs.

Load `thread.css`. Reserve 52px to the right of the reading column for the comment buttons. Give each direct paragraph a unique, stable ID. A plain text mark sets an initial anchor.

```html
<div data-wb-thread>
  <p id="turn">A swift <mark>rounds the corner</mark>.</p>
  <p id="next">A second bird follows it.</p>
</div>
```

```js
import { mount } from './thread.mjs'

const saved = { turn: { notes: [{ name: 'Jo Bell', text: 'Which corner?' }] } }
const root = document.querySelector('[data-wb-thread]')
const dispose = mount(root, {
  author: 'Nell March',
  threads: saved,
  onChange(id, thread) { saved[id] = thread }
})
```

Select words in an unmarked, plain text paragraph and press Ctrl or Command with Enter to start a discussion. The same shortcut posts a note. Tab reaches each comment button. Escape returns focus to the anchor.

Posting, resolving or reopening calls `onChange(id, thread)` with the quote, start offset, notes and resolution state. Store each entry by paragraph ID and pass the entries back as `threads` on remount. In plain paragraphs, `start` is a UTF-16 offset and `quote` must still match there. Existing marks supply the quote and use `start: null`. Unposted drafts survive closing and reopening until unmount.

Call `dispose()` before replacing the prose or from an effect cleanup. Repeated calls are safe.
