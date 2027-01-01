# A reply belongs to a conversation

Use a host element, the stylesheet and `mount(root, options)` from `inbox.mjs`. Its return value removes the workspace. The same module exports a headless `createDrafts` for existing design systems.

```js
import { mount } from './inbox.mjs'

const dispose = mount(document.querySelector('main'), {
  title: 'Customer requests',
  statuses: [{id:'check', label:'To check'}, {id:'ready', label:'Reviewed'}],
  threads: [{
    id: 'W-845', name: 'Kim Park', to: 'kim@example.org', subject: 'Handle dimensions',
    status:'check',
    messages:[{author:'Kim Park',time:'09:45',body:'Does the handle add to the depth of the unit?'}]
  }]
})
```

Keep a stable ID for the case. `to` is a distinct, visible recipient identifier. The pair identifies a draft, including when two people have the same display name. Search looks at the case, sender, address, subject and status. On narrow screens the list and the conversation take turns. Pass `initialId` to open a deep link.

The default copies the text only. No sending, storage or sharing takes place. Without clipboard permission the text stays selected. Pass `onDraft` to handle edits and `drafts` to restore them if the product has an approved store. A zero-length string clears only this pair. Keep private remarks in a separate channel. Never move a saved reply to a new recipient automatically. Use `onStatus` for local triage. For networked edits, add validation, access controls and server conflict handling in the host.

`evidence(host,id)` receives a clean container inside the message history. Return cleanup if it holds a viewer. The host supplies its own licensed files, accessible text and label translations. See `inbox.d.mts`. The CSS exposes `--wi-paper`, `--wi-ink`, `--wi-accent` and `--wi-on`.

Test a filter with no results and a pending copy when switching threads. Try the same recipient on two cases and a different recipient on the original. Every draft must stay in its own case.
