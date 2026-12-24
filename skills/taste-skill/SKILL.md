---
name: design-taste-frontend
description: >-
  Design, build or critique distinctive websites, landing pages, product pages, portfolios
  and working web dashboards. Use for new frontend work, redesigns or generic AI-looking UI.
  Includes brief-specific art direction, plain language and a local responsive browser check.
hooks:
  Stop:
    - hooks:
        - type: command
          command: 'for f in ${CLAUDE_SKILL_DIR:+"$CLAUDE_SKILL_DIR/scripts/gate.mjs"} ${CLAUDE_PLUGIN_ROOT:+"$CLAUDE_PLUGIN_ROOT/scripts/gate.mjs" "$CLAUDE_PLUGIN_ROOT/skills/taste-skill/scripts/gate.mjs"} ${HOME:+"$HOME/.claude/skills/design-taste-frontend/scripts/gate.mjs" "$HOME/.agents/skills/design-taste-frontend/scripts/gate.mjs"} ${CLAUDE_PROJECT_DIR:+"$CLAUDE_PROJECT_DIR/.claude/skills/design-taste-frontend/scripts/gate.mjs" "$CLAUDE_PROJECT_DIR/.agents/skills/design-taste-frontend/scripts/gate.mjs"}; do if [ -f "$f" ]; then exec node "$f" --hook claude; fi; done; for d in .taste-skill */.taste-skill; do if [ -f "$d/build.json" ]; then echo "tasteskill gate: gate.mjs not found (CLAUDE_PLUGIN_ROOT=${CLAUDE_PLUGIN_ROOT-}); the build in $d is not checked" >&2; break; fi; done; exit 0'
          timeout: 600
---

# Taste Skill 2.6

Respect the brief, scope, language, brand, stack, behavior and accessibility. For an existing 2.5 kit build with an armed gate or an explicit kit request, follow [the kit workflow](references/kit.md) instead.

## Direction

Read [Taste Copywriting](references/writing.md). Study three peers to the footer. Borrow a spatial idea from one and a transition from another. Make original work. Credit sources.

Node 22+ in the project. `<skill>` is this folder. Check assets with `node "<skill>/scripts/look.mjs" --assets <folder>`

Use `material.mjs` for photos and marks. Try `shoot`. Online, try `set <topic>` or `search "public subject"`, inspect `sheet.jpg`, then `photo <IDs>`. Match light, place and rights. In this kit, try `photos.mjs search --series "Category:Name"` or `--file "File:Name.jpg"`. Slip art behind a subject with [layers.mjs](assets/layers/README.md), optionally fit curved type with `--word "Name"`. See [photo checks](references/photos.md).

Use real work and routes. Never draw fake people or places in code. Try `mount.mjs` on photos. Label concepts. Generate images only on request.

Run before copy. Only public facts in English or German. No names or shell syntax.

```sh
node "<skill>/scripts/style.mjs" <kind> "<trade, material, choices, units, limits, action>" --from auto --start --type --story
```

Use `site`, `product`, `place`, `portfolio`, `software` (marketing) and `dashboard` (tool). Match `--media photo|work|film|ui|model|data|type` to assets (`type` assumes a supplied font). Use `--single` for one subject. For photo or work add `--views N` including the hero. Only then try `--scene auto` on sites, products, places or portfolios.

Immersive or Awwwards? Add `--pace showcase`. For restraint use `--pace calm` or `--pace still` (no motion). Both replace scenes.

Fit photos in Chrome or Edge with `--image shot.jpg` and `--title "Heading"` or `--words labels.json`. Separate `brand` and `menu`. Keep `--embed` private. `--pool N` only for multiple candidates. Never with `--single`.

Build the first fit. Skip conflicts. Compare via `--count 3 --sheet`. Without Node sketch both sizes.

## Build

For rich new sites prefer React, shared state and real routes. Follow the brand or drawn palette. Set type, grid, space, edges and color roles once. Carry a shape from the subject into controls and cuts. Match light and medium across routes. Keep photos out of drawn scenes.

**Sites, landing pages and portfolios.** At least eight distinct sections unless asked for less. Count each tool or gallery once. Exclude nav, breaks and footer. Fill the first view with header and hero. Try `min-height:100svh` and `auto 1fr`. Let text grow.

Read `sequence.txt`. Build the opening and ending together. Use the Footer layout in `body.html` and `body.css`. Give the result, place or action the most space. Keep the logo secondary unless it does real work. Skip routine back-to-top links.

Link listed files. Keep headings with copy. Let work span empty columns. Vary density and scale. Change layout after two similar rows. Teach on controls. FAQ by request.

For showcase, build 10–15 major changes to one story. Carry early choices forward. Change depth, purpose and viewpoint. Overlap foreground, type and setting. Hold results. Dust, fades and repeated reveals don't count. In `stage.html` test short runs for `Stage.tsx` or `stage-run.mjs` + `stage.css`. Replace study shapes with real content.

Optional tools in `scripts/`

- **Bento.** Compare with `bento.mjs 4 --even`. Fit different views with `bento.mjs wide,tall,square,short`. One useful view per tile. Share a picture with `--field scene.jpg`.
- **Detail.** `peek.mjs case.jpg "brass hinge" "Open case" --focus 64,28` links a detail in a sentence to its photo.
- **Light.** Use `gradient.mjs --image shot.jpg --sheet` for light from a photo. Check both crops. Keep the seed. Replace `--sheet` with `--shape NAME`.
- **State.** Use `reply.mjs "Play" "Pause" "Resume"` with real states. Keep its width.

At thumbnail size one subject should dominate. Let its material or shape return late at another scale.

Adapt `chapter.html`, `scene.html` or `transition.html` if present. Keep landmarks through cuts. In tools show what changed.

Swap after decode. Try A, B, A before B loads. Ignore late results. Sync image, label and selection even on failure. Preserve focus and position. Guard repeat taps. Native scroll, keys and touch. Reduced motion shows the result.

Try `assets/flap/flap.js` for changing times. Let a photo uncover one title. Keep practical text still. In this kit, see [solid.mjs](assets/solid/README.md) for a 3D word or brand silhouette (`--render` gives PNG, GLB and React), [panels.mjs](assets/panels/README.md) to open one photo into a working bento with an HTML and React export, [contour.mjs](assets/contours/README.md) for a moving word in the brand face, [paper.mjs](assets/prints/README.md) to bend a print or wrap type, [bend.mjs, scroll and camera frames](assets/continuity/README.md) to unfold a real grid or connect views, [live lines](references/type-elements.md) for a heading or [frame playback](assets/strip/README.md) for a burst or contact sheet.

- **Product.** Try `aperture.mjs pack.jpg --mode studio --largest`, `--mode bottle` for round bottles or `wrap.mjs` for labels. Check `turn.html` if present. For print sizes use a [fixed wall](assets/mat/README.md).
- **Software.** One readable result first. Give the full workspace one home. Follow a value out of it. Zoom in on the change. Show the outcome in use. Vary scale between console, crops and bento. Keep code with setup. Try `material.mjs marks <ids>` for supported SDKs. No fake endorsements, decorative waves or gradient washes.
- **Portfolio.** Lead with work in use and up close. Credit roles. Put specs on project pages. Try `gallery.mjs` or `score.mjs clip.mp3 --title Name`. For 2–6 pictures try `gallery.mjs captions.json a.jpg b.jpg --layout exchange`.
- **Dashboard.** Start in the task. Keep the drawn way of working. Use counts as filters or evidence. Skip a default stats row and sidebar. Pair edits with results. Group labels, values and units. Reconcile filtered totals. For shares see `rates.mjs`. No section quota.

## Finish

Group links by task. Hide the logo. Still one brand?

Link `font.css`. Keep `OFL.txt`. Fit accents and fallbacks. Menu near 16px at native spacing. Keep the `.ts-button` shape and motion. Outside its grid use the supplied `.ts-main-*` class. Skip routine arrows. Try `menu.css` with deferred `menu.js`. Show focus.

Project icons or Heroicons via `glyph.mjs`. Keep the notice. Name controls. Label unfamiliar actions.

Pair ink and ground on `body`. Write useful alt text. Match photos to packaging. Avoid default cream with orange, unrelated tints, solid bands, split heading rows, repeated rules, logo walls, fanned sheets, accent italics, eyebrows, numbered labels, card trios, badges, and glow. Serif only for identity or request.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind> --full
```

Trusted local HTML or loopback only. Try `--slow` under load. Recompose for phones. Hide the hero. Check middle and end at 25% and 100% in light and dark. Scroll both ways. Check contrast, cold loads, type and final click. Fix gaps, loose labels and repeats. Compare the weakest screen with a peer.

Trusted offline HTML only. Use `--also detail.html` up to five times. Run `--task steps.json --at 390` with motion, then `--at 320` (reduced motion, large type at end). Check `["see","#retry:focus"]` on your button after updates. Tab past sticky bars. Try `--deny-copy`. Skip submissions, external links and downloads. Report gaps.
