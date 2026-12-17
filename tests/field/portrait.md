# When a wide picture gets too small

A wide map can fit perfectly in the column and still be useless on a phone. Compare the direction of travel at [Trois Pas de Côté](https://anniversary.troispasdecote.fr/) at two widths. On [Fhoke](https://www.fhoke.com/) look at the first piece of work in relation to the introduction. Sometimes the space belongs to the next thing you can see or do.

Try a wide route in `terrain`. Walk from the dock to the light. On a tall phone run the path up the screen. Redraw slopes and trees in place so they still stand up. If the route changes, update the drawing, text and time together. Keep the written directions available.

## Optional second view

The `section`, `terrain`, `model-table`, `measure`, `instrument`, `track`, `window` and `stage` starts accept two direct children in `.work`. A single drawing still works. Use a second drawing only when it gives the reader a better view.

```html
<div class="work">
  <svg fill="currentColor" data-ts-wide viewBox="0 0 640 200" role="img" aria-label="The light is east of the dock.">
    <path d="M24 128 Q220 12 616 72" fill="none" stroke="currentColor" stroke-width="8"/>
    <text x="24" y="172" font-size="32">Dock</text>
    <text x="616" y="50" text-anchor="end" font-size="32">Light</text>
  </svg>
  <svg fill="currentColor" data-ts-tall viewBox="0 0 344 640" role="img" aria-label="The light is east of the dock.">
    <path d="M218 604 Q102 408 162 12" fill="none" stroke="currentColor" stroke-width="8"/>
    <text x="231" y="620" font-size="32">Dock</text>
    <text x="180" y="40" font-size="32">Light</text>
  </svg>
</div>
```

The example shows the same curve turned through a quarter turn with upright labels. The CSS picks the tall drawing at widths up to 1024px and aspect ratios up to 4:5. A portrait tablet can keep its wide navigation and show the taller view. Keep controls outside the two drawings. Share one state and use different IDs for every label, mask and gradient. A `viewBox` change in one SVG is another way to keep the drawing in sync.

Run `node tests/frame.mjs`. It turns one document across both boundaries for each pair and each drawing alone. It checks bounds, visibility and the state set by a shared button. Try the actual illustration with a thumb too. Can you follow the route, read the place names and pick the other path without zooming?

## When the phone turns sideways

At 666 × 320, a perfectly legible play button can sit below the frame. For `track`, put playback beside the frame and the scrubber across both columns. In `window`, let the drawing use the full height on one side. In `instrument`, keep the full width for the result and its input. These starts include a third grid from 480px to 760px at aspect ratios of 3:2 or wider.

Try playing a frame, changing a fabric or dragging a slider without scrolling the result out of sight. Check both orientations, including the longest real control label. If space runs out, let a secondary note move down.
