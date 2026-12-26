# Show the detail in context

Use one local screenshot when a reader needs to see both a whole screen and the small change that matters. Measure against the exact image. Choose a row, annotation or control with clean edges for the raised slice. Leave distracting areas outside the crop.

Copy `inlay.mjs` beside your page. Keep `inlay.d.mts` beside it for TypeScript. Start with a linked image in a dedicated wrapper. This example assumes a 1600 × 1000 capture.

```html
<div id="route">
  <a href="./route.webp">
    <img src="./route.webp" width="1600" height="1000"
      alt="A walking route crosses the footbridge and ends at the north entrance.">
  </a>
</div>
<style>
  #route { min-width: 0; --inlay-accent: #378470; }
  #route img { display: block; width: 100%; height: auto; }
</style>
```

```js
import { inlay } from './inlay.mjs'

const route = inlay(document.querySelector('#route'), {
  label: 'Walk to the gallery',
  scenes: [
    {
      label: 'Route',
      title: 'Start at the steps.',
      body: 'Follow the riverside path toward the gallery.',
      focus: [580, 280, 620, 520]
    },
    {
      label: 'Bridge',
      title: 'Cross the river on foot.',
      body: 'The footbridge starts just past the steps.',
      crop: [520, 360, 800, 420],
      lift: [740, 505, 300, 105],
      compact: { crop: [675, 420, 425, 280] }
    },
    {
      label: 'Entrance',
      title: 'Use the north door.',
      body: 'The entrance faces the small square.',
      crop: [950, 155, 475, 355]
    }
  ]
})
if (route && !(await route.ready) && route.error) console.warn(route.error)
```

Set `label` to name this group and translate the controls in `labels` for the page language. For example, pass `labels: { inspect: 'Ausschnitt ansehen', select: 'Ausschnitt wählen', dialog: 'Bild ansehen', fit: 'Einpassen', detail: 'Detail', out: 'Verkleinern', in: 'Vergrößern', close: 'Schließen', pan: 'Zum Verschieben scrollen oder ziehen' }`. The controls use plain text.

Use one fixed-source `img` with alt text. Keep `srcset` and `picture` outside the wrapper. The module reads the existing image and creates no URL requests. A missing root returns `null`. Invalid labels, markup or starting index throw immediately. Decode, geometry or browser support failures leave the original content available and resolve `ready` to `false`. Call `route?.destroy()` on unmount, even during decoding. Mounting again on the same wrapper cancels the previous instance.

- Provide at least two scenes. Use short labels. Give each a title and body or omit both throughout. Text inherits the page font and color. Set `--inlay-accent` for the selected underline, `--inlay-muted` for body text and `--inlay-height` for the image stage. The inspector follows `color-scheme` or a custom pair of `--inlay-paper` and `--inlay-ink`.
- Use `[left, top, width, height]` in natural image pixels. An omitted `crop` shows the whole image. Keep the optional `lift` inside the crop. Its `gain` defaults to 1.14 and accepts 1 through 2.5. The inspector centers `focus`, falling back to the lift or crop. At stage widths below 610 CSS pixels, `compact` overrides these values. Use `lift: null` to remove an inherited lift.
- Choose a label, swipe horizontally, or use Left, Right, Home and End inside the viewer. Vertical page scrolling stays native. Reduced motion switches frames immediately. Select the image to inspect it. A point on a full view opens at native scale. Pan by scrolling, touching or dragging. Use Fit, Detail, +, −, 0 and Escape.
- Set `initial` or call `route?.go(1)` with a zero-based index. Read `route.index` for the destination. Use `{ animate: false }` for a cut. After readiness, `route.inspect()` opens Detail and `route.inspect({ full: true })` fits the full image.
- For a layout check without a browser, import `inlayFrame`. Pass a scene, the natural size and the canvas size, for example `inlayFrame(scene, [1600, 1000], [345, 260])`. The result pairs `crop` with `base` and `lift` with `raised`. The first in each pair is a source rectangle and the second is in CSS pixels. Add `{ from: previousScene, progress: .5 }` to sample a move.
