# Drawing

A page that shows no photographs draws its pictures. Read this before any self-drawn picture larger than an icon.

## What went wrong before

On earlier test pages the drawn pictures were small and sat in boxes on a white ground: a stone as an ellipse, a mascot as a blob with a gradient, a chart as grey rectangles, an island map of blobs with an unlabelled loop. The misses were always the same: no real proportions, outlines of nothing, a soft gradient across the bounding box, no stroke system, no labels, no named subject. Pages that are remembered do the opposite: the picture fills the screen and it is clearly the client's place, product or route.

## Rules

1. **Draw only what the client is, makes or where it is.** The shore for the sailing school, the street for the bakery, the route for the courier, the bottle for the cellar. No abstract shapes, no blobs, no figures that stand for an idea.
2. **Big, or not at all.** A drawing is a scene that fills the viewport (the hero, and one or two more full-bleed moments), or a pattern from the client's mark on a whole band. A lonely object in a box on white is the old mistake; an object from `draw.mjs make object` sits large on a coloured band or inside a scene, never as a spot illustration in a card.
3. **One hand per page.** One sun (`--sun`, upper left unless the story says otherwise), three stroke weights by role (1.8 silhouette, 1.1 parts, 0.7 hatching and guides), three tones a material, every colour from the palette, the accent on the one thing the client is about. The same hand returns down the page: the hero's scene, the map of the place, the pattern from the mark.
4. **Depth by overlap, value and one light.** A horizon or a ground line, far planes close to the sky's tone, near planes in the full tone. Every volume has its lit face in the page's tone and its shade face one step toward the shade (hills and mountains too: the flank turned from the sun); everything standing casts its shadow on the ground away from the sun, long when the sun is low; the sun disc sits on the sun's side at its height. One shade step for all of it, flat, no second shade. Never a row of objects floating on white.
5. **Named.** Every drawing carries `role="img"` and an `aria-label` that says what it shows.
6. **Never beside photographs.** A page draws or photographs. A pattern from the mark may accompany photographs; a drawn scene, map or object may not.
7. **Keep the sky calm.** The upper part of a scene is empty on purpose: the headline sits there, in the ink colour, at most two lines.

## The generators

`node <skill>/tools/draw.mjs list` prints kinds and presets. `node <skill>/tools/draw.mjs make <kind> --preset <name> --from index.html --out assets/<name>.svg` draws in the page palette (`--palette <id>` or `--colours "#bg,#ink,#accent"` also work); `--seed` varies the composition, `--ratio tall` composes for a phone.

| Kind | Presets | Use |
| --- | --- | --- |
| `scene` | `shore`, `street`, `valley` | The hero ground or a full-bleed story moment. `valley --places "Depot,Mill bridge,Arden"` marks stops along the road. |
| `map` | `town`, `district` | Where the client is and the way there: `--places "Workshop,Market hall,Quay"` draws the route between them in the accent. |
| `mark` | `field`, `mirror`, `crop` | A pattern from the client's own mark: `--initials HK` (built as shapes, no font) or `--mark-path "M..." --mark-box "24 24"`; `--ground page|colour|ink`. `--out x.css` writes one tile as a background class. |
| `object` | `carton`, `phone`, `laptop`, `chair`, `table`, `shelf`, `house`, `block`, `room`, `bottle`, `beer`, `jar`, `can`, `dropper` | The product at real proportions, axonometric or as a side view with its measures. `--name` sets the label, `--dims off` removes the measures. |

Light: `--sun <degrees>` is where the light comes from on the page (300 the upper left, 60 the upper right; a scene with the sun on the right is drawn mirrored, its words stay readable), `--sun-height <5-80>` how high (32 by default; 10 to 18 for a morning or an evening page: long shadows, the sun disc near the ridge). Maps take the same flags: blocks cast their shadow on the streets, courtyards hold the shadow of their sun-side walls.

Surface: `--surface paper` marks the drawing to be printed on the grounds kit's paper (the kit's one grain, `references/grounds.md`): wrap the inline SVG in `<figure class="ground gr-print" data-ground="paper">` with `grounds.css` and `grounds.js`; the fibre shows through the flat tones, felt rather than seen. Never a second grain or a filter in the SVG.

Placement: inline the SVG, give the wrapper the section's full width and a height (`100svh` for a hero, `70svh` for a moment) and set `svg{width:100%;height:100%}`; the drawing crops itself to the box (`preserveAspectRatio="xMidYMid slice"`). Serve the wide composition from 700 px up and the tall one below it. Put text over the calm part only, and check its contrast there.

A scene that does not exist as a preset is drawn by hand in the same way: the planes first (sky, far land, middle, near), then the built things with a lit and a shaded side, then the one thing in the accent. If it cannot be drawn to this level, use a map, a pattern from the mark, or photographs.

## Check

`node <skill>/scripts/svg-quality.mjs index.html` reads the page's drawings: `unnamed`, `drawing-with-photo`, `stroke-weights` (more than four line weights in one drawing), `blob` (closed curves only) FAIL; `page-hands` and `jitter` WARN.
