# Big scenes

A scene is the page's big moment (house rule 5, `motion.md`, The peak): a stage held on screen while at least half of it changes. Every page whose material fits a scene is dealt one, whatever its temper; `start.mjs plan` prints it on the `scene` and `big moment` lines. Where no scene fits, the plan deals a kit section that holds its stage instead.

**Which scenes a quiet page takes.** Every scene of intensity quiet or lively without WebGL: the type scenes that need no pictures (`light-flood`, `dot-becomes-the-full-stop`), the picture scenes (`sheets-tip-in-and-away`, `window-relay-with-stamps`, `through-the-openings`, `thumbnail-becomes-the-stage`, `raster-cut`, `scroll-turned-drum`), the product and interface ones (`one-figure-reforms`, `window-names-its-parts`, `film-shrinks-into-the-window`, `window-steps-through-states`, `product-plays-its-story`, `twin-image-scanner`, `instrument-dial-stage`, `route-journey`) and the closes. A bold or WebGL scene (`depth-card-flythrough`, `orbit-to-formation`, `powers-of-ten-pullback`, `descend-through-weather`, `shaped-window-over-fixed-world`) goes to a lively or loud page and to tech and gaming pages only.

**Dealt by the turn.** The plan ranks the scenes by what the story's turn shows (`story.md`, The turn: change, steps, journey, compare, scale, range, claim; `SCENE_SHOWS` in `scripts/moments.mjs`, or a meta's own `shows`), the turn's own kind first, and stands the scene on the turn's row. Recency only chooses among scenes of the same rank. A scene that shows none of the turn's kinds is not dealt (`moments.mjs pick --turn change,steps`).

**Held.** Six scenes show nothing of the client's content changing, so they are dealt only when the brief names them: `scatter-and-lock` (the photograph ends as it began), `type-flip-relayout` (the list is only re-set and reads as broken justification), `letter-bar-floods-the-ground` (a letter grows into a ground), `fly-into-the-shape` (the mark flies), `shaped-edge-ground-change` (an arch in the sky's colour rises), `peel-tear-and-drag` (a cloud deck and a plane tear through).

Deal only scenes that fit the kind and the available material. Pass actual counts with `--has names:16,pictures:3,series:4`. On a place, service or product page a bare `photo` counts as four pictures, because the builder fetches stand-ins anyway; the plan line then says how many photographs to fetch for the scene. Elsewhere a bare `photo` is one picture. A lively or loud page, or `--motion ask`, may also hold one moment, in another third of the page than the scene, with a plain section between. Keep the first action reachable.

```sh
node <skill>/scripts/moments.mjs pick --page product --sections 7 --carry photos,list --has photo,product,pictures:6 --scene deal
```

`--carry` names what the brief supplies. Use `words` for an existing statement, `list` for named items, `photos` for photographs that carry the page (the client's own, or the verified stand-ins `--has photo` lists), `steps` for a real sequence and `figures` for measurements. `--has` names the files or special material, including a product photograph, UI, film, logo, site, route or object. Supply `archive,pictures:N` for a large collection. Use the exact count whenever you know it. Each scene folder’s `meta.json` gives its content, needs, exclusions and phone treatment. The plan puts the scene on one row of your section plan (the `scene` and `big moment` lines name it): in the middle of the page, never the first section after the hero of a longer page or the close, never a row its own notes exclude (`avoidRows`: a scene that is not the work's showcase stays off a work row); no pattern or move is dealt to that row. A scene whose column or cut becomes the next section's ground (`after: "inverse"` in its meta: the letter bar, the dot) has the inverse ground dealt to the section after its row, dark on a light page and light on a dark one; the `scene` line names that section.

## What fits

| Scene | Material to bring |
| --- | --- |
| closing-line-in-a-field-of-words | At least sixteen real names and a closing line. |
| closing-object-turns | A product photograph and the closing words. |
| descend-through-weather | Two views of the real site, high and low. |
| fly-into-the-shape | The client’s mark and a photograph it can frame. |
| one-figure-reforms | A product interface, a sequence and real figures. |
| light-flood | One sentence in two short lines. No pictures. |
| dot-becomes-the-full-stop | One claim of four to six words. No pictures. |
| letter-bar-floods-the-ground | A statement of two to four words with a tall letter in it. No pictures. |
| type-flip-relayout | A list of names and one closing word. No pictures. |
| raster-cut | One photograph under a fixed headline. |
| instrument-dial-stage | Three pictured, measured items. |
| route-journey | An actual route with steps and distances. |
| page-lifts-off-closing-picture | A closing photograph. |
| panels-reproportion-on-arrival | Four photographs and four names. |
| powers-of-ten-pullback | A product interface with real levels of detail. |
| scatter-and-lock | One photograph whose subject reads when assembled. |
| scroll-turned-drum | Eight names and their eight pictures. |
| seam-pocket-gathers-the-words | Eight named items and a closing statement. |
| shaped-edge-ground-change | Two related photographs. |
| shaped-window-over-fixed-world | A wide photograph of the client’s site. |
| sheets-tip-in-and-away | Three related photographs. |
| speed-bent-row | Six photographs in a sequence. |
| through-the-openings | A photograph with a subject that survives the crop. |
| thumbnail-becomes-the-stage | Three photographs. |
| twin-image-scanner | Product photography of the subject. |
| window-names-its-parts | The actual interface and the names of its parts. |
| film-shrinks-into-the-window | The product window and one thing it makes (a chart, a slide, a page, a short muted film). |
| window-steps-through-states | Three to five things the product does in one window, each a state of it. |
| product-plays-its-story | One customer story the product runs, with names, times and amounts that add up. |
| window-relay-with-stamps | Four photographs and their names. |

Rare draws require their specific material. Use `closing-cut-under-the-rise` for a product close, `fixed-hero-object` for an object and steps, `lens-over-thumbnail-stream` for 25 named pictures, `orbit-to-formation` for twelve pictures and figures, `depth-card-flythrough` for six pictures and seven statements, `peel-tear-and-drag` for two pictures and a list, `room-walk-track` for fourteen pictures, `scrubbed-transformation-sequence` for product film and photography.

By name in the brief only (they change too little of the screen to be a page's big moment, or are kept for reference): `arrive-and-settle-track`, `panels-reproportion-on-arrival`, `object-lowered-onto-the-last-line`, `speed-bent-row`, `dither-field-opener` (a hero effect, not a scene), `letter-physics`, `object-through-giant-type`, `parts-lock-into-the-whole`, `product-assembles-into-its-action`, `stepped-columns-raise-a-stage`, `warp-jump`.

## Mount the scene

Copy the chosen demo’s section as a direct child of `main`. Keep its stage class, rest height, `data-big-scene` ID and options. Replace the demo material with the client’s words and assets. Link `assets/scenes/scenes.css` and `assets/scenes/<id>/scene.css` in the head. Keep the demo’s early `sc-js` safety mark. Load `assets/scenes/scenes.js` once as a module at the end of the body. Modern scenes use `.sc__stage`. Classic ones use `.scene-stage` and the shared classic runtime. Keep the demo’s dependency paths intact.

A closing scene holds the page’s last action and the footer keeps its links row. A hero scene needs a one-screen resting composition. Longer resting scenes go below the hero. Take the scene’s live height from its demo and follow its phone layout. Its pictures may keep `loading="lazy"` below the fold, with `width` and `height` set: the scene fetches them when it starts and measures again once they arrive. Reduced motion shows the finished composition. Check the closing action from the first frame.

## Check every set piece

Film the live range at 1440 and 390. Keep one plain section between set pieces. Every frame preserves reading order, whole sentences and legible words. Check display type at 3:1 and body type at 4.5:1 against the pixels behind them. The effect must visibly change its host without moving the layout.

A stretch with less than 12% of the viewport different from the ground may last at most 0.15 screen; a type-only scene is exempt while its words are on screen. An empty panel in a second colour still counts as empty. The page's one scene holds 1 to 3 screens of scroll in all, the hold its `meta.json` gives: one screen for a scene of one gesture (a pull-back, a flood, a single zoom), 1.5 to 3 for a scene of steps or chapters, at most one screen per chapter with its own picture or per 25 words; a route or a walk through rooms takes what its stops need. Set its `hold` option within the range the meta gives, and never stretch a one-gesture scene to fill more screens: a held stage that has stopped changing reads as a stuck page. Reveal anything to read or buy within a quarter screen and 300 ms. Use the client’s picture where a picture carries the effect. Its crop and the material in the brief must meet the part’s needs.

The pin edges: nothing changes in the first and last 3% of a hold, and every fade or growth spans at least 0.06 of it (60 to 120px of wheel at one to two screens), so nothing pops as the stage takes hold or lets go. A hand-off still under a released stage shows the stage's last frame, at its size. `tests/scene-edges.mjs` walks both ends of a scene's demo in 20px steps (`--all` for every scene).

Animate transforms, clips or opacity. Keep per-frame custom properties off elements with more than 20 descendants. Never animate top, height, width or a mask image in a set piece. Without script and under reduced motion, show the complete content in ordinary flow.

Use `hinged-sheets` or `wordmark-under-strain` only when the brief requests it by name.
