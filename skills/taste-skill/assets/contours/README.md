# Letter contours

Use this for a short display word when its shape can carry meaning. A word can open out like a folded programme, respond to a recording or leave a repeated outline that becomes the next image mask. Keep the project's face, ink and line weight. Leave reading text and controls alone.

The full Git install includes a local editor. Open the path it prints.

```sh
node "<skill>/scripts/contour.mjs"
```

Type a word and optionally pick a local WOFF2 you have permission to use. Check small counters and spacing at phone size. Lower the contour count if lines merge. Try the flat SVG first. The paper colour is only a preview. Both image exports have transparent backgrounds. Keep the readable word in the page, hide the duplicate artwork from assistive technology and avoid letting it shift the layout.

## Use the same shapes in motion

Save **Outlines** beside the emitted `contour.mjs` and `contour.d.mts`. The JSON contains paths and settings. There is no font or external URL in it. Load your local export once. The expensive offset calculation happens in the editor.

```html
<h2>Sound</h2>
<canvas data-contours aria-hidden="true" width="1800" height="900"
  style="display:block;width:100%;height:auto"></canvas>
```

```js
import { plate, paint } from './contour.mjs'

const response = await fetch(new URL('./outlines.json', import.meta.url))
if (!response.ok) throw Error('Missing local outlines')
const { set, options } = await response.json()
const art = plate(set)
const canvas = document.querySelector('[data-contours]')
const ctx = canvas.getContext('2d')
function frame(phase) {
  const turn = options.turn + .52 * Math.sin(2 * Math.PI * phase)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  paint(ctx, art, { ...options, turn, phase })
}
frame(options.phase)
```

For React, import the JSON with your bundler and build the plate once on the client. A font or canvas failure should leave the real heading available. Skip automatic movement in reduced motion. Keep a static SVG visible instead. Dispose any [scroll driver](../continuity/README.md) on unmount.

- `phase` traverses one cycle from 0 to 1. `turn` sets the lean from −1 to 1. `depth` accepts 0 to 1.35. The projection bounds stay fixed throughout.
- `pressure(level)` optionally returns 0 to 1 for each line. Level runs from 0 at the face to 1 at the far edge. To show a recorded impact, sample the envelope a little earlier for each successive level. Use actual playback time. Stop drawing when paused or off screen.
- `face`, `line` and `side` take six-digit hex colours. For an outline on a photo, `wake` and `twist` keep the space between lines clear. The editor uses the same module as the export.
- `x`, `y`, `width` and `height` in `paint` are canvas units. Match a different canvas by replacing the exported width and height in your options. Clear only the target area when composing over an existing background.

## Make the artwork directly

In a browser, wait for the real face. Fit one short word at a time. Reuse the result across sizes.

```js
import { lettering, printSVG } from './contour.mjs'
await document.fonts.load('630 120px "Display"', 'Sound')
const set = lettering('Sound', {
  family: '"Display", sans-serif', weight: 630, tracking: -.04,
  steps: 18, reach: .38, spacing: 1.2
})
const image = printSVG(set, {
  style: 'press', face: '#0b1821', side: '#147291', line: '#fffaf2'
})
```

`reach` is a fraction of visible letter height. Tracking is in em when supported by the browser. `steps` counts added contours, up to 63. Keep the default resolution unless a fine shape needs more precision. For a different alpha mask, `lines(imageData, offsets)` returns closed loops of alternating x and y values per distance. Supply increasing offsets in pixels, negative inside. Leave clear padding for the largest outward offset. Open paths at the edge are skipped. The mask limit is 2.4 megapixels.
