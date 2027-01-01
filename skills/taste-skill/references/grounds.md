# Grounds from the client

A page that keeps its hero on a pale flat ground with a boxed photo reads as a template. Studied sites keep most of the first screen under a made picture that names the client: the place photographed, the material close up, light falling on a real surface, the land as a map, the mark set large. `assets/grounds` makes those pictures from code with the page's own colour tokens; `scripts/ground.mjs` lists, deals, makes and checks them.

## The rule

- **One ground idea a page.** It comes from the client's material, place, product or mark, never from a wish for texture. It fills the hero as its picture, may come back in one band or in the close, and the sections between stay flat in the palette's tones.
- **The picture side reads from across the room.** A visitor sees the idea at a glance: real light and shadow, a real tonal range, a clear shape or edge. A ground that looks like a blank page at 1440 wide is not a ground.
- **The text side is calm.** `data-quiet` (left, right, center, top, bottom) tells the ground where the words sit; the ground is thin, fine or plain there and full elsewhere. The nav strip stays calm too.
- **No empty half.** A texture does not fill half a hero. Use a composition (below): the ground is the picture over the whole screen, or a centred statement sits in it, or a photograph of the client stands beside a surface.
- **The brand colour as a ground is small and muted.** On a calm page (quiet or lively) it stands on one section of about 1.2 screens at most, at the page's end (the last scene, as TE's black finale and Casa Momo's cream end: a block between two sections of the page ground is a flip), and only a section whose content fills it, a third of it empty at most: a picture beside the words, the object large, a close part made for the brand ground; never a form, the prices or a lone line on it, so a page that ends on its form takes another colour idea (clean-9c; r25 Osteria: the booking form on olive, "half a screen of dead green"; the gate's `form-slab` FAILs a form on a colour, `block-empty` a coloured block whose content's box fills under 43% of it), never the pricing and the close together, never a held stage or its half, and only where the brand colour is muted (OKLCH chroma 0.04 to 0.11, lightness 0.28 to 0.80: moss, teal, olive, walnut, navy); a saturated accent stays on the buttons, the links and one figure, and the palette's opposite ground is a near-neutral. The button on that ground fills with its ink at 4.5:1 or more, never a lighter tint of the same hue. The plan's colour idea line deals the one scene; the gate's `accent-wide` FAILs more (r24 Tracewell: the pricing and the close in safety orange, "a dead lower half"; Feld: six crimson frames).
- **Changes are cuts** at the section edge (`changes` in `index.json`: a cut, one shaped edge a page, one scroll-driven wipe a page). Never a fade between two grounds.

## Roles and compositions

Every ground in `assets/grounds/index.json` names its `role` and the `compositions` it supports.

- `picture`: the ground is the hero picture. `surface`: felt on the text side only (paper, limewash), always beside a photograph of the client, never the hero alone.
- `full-bleed`: the ground covers the hero; the headline sits on its calm part.
- `statement`: a centred headline (one or two lines, large) with the ground calm in the middle and full around it.
- `photo-beside`: a split hero. The client's photograph bleeds off the top, the free side and the bottom, about half the width, with no margin and no box; the nav sits in the text column; the surface carries the text side.
- `crop`: the brand mark larger than the screen in the accent, bleeding off the free side and the bottom.
- `screen-bleed`: software only. The page's own product screen, large, runs past the box's right and bottom edges; one region of it in focus under or beside the headline, the rest falling off. See "The product screen" below.

## The kit (17 grounds)

| Family | Grounds | Says |
| --- | --- | --- |
| material | paper (surface), limewash (surface), terrazzo, metal | what the client makes or builds with |
| light | window, leaves, sky | a room with sun, a garden, open air over the sea at a time of day |
| place, brand | topo, mark | the land the client works in, the client's own mark |
| photo | photo, duotone, halftone, dither | the client's real photograph, treated for the text (photo under light words; duotone and halftone pressed to the palette's light, so the words take the palette's ink: a bleed hero over one keeps it, never white). Duotone is dealt only when the brief asks for it by name: photographs keep their own colour |
| shader (tech only, WebGL) | flow (cool or neutral accents only), bars, dots | a product on a screen: data in motion, speed, counting |
| product (software, devtool, app) | screen | the software itself: the page's own product screen at full bleed |

Cut after a look at full size: linen (a grid at small scale), stone (read as cloth), studio sweep (an empty backdrop without its object), a two-tone colour field (a plain diagonal gradient), the mark as a repeated pattern (wallpaper), a stoneware glaze (its runs read as a curtain, the drip line as a cartoon), a perforated sheet (a dot grid or a halftone fade at 1440). A photograph of the cloth, the stone, the pot or the wall does those better: a pottery gets `photo` of its own pots, a climbing hall its own wall.

## Use

```
node scripts/ground.mjs deal --page place --brief "guesthouse on the dyke, rooms with morning sun" --palette flour-terracotta
node scripts/ground.mjs make window --palette flour-terracotta --out site/
node scripts/ground.mjs check site/index.html
```

`deal` gives three grounds from different families with the brief's words that call each and its compositions. `make` writes `grounds.css`, `grounds.js`, `tokens.css` and a snippet:

```html
<link rel="stylesheet" href="grounds.css">          <!-- after system.css -->
<script src="grounds.js" defer></script>
<section class="ground" data-ground="window" data-quiet="left" data-seed="3"> ... </section>
```

A ground goes on a section or a block inside the body. `data-ground` on `<html>` is the page tone of `system.css` (sky,
sage, painting), not a ground: `grounds.js` never paints the root or the body.

Attributes: `data-src` and `data-focus` (photo grounds), `data-time` and `data-horizon` (sky), `data-mark` (a path in a 100 x 100 box) or `data-initials` (mark), `data-motion="sway"` (leaves), `data-plant="none"` (window without the pot plant), `data-edge` with `--gr-next` and `data-change="wipe"` with `--gr-prev` (changes). Tones: `--gr-a` base, `--gr-b` second tone, `--gr-c` third, `--gr-ink` detail; each ground sets its own defaults from `--bg`, `--surface`, `--ink`, `--muted`, `--accent` in `grounds.css`. Light grounds (`palette: light`) go on a light band of a dark page.

A treated photograph (`photo`, `duotone`, `halftone`, `dither`) is the ground's own box: `data-src` names the file, `role="img"` and an `aria-label` say what it shows, and the same photograph as an `<img>` inside `<noscript>` stands for a page without script. Never an `<img>` under the painted ground: the canvas covers it, and the gate's `empty-visual` FAILs a picture that shows nothing (r23 Feld: its duotone painted over the hero's `<img>`, and the builder found this form only after two rounds).
```html
<div class="hero__bg" data-ground="duotone" data-quiet="none" data-src="assets/img/hall.webp" role="img" aria-label="The hall in timber, the morning light on its floor">
  <noscript><img src="assets/img/hall.webp" alt="The hall in timber, the morning light on its floor"></noscript>
</div>
```

## The product screen (`screen`)

The software pages that read as finished carry the product itself at full bleed: the real app, large, cut by the edge of the screen. `screen` sets the page's own product screen that way; it paints nothing.

```html
<section class="ground hero" data-ground="screen" data-big="screen" data-quiet="top" data-scroll="scrub" data-range="exit" data-push="in">
  <div class="copy"><h1>...</h1><p>...</p><a class="btn" href="#">...</a></div>
  <div class="gr-screen" role="img" aria-label="What the screen shows, in one sentence">
    <div class="app" inert aria-hidden="true"> ... the app at its own width, 1200 to 1440 px ... <div data-screen-focus> ... </div> ... </div>
  </div>
</section>
```

- The gate reads the cut screen as one picture (no edge or containment finding inside it) only when it is the dealt big piece: `data-big="screen"` on the ground's section or in it. A `.gr-screen` class on a page's own app, outside a screen ground, is judged like any part.
- The screen is HTML the page builds, under the same rules as every mockup: few words, real data, one-colour icons, no bezel, no window dots, no glow, no floating chips or toasts over it, one 1 px edge at most. Build it at a desktop width; it is a picture, so it does not reflow.
- `data-screen-focus` marks the one region the story is about (the transcript with the tagged line, the diff, the board); `data-screen-focus-narrow` the in-focus row or panel inside it (the tagged line with its tag). `grounds.js` scales the screen so the focus takes about two thirds of the free width (up to 1.25x), puts it under the text (`data-quiet="top"`) or beside it (`left`), and lets the rest run past the right and bottom edges, where the box crops it. No word of the app is drawn under 12 px (`data-screen-text`): a picture of an app at 8 px is grey noise. Where the focus no longer fits at that size (tablets, phones), the ground crops to the narrow region at the text's left edge with a few rows above it for context; everything else is cut by the box. A screen that runs past the left edge fades in toward the focus, so no sliver of a cut side bar shows.
- The push: with `assets/motion` on the page, `data-scroll="scrub" data-range="exit"` gives `--m-p` from 0 at the top to 1 as the hero leaves; `data-push="in"` grows the screen 4% toward the focus and lifts it 2%, `tilt` tips it back 6 degrees into depth, `none` holds it. Still under reduced motion and without motion.js. No third scroll runtime.
- One screen a hero. The sections after it stay flat and show other parts of the product at their own size.

## How they are made

- Textures are seamless tiles (periodic noise, strokes drawn wrapped); light, sky and fields are drawn once at the box's size with a triangular dither of one level (no bands).
- Light is built from a drawn shape (a window with its bars, branches with leaves), skewed by the sun, blurred twice and blended sharp near the occluder and soft far from it; warm in the light, cool in the shade.
- Photographs: graded toward the palette, a scrim measured so the text reaches 7:1 on the brightest part under it.
- Shaders: start when in view, stop off screen, pixel ratio capped (1.5, 0.75 for the soft ones), a still before they start and when WebGL fails, the still under `prefers-reduced-motion`.
- No image files, no third-party code. Paint cost 20 to 450 ms on a headless CPU at 1440 x 900.

## Blind printing on paper

Stationers often press a botanical outline into the unprinted margin of a sheet. [BLOOM](https://www.printforlove.co.uk/bloom) leaves the type clear of the border. [Ink Tales](https://inktalesletterpress.com/pages/tale-of-paeonia) uses a floral die with a single ink. Only use this when the client actually has printed matter, such as a card, a gift wrap or a ticket.

Start with the `paper` ground. Draw one existing brand shape on a transparent canvas at twice the intended display size, with a clear margin larger than four bevel radii. White on an opaque background will leave a solid plate. Use the alpha channel as the die. With the module copied from `assets/prints`, this generates the optional transparent pass at build time.

```js
import { impression } from './impression.mjs'

function press(ctx) {
  const {width, height} = ctx.canvas
  const {data} = ctx.getImageData(0, 0, width, height)
  const coverage = Uint8Array.from({length: width * height}, (_, i) => data[4*i+3])
  const plate = impression({width, height, coverage}, {
    cut: 'deboss', light: 230, radius: 3, strength: .45, shade: '#613e33'
  })
  const pass = document.createElement('canvas')
  pass.width = width
  pass.height = height
  const result = pass.getContext('2d')
  const imprint = result.createImageData(width, height)
  imprint.data.set(plate.pixels)
  result.putImageData(imprint, 0, 0)
  return pass
}
```

Save the pass as transparent WebP or PNG. Attach it to the edge of a figure, outside the text. A narrow photo can take a smaller crop. Check the printed silhouette at both phone and full size with the heading visible. Keep navigation, names, prices and instructions in the document. Hide the decorative pass for forced colours and in print. For an interface, keep the pattern off the data area.

## Check

`ground.mjs check <page.html>` hides the text, shoots the page and measures, under every text line: contrast at the darkest 5% of the ground (4.5:1, large text 3:1) and how busy it is (lightness spread above 24 fails); tile seams at the tile period; banding (long flat runs stepping one to three levels); console errors; paint time. Pictures standing on the ground (img, video, canvas) are left out of the seam and banding scans. Exit 1 on a FAIL.
