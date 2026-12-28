# Native disclosures

Load `disclosure.css` and enhance native `details` elements after rendering. Use one direct `summary` and one answer wrapper per disclosure so the grid fallback can animate any number of paragraphs. Give related items the same `name` only when opening one should close the others.

```html
<section id="questions">
  <details>
    <summary>When does the workshop open?</summary>
    <div><p>Doors open at 9 am.</p></div>
  </details>
</section>
```

```js
import { disclosures } from './disclosure.mjs'
const dispose = disclosures(document.querySelector('#questions'))
```

Pass one disclosure or a container. Mount newly inserted rows separately. Native activation preserves keyboard, touch, links and browser search. Without JavaScript the native marker remains. Older browsers may change height instantly. Reduced motion skips CSS transitions.

For optional workbook motion, pass `{ recipe, timeline }` as the second argument. Use a parsed toggle recipe from `../motion/disclose.json` and the named `timeline` export from `../timeline.mjs`. The `show-faq-minus` recipe gets three bars automatically. To supply your own, include all three elements with `data-actor="stem"`, `data-actor="crossbar"` and `data-actor="margin"`. For other recipes, give each actor its own element inside the disclosure. Keep essential text outside decorative actors.

Call `dispose()` on removal. Cleanup removes the added marker and listeners while preserving the current open state.
