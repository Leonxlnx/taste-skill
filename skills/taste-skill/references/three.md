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
  materials, correct proportions and clean edges, or the page takes `photo-bleed`. The bar before it ships (clean-10a;
  r26 Nordlicht's lamp "looks like a bent pipe", r25's modelled lamp scored 7.5): it reads as the brief's object at
  1440 and 390 (its form, its material, its light), checked in the close look against the kit's craft pairs
  (`references/craft.md`); one that does not is replaced by a photographed stand-in of the category.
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
  both counts as engineered only when it names a mechanism (a motor, a battery, a sensor, a chip). One exception:
  wheel-thrown or turned goods with no photographs of the maker's own work take `thrown-piece` (below).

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

## The stage

A 3D object on unbroken white reads as a demo. On a pale page ground (white, cream, light grey) the runtime draws a
stage behind every piece: a ground tone of the palette (the page ground with a little of the accent and a step toward
the ink), a soft pool of light behind where the object first stands, and a floor that deepens toward the foot of the
frame, with the piece's contact shadow on it (`kit.stageTexture`, the scene's background, so glass sees it through
its transmission). On a dark or coloured ground the page's own ground is the stage and the canvas stays clear: give
the scene that ground (`data-ground`, the colour idea's dark stage) rather than leaving the object on white.
`data-three-stage="on"` or `"off"` on the host decides it; `--three-stage-tone` sets the ground tone and
`--three-stage-light` the pool's centre (`50% 40%`). Remake the poster and the stills after changing the stage:
they are read from the canvas. Metal objects (`material` metal, steel, aluminium, chrome) take the metal studio by
default (`kit.studioEnv`), so they never mirror a white room.

## What the runtime does

Nothing loads until the host is within 300px of the screen; frames are drawn only while some of the host is on
screen and the tab is visible; the pixel ratio is capped at 1.5. The poster image sits under the canvas until the
first frame and stays when WebGL fails or `prefers-reduced-motion` is set (then Three.js never loads). Make the
poster with `node scripts/three-poster.mjs <page.html> --out poster.webp` (headless Chrome on the CPU, the piece's
first frame at the host's size, DPR 1.5, 10 to 50 KB).

## Cost

Three.js adds about 690 KB of JS (171 KB gzipped) on a page that shows a piece. As the dealt big piece (on any kind
of page) it has its own line in perf.mjs: three.js, kit.js and the piece, loaded lazily where the piece runs (kit.js
imports three.js when the piece mounts; a phone showing the stills loads none of it), WARN above 850 KiB and FAIL
above 950; the rest of the page's JS keeps perf's usual line (`perf.md`). Loaded eagerly, every byte counts on the
JS line. Per frame the pieces stay under 30 draw calls and 100k triangles (measured
numbers in each header). No shadow maps, no post passes.

## A pinned piece of several beats (the big piece)

- Markup: `<section data-three-track style="--three-track: 400svh">`, the host filling `.three-stage`, and one block per beat, `<div data-three-caption="0.24 0.4" data-three-side="right">` holding `<img class="three-still">` and the words. The window is the rest of that beat's view; put each caption on the side the object leaves free, never over it. Hold 2 to 4 screens with one view a beat, 3 or 4 beats (a track of 300 to 500svh: the exemplar `assets/exemplars/aster` holds 500svh).
- The stage pins only where the runtime sets `.three-pin` (fine pointer, 700px and wider, no reduced motion, WebGL). Everywhere else, and with no script, the same markup is a sequence: each beat its still and its words. Make the stills with `node scripts/three-poster.mjs page.html --out stills/beat.webp --beats 0,0.3,0.52,0.74 --portrait 390x440 --opts '{"centre":true}'` and give phones the portrait set through `<picture>`.
- HTML that moves with the model reads `--three-p` on the track, or `mount(el, piece, { onProgress })`. An HTML stage with no 3D uses the same track and captions: `import { stage } from 'assets/three/kit.js'; stage(track, { onProgress })`.
- The next section slides over the stage with `data-three-cover`; leave the last fifth of the progress empty for it. Any other layer over part of a live canvas takes `.three-cover` (headless software GL blanks the canvas under a fully opaque layer).
- Beats of a custom piece: `kit.keyed(views, ctx.p)`; each view rests 0.03 either side of its key.

## Metal, and objects modelled for the page

- Steel, aluminium, chrome: `kit.studioEnv(ctx, { preset: 'metal' })`, `kit.brushed(ctx, ...)`, geometry from `kit.lathe` / `kit.sweep` (they write the tangents anisotropy needs and wind faces outwards), `kit.footOcclusion` plus `kit.contactShadow`. A metal object lit by the page-ground studio is black on a dark page.
- A 3D object reads as computer graphics when it has a plastic sheen, nothing in its reflections and thin effects; on
  unbroken white it reads as a demo. One light, a ground tone, a floor and the contact shadow make it a photograph. Judge every still beside a photograph of the real material before you call it finished.
- Handmade and organic goods (ceramics, food, textiles, plants) keep photographs; the 3D opening is for made, engineered objects, and for thrown pieces without photographs (below).

## Thrown piece

Without the maker's photographs a pottery brief has no right photograph: free archives hold museum antiques. A thrown vessel is a lathe profile, and its story (thrown, dipped, glazed) is a held stage, so
the vessel in code is the page's main picture: `data-big="thrown-piece"`, `data-scene="object"`.

- Markup as in `assets/three/thrown-piece/demo.html`: a track of 500svh at most (a hold of 4 screens), one caption per beat, stills and a poster
  from `three-poster.mjs --beats <data-three-keys> --portrait 390x440 --opts '{"centre":true}'`.
- Options: `shape` (bowl, plate, cup, vase, or `points` as a profile in cm), `glazes` (two to four: white, celadon,
  green, blue, amber, tenmoku, rust, black, palette colours, or the plan's `{ name, hex }` entries, each keeping its
  preset's pooling and gloss in the plan's colour), `clay` (buff, white, red), `shift`, `views`, `order`. From the
  plan, paste `{"shape": big.form, "glazes": big.glazes}` into `data-three-opts` as it is.
- `order: 'finished-first'` (default): the hero is the finished piece in the first glaze, a product shot; then the
  throw as a flashback (wet clay half pulled on the bat), the raw speckled clay, the dip (the glaze climbs from the wax
  line to the rim), each other glaze, and the first glaze again, so the close calls back. `'throw-first'` starts on
  the wet clay. The keys land on the host as `data-three-keys`; use them for caption windows and `--beats`.
- Ground: a pale ground takes the runtime's stage; the colour idea's glaze grounds (`data-ground`) work too, the canvas
  stays clear over them. Each glaze's ground is a deeper or lighter tone of that glaze (the same hue, lightness about 0.2
  away, the plan prints the hex), so the glazed piece stays visible on it; never the glaze's exact colour behind it.
- A custom piece builds on `kit.vessel(ctx, opts)` (`set({ throw, wet, dip, glaze, next, mix, sun })`) and
  `kit.studioEnv(ctx, { preset: 'ceramic' })`; surfaces stay procedural (no texture images).
- Judge each still at 1440 beside a photograph of the real glaze: speckle through the glaze, pooling in the well, a
  lighter rim, the raw foot, one soft shadow. Photographs only for in-use scenes of the right subject.
