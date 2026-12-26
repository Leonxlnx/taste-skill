# Native disclosures

Link `disclosure.css` and mount after the markup exists. Use one answer wrapper so the grid fallback can animate any number of paragraphs. Give related items the same `name` only when opening one should close the others.

```html
<link rel="stylesheet" href="./disclosure.css">
<details>
  <summary>Do I need to book a press?</summary>
  <div>Write your name next to a free slot on the board by the sink.</div>
</details>
<script type="module">
  import { disclosures } from './disclosure.mjs'
  const dispose = disclosures(document.querySelector('details'))
  // Call dispose() when unmounting. The current open state survives.
</script>
```

Pass one disclosure or a container of disclosures. Mount newly inserted rows separately. The browser handles links, keyboard, touch and search. Without JavaScript the native marker remains. Older browsers may change height instantly. Reduced motion skips transitions.

For workbook motion, call `disclosures(root, { recipe, timeline })` with a parsed toggle recipe from `../motion/disclose.json` and the named export from `../timeline.mjs`. The `show-faq-minus` recipe gets its three bars automatically. To supply your own, bind all three with `data-actor="stem"`, `data-actor="crossbar"` and `data-actor="margin"`. For other recipes, mark one dedicated element per actor within each disclosure. Keep essential text outside decorative actors.

Serve `demo.html` over HTTP. Try Space twice quickly, tab to the collection link, then follow it into the closed answer. Repeat with reduced motion and a narrow viewport.
