# Fold a print

For a flat card with pressed detail, see [blind printing on paper](../../references/grounds.md#blind-printing-on-paper). `impression.mjs` takes one byte of coverage per pixel and returns RGBA pixels. It needs no renderer or runtime dependency.

When the product is a printed object, let someone see it in use. For example, open an invitation from its folded cover to the actual schedule. A flat page is often better for reading.

Run `node "<skill>/scripts/paper.mjs"` with Node 22+ inside the project. Open the reported `index.html`. It runs offline. Add an optional starting shape to the command.

| Starting form | Useful change |
| --- | --- |
| `arc` | Bend a print into view, then lay it flat. |
| `sleeve` | Turn a wide label from the brand to the ingredients. |
| `pleat` | Open the folds of a programme. |
| `wave` | Take tension out of a loose banner. |
| `turn` | Turn one leaf to see its reverse. |
| `spiral` | Unroll a long strip to read it. |
| `loop` | Pass a continuous print behind an object and back in front. |

Set the words and colours or choose a local image. Files stay in this tab. The editor flattens transparency onto white and holds one frame of an animated file. It accepts PNG, JPEG, WebP or AVIF up to 12 MiB and 25 megapixels. Your artwork goes on both sides. To print a different reverse, replace the back texture.

**Still.** Choose **Save PNG**. Keep the text and action in HTML too. A still makes a good first paint while a larger texture loads.

**Moving print.** Open **Get code**. Save both textures next to the generated `paper.mjs`, keep its `paper.d.mts` for TypeScript, and use the snippet inside a browser module. In React, put the canvas behind a ref and import the renderer in a client component. Decode textures once. Use a button, drag with a keyboard equivalent, or [native scroll](../continuity/README.md) to change the view.

```js
import { fitSheet, paper } from './paper.mjs'

const base = {
  width: 1200, height: 480,
  form: 'pleat', folds: 6, amount: 0, tilt: 0
}

function show(ctx, front, back, open) {
  const { width, height } = ctx.canvas
  const frame = fitSheet(width, height, base)
  ctx.clearRect(0, 0, width, height)
  return paper(ctx, front, {
    ...base, ...frame, back,
    amount: 0.9 * (1 - open), tilt: 26 * (1 - open)
  })
}
```

Here `open` goes from 0 to 1. Fit the largest pose once on resize to keep the camera steady. Check both ends and the middle. At rest or with reduced motion, show the useful face straight on. Restore ordinary HTML for long text and keep controls outside the canvas. Clean up observers and any frame requests on unmount.

- Use local opaque images, a canvas or an image bitmap. Match the proportions of the sheet. Use an integer count for `folds`. `tilt`, `turn` and `bank` are degrees. `amount`, `gloss` and `shade` run from 0 to 1. The ink repeats every unit of `offset`.
- For a close-up use more `facets`. For motion start with 80. A custom `form(u, phase)` returns a tangent in radians along the width. The projection preserves paper length. It has no cloth dynamics or collision handling. Avoid crossing the sheet through itself.
- To layer through a loop, render `side: 'back'`, then a product, then `side: 'front'` with identical settings. For other forms, omit `side` to sort all faces by depth.
- The return value locates `point(u, v)` for normalised sheet coordinates. `pick(x, y)` finds a visible spot in canvas units or returns `null`. The reverse reads left to right, so its horizontal texture position before any shift is `1 - u`. Use `sheetGeometry(options)` without a canvas to position a label.
