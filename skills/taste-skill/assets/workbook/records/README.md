# Records

Use Records to check a structured field against a literal in a short document. A taxonomist can choose between two elevations before copying a specimen record. An inference from several paragraphs needs a different interface.

Load `records.css` and provide three empty slots. Keep the enclosing element positioned.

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
  onChange({ values, name, hit }) { console.log(values, name, hit?.start) }
})
// Call dispose() on teardown or return it from useEffect.
```

Patterns match the whole evidence string. Use trusted, bounded expressions. Earlier fields win overlaps. Optional `read` returns a string, finite number or boolean. Missing values become JSON null. `extract(text, schema)` returns fields and hits with UTF-16 offsets, exclusive ends and zero-based match indices. Pass `choices: { elevationM: 1 }` to restore a choice. Remount to change text. Cleanup safely restores the slots.

For edited text, `choices(name, hits)` can return a hit's original regex match index. It receives only available hits, so indices may have gaps. Returning `undefined` selects the first available hit. The demo keeps the chosen literal when it moves, accepts equivalent formatting and clears stale choices when the evidence disappears.

Set `--rec-light` and `--rec-dark` for the highlight pair. Reduced motion keeps the same controls. The demo uses fictional notes and session-only edits. No data leaves the page.
