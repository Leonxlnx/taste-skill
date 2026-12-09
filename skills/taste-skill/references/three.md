# Three.js pieces

A 3D piece earns its place when it shows something real the visitor wants to look at: the product turning in light,
the place and the route across it, the inside of a device. On the studied pages that use WebGL (about a third of the
strongest ones) it is the hero's picture or one pinned turn, at full size, on the page's own ground; the rest of
the page stays flat.

## When it fits

- A product with a real shape: `product-turn` in the hero, the headline on the other side (`shift`), the object
  filling about 85% of the frame's height; or pinned on the turn's row as the plan's big piece (`data-big="product-turn"`),
  turning while its qualities pass beside it. The kit models a bottle, a can, a jar and a vase; another object is
  modelled in code on the same piece (a lathe profile, a tube along a curve, an extrusion), with the piece's light and
  materials, correct proportions and clean edges, or the page takes `photo-bleed`.
- A place crossed by a real route (a walk, a race, a valley, an estate): `terrain-flyover` as the hero, pinned in a
  track of about 260svh; two to four places on the route named in HTML (`data-three-at`).
- A device whose inside is the argument (repair, make, parts): `exploded-assembly` pinned in a track of about
  300svh; three to six parts named in HTML (`data-three-part`).

## When it does not

- As decoration: a floating shape, a random blob, particles, a spinning logo. No piece in the kit makes these.
- A second 3D piece on the page, or a 3D piece next to a big CSS or canvas scene. One per page.
- Text inside WebGL. Headlines and labels stay HTML over the canvas.
- A product the client does not make in that shape. The piece shows the real object or nothing.
- Photographs of the product next to the render: choose one. A product without photographs of the client's own is
  dealt the model as hero and big piece (`data-big`), and the same model is what the page's architecture holds
  (`pinned-chapter`, `snap-chapters`): closer, turned, another side for each quality. Library photographs on that page
  show use and setting only (a desk, a hand, a room, the workshop, the material close up), never the same kind of
  goods: that would be a second, different product. With the client's own product photographs the page is dealt
  `photo-bleed` and no render.
- Handmade and organic goods (ceramics, glazes, food, bread, textiles, leather, carved wood, plants, soap): modelled in
  code they read as CG. With photographs on the page they keep the photograph as hero and `photo-bleed`. The 3D opening
  is for made, engineered objects (metal, plastic, glass, a device, an appliance, a tool, a bottle); a brief that names
  both counts as engineered only when it names a mechanism (a motor, a battery, a sensor, a chip).

## Markup

```html
<link rel="stylesheet" href="assets/three/kit.css">
<!-- hero: progress runs from scroll 0 until the host leaves the top -->
<div class="three" data-three="product-turn" data-three-opts='{"shape":"bottle","label":"Name"}'
     data-three-poster="poster.webp" style="height: min(86svh, 820px)"></div>
<!-- pinned: progress runs over the track's scroll -->
<section data-three-track style="height: 260svh"><div class="three-stage">
  <div class="three" data-three="terrain-flyover" data-three-poster="poster.webp" style="height: 100svh">
    <h1>...</h1><div data-three-at="0.3">Place <span>2,665 m</span></div>
  </div>
</div></section>
<script type="module">import { mountAll } from './assets/three/kit.js'; mountAll();</script>
```

Colours come from `--bg`, `--surface`, `--ink`, `--muted`, `--accent` (or `--three-*` to override); type on a
label comes from `--font-display`. Options per piece: the header of its `piece.js` and `assets/three/index.json`.

## What the runtime does

Nothing loads until the host is within 300px of the screen; frames are drawn only while some of the host is on
screen and the tab is visible; the pixel ratio is capped at 1.5. The poster image sits under the canvas until the
first frame and stays when WebGL fails or `prefers-reduced-motion` is set (then Three.js never loads). Make the
poster with `node scripts/three-poster.mjs <page.html> --out poster.webp` (headless Chrome on the CPU, the piece's
first frame at the host's size, DPR 1.5, 10 to 50 KB).

## Cost

Three.js adds about 690 KB of JS (171 KB gzipped) on a page that shows a piece: over perf's JS warning line on its
own, so keep the page's other JS small. Per frame the pieces stay under 30 draw calls and 100k triangles (measured
numbers in each header). No shadow maps, no post passes.
