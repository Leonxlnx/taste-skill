# Fold lettering into steps

Use for a short phrase that can stand as a physical object. Give each line a purpose. A handle on a machine might become a line of type. An instruction can turn to show the order of three cuts. If the project needs its own alphabet, keep the real face.

The cut alphabet is specific to this tool. It accepts one to four lines of A to Z and spaces, up to 14 characters per line and 32 total. It draws its own uppercase contours, cuts out the counters and lights each wall. Unsupported text stays in the HTML. Never drop accents or punctuation to fit.

```html
<button class="block" type="button" disabled>
  <span data-line>Set</span>
  <span data-line>Type</span>
</button>
```

```css
.block {
  width: min(100%, 38rem);
  aspect-ratio: 1.25;
  display: grid;
  place-content: center;
  position: relative;
  padding: 0;
  border: 0;
  color: inherit;
  background: transparent;
  font: inherit;
}
.block span { display: block; font-size: clamp(2rem, 8vw, 6rem); }
.block[data-cut] { cursor: grab; touch-action: pan-y pinch-zoom; }
.block[data-cut] span { opacity: 0; }
.block canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.block:focus-visible { outline: 3px solid currentColor; outline-offset: 4px; }
@media print {
  .block[data-cut] span { opacity: 1; }
  .block canvas { display: none; }
}
```

```js
import { chromatype } from './chromatype.mjs'
const cut = chromatype(document.querySelector('.block'), {
  ink: '#113c46',
  accent: '#c83c20',
  accentLine: 0
})
```

Use the brand ink in six-digit hex. An optional accent goes on the last line unless you set a zero-based index. Omit it for one material. Check the thinnest counter at phone size and the lightest edge on the background. Keep the visible words in the accessible name. Put an instruction such as “Drag to fold” alongside the control if needed.

A tap or Enter toggles the object. Right or End folds it. Left, Home or Escape opens it. A horizontal drag follows the hand. With reduced motion a gesture chooses the final pose. `folded: true` starts folded. `setFolded(true, true)` skips the tween. The optional `onChange(folded)` also runs at mount. Call `cut?.destroy()` on unmount or before replacing the words. It restores the disabled state and removes the canvas.
