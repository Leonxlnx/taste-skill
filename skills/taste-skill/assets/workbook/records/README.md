# Records

Check each structured value against the exact text that supplied it. Load `records.css` and keep the enclosing section positioned. The three slots hold selectable matches, navigation and JSON.

```html
<section data-wb-records>
  <div data-source></div>
  <div data-proof></div>
  <code data-result></code>
</section>
```

```js
import { mount } from './records.mjs'

const dispose = mount(document.querySelector('[data-wb-records]'), {
  text: 'Survey at 605 m. Return via 570 m.',
  schema: {
    elevationM: { pattern: /\b\d+ m\b/g, read: s => parseInt(s, 10) }
  },
  active: 'elevationM',
  onChange({ values, name, hit, count }) { console.log(values, name, hit?.start, count) }
})
```

Use trusted, bounded patterns that match the whole evidence string. Earlier fields win overlaps. An optional `read(raw)` converts a match to a string, finite number or boolean. Missing values become JSON `null`. The callback runs on the initial field and each selection.

For extraction alone, import `extract` from the same file. `extract(text, schema)` returns fields with hits containing `raw`, `value`, UTF-16 offsets `start` and exclusive `end`, and a zero-based match `index`. Filtering can leave gaps in the indices.

Pass `choices: { elevationM: 1 }` to restore the second original match. For edited text, remount with `choices(name, hits)` and return the desired hit’s `index`. An absent or unavailable index selects the first available hit.

Set `--rec-light` and `--rec-dark` for highlight contrast. Call `dispose()` to restore the three slots.
