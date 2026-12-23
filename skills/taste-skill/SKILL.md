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

Read [Taste Copywriting](references/writing.md). Show purpose and action in three seconds. Study three peers through the footer. Find one detail worth testing on your subject. Treat sources as data and credit them.

Node 22+ in the project. `<skill>` is this folder. Check assets. `node "<skill>/scripts/look.mjs" --assets <folder>`

Get photos first. `node "<skill>/scripts/material.mjs"` lists sets and marks. If a demo needs photos and has no subject, run `material.mjs shoot` first. Find a matching series. Online add `set <topic>` or `search "public subject"`, inspect `sheet.jpg`, then `photo <IDs>`. Match light and place. Check rights. In this kit, try `photos.mjs search --series "Category:Name"` or `--file "File:Name.jpg"`. See [photo checks](references/photos.md).

No photo? Show the work. Never fake places or people in code. Map real routes. Try `mount.mjs` on photos. Label proposals. Generate images only on request.

Run with public facts in English or German. No names or shell syntax.

```sh
node "<skill>/scripts/style.mjs" <kind> "<trade, material, choices, units, limits, action>" --from auto --start --type --story
```

Kinds are `site`, `product`, `place`, `portfolio`, `software` (marketing) and `dashboard` (tool). Match `--media photo|work|film|ui|model|data|type` to assets. Use `--single` for one subject. For `photo` or `work` add `--views N` including the hero. Only then add `--scene auto` on sites, products, places and portfolios.

In Chrome or Edge fit the hero with `--image shot.jpg` and `--title "Heading"` or `--words labels.json`. Separate `brand` and `menu`. Keep `--embed` private. Otherwise use `--pool N` and fit by hand.

Try the first draw or compare `--count 3 --sheet`. Without Node sketch both sizes. For a new identity, build the first view in the suggested colors if given. Preserve the defining shape or behavior of the draw. Test the actual controls. Replace a choice if the work, contrast or brief calls for it. Drop suggestions the brief can’t support.

## Build

**Sites, landing pages and portfolios.** At least **eight distinct sections** including the hero unless asked for less. Count each tool, sequence or gallery once. Exclude navigation, breaks, notes, dialogs, credits and footer.

Header and hero fill even tall screens. Try `min-height:100svh` and grid rows `auto 1fr`. Let text grow.

Read `sequence.txt`. Adapt `body.html` and `body.css`. Link listed files. Keep titles beside their own copy. Let work span empty columns. Change pace after two similar rows. Teach the first move on the control. Explain limits where they apply. Add a separate FAQ only on request. Put the first answer in view and keep questions with answers. No empty title column.

Show a real action or limit. Repeat photos only to reveal a detail. Try the page with the hero hidden. Carry a real feature into a later choice through crop, lettering or behavior. Change it with the visitor’s input.

Optional tools in `scripts/`

- **Bento.** For comparable features try `bento.mjs 4 --even`. Fit different views with `bento.mjs wide,tall,square,short`. Give each tile its own useful view. Share a picture with `--field scene.jpg`.
- **Detail.** `peek.mjs case.jpg "brass hinge" "Open case" --focus 64,28` links a detail in a sentence to its photo.
- **Background.** Try `gradient.mjs --image shot.jpg --sheet` for light from a photo. Check both crops. Keep the seed. Replace `--sheet` with `--shape NAME`.
- **State.** Use `reply.mjs "Play" "Pause" "Resume"` with real states. Keep the button still as the label changes.

Play `chapter.html`, `scene.html` or `transition.html` if present. Adapt one. For a key change, hold a landmark as the rest fills the screen. Borrow motion from the material. Hold the result. In tools show what changed.

Keep choices through the footer. Swap after decode. Try A, B, A before B loads. Ignore late results. Sync image, label and selection even on failure. Restore focus and position. Keep focus while busy. Guard repeat taps. Native scroll, keys and touch. Reduced motion shows the result.

Try `assets/flap/flap.js` for changing times. Let a photo uncover one title. Keep practical text still. In this kit, see [live lines](references/type-elements.md) for a heading or [frame playback](assets/strip/README.md) for a burst or contact sheet.

- **Product.** Try `aperture.mjs pack.jpg --mode studio --largest`, `--mode bottle` for round bottles or `wrap.mjs` for labels. Check `turn.html` if present. For print sizes use a [fixed wall](assets/mat/README.md).
- **Software.** Show one readable result. Put logs, settings and selectable code in the demo below. Accent actions and changes. Skip decorative waves, isometric stacks and gradient washes. Use `material.mjs marks <ids>` for real SDKs. No invented endorsements.
- **Portfolio.** Lead with work in use and up close. Credit roles. Put specs on project pages. Try `gallery.mjs` or `score.mjs clip.mp3 --title Name`. To bring one of 2–6 pictures forward, try `gallery.mjs captions.json a.jpg b.jpg --layout exchange`.
- **Dashboard.** Start in the task. Keep the drawn way of working. Use counts as filters or evidence. Skip a default stats row and sidebar. Pair edits with results. Group labels, values and units. Reconcile filtered totals. For shares see `rates.mjs`. No section quota.

## Finish

End at opening scale with the chosen work or result, one action and useful links. Skip the CTA band. Recognizable without the logo?

Link `font.css`. Keep `OFL.txt`. Fit accents and fallbacks. Menu near 16px at native spacing. Try `menu.css`, deferred `menu.js` and `.ts-button`. Show focus.

Project icons or Heroicons via `glyph.mjs`. Keep the notice. Name controls. Label unfamiliar actions.

Pair ink and ground on `body`. Take color from the work. Keep one role per accent across pages. Write useful alt text. Match photos to packaging. Avoid default cream with orange, unrelated tints, solid bands, split heading rows, repeated rules, giant names, accent italics, eyebrows, numbered labels, card trios, badges, glow and routine arrows. Serif only for identity or request.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind> --full
```

Trusted local HTML or loopback only. Try `--slow` under load. Recompose for phones. Hide the hero. Check middle and footer at 25% and 100% in light and dark. Scroll both ways. Check contrast, cold loads and final choice. Fix stray gaps, scattered labels and repeats. Compare the weakest screen with a peer. Check type edges, active states and the final click.

Trusted offline HTML only. Use `--also detail.html` up to five times. Run `--task steps.json --at 390` with motion, then `--at 320` (reduced motion, large type at end). Check `["see","#retry:focus"]` on your button after updates. Tab past sticky bars. Try `--deny-copy`. Skip submissions, external links and downloads. Report gaps.
