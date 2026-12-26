# Compare prints at the same scale

Use a measured, front-facing wall or a plain field of known size. Keep it fixed while the buyer tries a different format. For an angled photograph use the perspective tool `scripts/mount.mjs` instead. For unknown dimensions, offer the work on paper and omit claims about the room.

Run `node fit.mjs --example` in this folder. Pipe a JSON layout with `wall` and `items` into `node fit.mjs -` or import `hang` from a Node build script in the kit. Generate a layout for each option. Send the results to the page. A static preview only needs HTML and CSS.

```js
import {hang} from './fit.mjs';
const print = {paper:[30,40], pixels:[2400,3600], margin:2, rail:1};
const view = hang({wall:[200,150], center:[100,56], items:[print]});
const [item] = view.works;
```

Use positive lengths in a single unit, from 0.000001 to 10,000,000. Gaps, margins and rails may also be zero. All pairs are width then height, or horizontal then vertical. The entire wall image spans 200 × 150 cm here. Its top left is the origin. `center` is the middle of the whole row. Put it above furniture. Omit it to center on the wall.

Use `fit.css` and interpolate the two style strings into the markup. Keep the same full crop at every resolution.

```html
<div class="th-wall" style="${view.css}" data-resize>
  <img class="th-room" src="room.jpg" width="1600" height="1200" alt="">
  <div class="th-piece" style="${item.css}">
    <div class="th-sheet">
      <img src="river.jpg" width="2400" height="3600" alt="Boats crossing a dark river.">
    </div>
  </div>
</div>
```

- `pixels` describes the source after orientation. `margin` is the minimum clear space on **each** edge. In this example the whole image fits at 24 × 36 cm. The two side borders are 3 cm each. The top and bottom are 2 cm each.
- `rail` adds frame width **outside** the sheet. Use zero for bare paper. The example occupies 32 × 42 cm. This assumes a visible full sheet. Ask for the actual aperture if a real frame overlaps the paper.
- Give `items` one to 64 prints and set `gap` between outer edges. Repeat the piece for each result. Read `item.image`, `item.border`, `item.outer` and the row's `width` and `height` in the original unit. If a choice cannot fit, keep the previous one and explain why. The function throws instead of scaling down.
- Replace a piece's style when its size changes. Set optional `--th-frame`, `--th-stock`, `--th-shadow` on a parent. Omit `data-resize` for immediate changes. Only animate an existing piece. Decode new work before replacing it and ignore late responses.
- Keep the picture, selected controls, dimensions and price together. Give dimensions in text too. Check the smallest and largest size, with and without a frame. Keep lighting effects off the unaltered close-up.
