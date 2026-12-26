# Change the crop and line breaks in place

Copy `reflow.mjs` next to your script. TypeScript can use `reflow.d.mts` beside it. Use a photo you own and describe it in the alt text. Load the CSS before calling `flowingText`.

```html
<div class="stage">
  <article class="page">
    <img src="./orchard.jpg" alt="Pear trees in blossom beside a stone wall">
    <h1>Inside the <em>spring</em> orchard</h1>
  </article>
</div>
<label>Format
  <select id="format">
    <option value="card">Card</option>
    <option value="poster">Poster</option>
    <option value="spread">Spread</option>
  </select>
</label>
<script type="module" src="./page.mjs"></script>
```

```css
.stage { position: relative; height: clamp(16rem, 66vh, 52rem); }
.page {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  overflow: hidden; background: ivory; color: #162f23;
}
.page img, .page h1, .page .word { position: absolute; top: 0; left: 0; }
.page img { object-fit: cover; max-width: none; }
.page h1 { margin: 0; background: ivory; font: 400 1rem/1 Georgia, serif; }
.page .word { display: block; width: max-content; white-space: pre; }
```

```js
// page.mjs
import { createReflow, flowingText, mix, ease, turnLines } from './reflow.mjs'

const viewport = document.querySelector('.stage')
const page = viewport.querySelector('.page')
const image = page.querySelector('img')
const heading = page.querySelector('h1')
const select = document.querySelector('#format')
const title = flowingText(heading, { leading: .98, cap: 1 })

function layout(format, { width, height }) {
  // Page aspect ratio, image share and horizontal focal point in percent.
  const [aspect, share, focus] = {
    card: [1, .57, 48], poster: [.7, .66, 62], spread: [1.65, .53, 38]
  }[format]
  const h = Math.min(height, width / aspect)
  const w = h * aspect
  const side = format === 'spread'
  const crop = side ? [0, 0, w * share, h] : [0, 0, w, h * share]
  const panel = side ? [crop[2], 0, w - crop[2], h] : [0, crop[3], w, h - crop[3]]
  const pad = Math.min(panel[2], panel[3]) * .1
  const box = [pad, pad, panel[2] - 2 * pad, panel[3] - 2 * pad]
  const run = title.fit(box, { align: side ? 0 : .5, maxLines: side ? 4 : 2 })
  return { page: [0, 0, w, h], crop, focus, panel, run }
}

function place(element, [x, y, w, h]) {
  Object.assign(element.style, {
    width: w + 'px', height: h + 'px', marginLeft: x + 'px', marginTop: y + 'px'
  })
}

const player = createReflow({
  viewport, initial: select.value, layout, texts: [title],
  interpolate(a, b, t) {
    const p = ease(t)
    return { ...mix(a, b, p), run: turnLines(a.run, b.run, p) }
  },
  render(frame) {
    place(page, frame.page)
    place(image, frame.crop)
    place(heading, frame.panel)
    image.style.objectPosition = frame.focus + '% 50%'
    title.paint(frame.run)
  }
})
const change = () => player.update(select.value)
select.addEventListener('change', change)

export function dispose() {
  select.removeEventListener('change', change)
  player.destroy()
}
```

## Boundaries

- Size the viewport independently of the page. Leave it unscaled and free of borders and padding. Rectangles use local CSS pixels in `[left, top, width, height]` order. Keep the inline emphasis elements static.
- Use one short, left-to-right Latin heading or quote per run. Allow up to 48 words and 512 UTF-16 units, ordinary spaces, punctuation, digits and inline `span`, `em`, `strong`, `b` or `i`. Keep punctuation with its word inside one text node. Supply trusted markup or set plain text through `textContent`. Leave links, controls, hard breaks and editable text outside.
- `gap`, `leading` and `cap` are in ems. The fit balances up to nine lines. `align` ranges from 0 to 1 and `maxSize` is in pixels. Leave room for italic overhangs and descenders. Check legibility at the narrowest size. Shorten text or change the split if it gets too small.
- Return fresh frames of finite numbers in matching arrays and records. Keep one position per word. `mix` interpolates linearly. `turnLines` bends paths between fits of the same words. `duration` defaults to 720 ms. A new `update` starts at the last paint. Use `update(next, { animate: false })` to snap.
- Resize and reduced motion settle on the latest state. Runs in `texts` are measured again after fonts load and on `refresh()`. Call `refresh()` after changing font styles or revealing a hidden run. For separately managed runs call `measure()` before refreshing and `destroy()` at teardown.
- Call `dispose()` before unmounting or replacing the words. It cancels motion, removes listeners and restores the original text nodes and font size for owned runs. Your renderer owns the other inline styles. If the page stays mounted, reset those styles yourself.

In a browser, switch formats mid-motion, resize and check the crop, word edges and reduced motion.
