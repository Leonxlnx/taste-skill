# Keep a photo comparison still

Use this when the same wall, print or other flat surface appears in two photos. A small change in camera position can make a visitor mistake movement of the background for a change in the subject. Keep the shot with the person or product as the base. Fit the empty surface to it. Never reshape a person to rescue a comparison. When the perspective differs across several depths, use two labelled views side by side.

Adapt the single fixed frame from [DJI](https://www.dji.com/de/osmo-pocket-3) or the local comparison from [Figma](https://mobbin.com/sites/sections/d89d3841-aea4-4bc6-a310-075eb53e19db) to the work. Use short labels for the actual difference. Both states must work by keyboard and touch. A public page needs no calibration controls.

## Get measurements

Measure the same 5–32 distinctive details spread over the plane in both original images. Include interior marks as well as corners. Keep two extra marks in reserve for the final check. Record four numbers per mark in source pixels from the top left. The first two belong to the base. If the image was displayed at half size, double the measured coordinates.

For rough marks, run this from the skill folder with two trusted local stills. Replace the illustrative file names and coordinates with your own. The command uses an offline Chrome tab. It writes JSON to standard output and leaves the images untouched.

```sh
node scripts/register.mjs on.webp off.webp --points "90,150,86,151 965,130,963,133 880,660,877,663 90,675,87,679 530,416,526,421 264,590,260,593"
```

The search looks within 16 source pixels of each second mark. Use `--radius 8` or up to 64 if needed. If a number is flagged, recheck that mark in both photos. Prefer distinctive texture over blank space, shadows or repeating lines. A disagreement after measuring the same plane twice is a reason to keep the photographs separate. Do not increase the allowed error to hide a bad match.

Already know the exact points or have no browser? Use the same input directly with [paired.mjs](paired.mjs) and its [types](paired.d.mts). Supply `{base:[w,h],second:[w2,h2],points:[[x,y,u,v],...]}`. The command's JSON is also valid input. The module needs no packages or network.

## Use two labelled choices

Copy [paired.mjs](paired.mjs), [pair-view.mjs](pair-view.mjs), [pair-view.css](pair-view.css) and the two matching `.d.mts` files. The first figure stays still. Its photo sets the coordinates. Choose a crop for this subject at each width. Both captions and photos remain in the page if a view cannot load or the fit fails.

```html
<link rel="stylesheet" href="./pair-view.css">
<section id="wall" aria-label="Mural">
  <div data-pair-stage>
    <figure>
      <img src="on.webp" alt="The finished mural across three brick arches">
      <figcaption>Painted facade</figcaption>
    </figure>
    <figure>
      <img src="off.webp" alt="The same arches before painting">
      <figcaption>Bare brick</figcaption>
    </figure>
  </div>
  <div data-pair-choices hidden role="group" aria-label="Facade">
    <button type="button">Painted facade</button>
    <button type="button">Bare brick</button>
  </div>
</section>
```

```css
#wall { --pair-ratio: 16 / 9; --pair-time: 420ms }
@media (max-width: 40rem) { #wall { --pair-ratio: 4 / 5 } }
```

```js
import {mountPair} from './pair-view.mjs'
// measurements is the JSON result or your measured object.
const view = await mountPair(document.querySelector('#wall'), measurements, {
  focus: (w,h) => w < h ? [.53,.48] : [.5,.48],
  initial: 0,
  maxError: 3,
  onFallback: error => console.warn(error.message)
})
// view.select(1) selects bare brick. Call view.dispose() on unmount.
```

Choose the focus inside the overlap, in fractions of the base width and height. Set `zoom` above 1 only when a closer view adds information. For an asynchronous mount use an AbortSignal in `signal` and abort on cleanup. A load failure or invalid input rejects the promise. Keep the two original figures and log the cause. If the fit misses by more than `maxError` on a resize, the component restores the figures and calls `onFallback`. Recheck the marks before mounting again.

For your own treatment import `registerPair` from `paired.mjs`, call `const match = registerPair(measurements)` once and `const fit = match.frame(width, height, {focus:[.5,.48]})` on each resize. Apply `fit.base` and `fit.second` to the respective image styles with `Object.assign`. Position both images at the top left and remove any max-width or max-height. Clip the wrapper, leaving the image transforms alone.

## Check the result

- `match.error` and `match.errors` report the largest and individual errors in base pixels. The default fit rejects errors above 0.6% of the shorter base side. `fit.error` is the maximum in displayed pixels. This measures only the chosen landmarks.
- Inspect the two reserved marks and the subject at the smallest phone width and a wide desktop. Toggle repeatedly. Watch the centre and the edges. If they jump, correct the measurements or show both views separately.
- A manual choice must stay put during subsequent scrolling. With reduced motion, show the complete state immediately. Keep both labelled buttons and an informative caption.
