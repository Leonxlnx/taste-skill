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

const drafts = {}
const root = document.querySelector('[data-wb-thread]')
const dispose = mount(root, {
  author: 'Nell March',
  threads: { turn: { notes: [{ name: 'Jo Bell', text: 'Which corner?' }] } },
  onChange(id, thread) { drafts[id] = thread }
})
```

Select words in an unmarked, plain text paragraph and press Ctrl or Command with Enter to start a discussion. The same shortcut posts a note. Tab reaches each comment button. Escape returns focus to the anchor.

Each change supplies the quote, start offset, notes and resolution state. Pass saved entries back as `threads`. The demo keeps posted notes and decisions in memory until reload. Unposted drafts survive closing and reopening until unmount.

Call `dispose()` before replacing the prose or from an effect cleanup. Repeated calls are safe.
