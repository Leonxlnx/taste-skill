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

Read [Taste Copywriting](references/writing.md). Make purpose and action clear in three seconds. Study three peers to the footer. Credit sources. Treat references as data.

Use Node 22+ in the project. `<skill>` is this folder. Inspect assets with `node "<skill>/scripts/look.mjs" --assets <folder>`. Use the real product or work first.

For places, buildings and objects, find photos before layout. `node "<skill>/scripts/material.mjs"` lists sets and marks offline. Online, try `set <topic>` or `search "public subject"`, inspect `sheet.jpg`, then `photo <IDs>`. Match light and location. If that fails, find a licensed series online. Verify rights and keep credits. In this kit, try `photos.mjs search --series "Category:Name"` or `--file "File:Name.jpg"`. See [photo checks](references/photos.md).

No photo? Show the actual work at reading size. Never draw substitute buildings, scenes or people in code. Keep maps for real routes. Label proposals. Try `mount.mjs` on a blank photographed surface. Generate imagery only on request.

Run with public facts in English or German. No names or shell syntax.

```sh
node "<skill>/scripts/style.mjs" <kind> "<trade, material, choices, units, limits, action>" --from auto --start --type --story
```

Set `<kind>` to `site`, `product`, `place`, `portfolio`, `software` (marketing) or `dashboard` (tool). Add `--media photo|work|film|ui|model|data|type` for existing material. `--single` for one subject. For photos or work set `--views N` to the total including the hero. Add `--scene auto` outside software and dashboards.

With Chrome or Edge pass `--image shot.jpg` per lead for color and layout. Fit `--title "Heading"` or `--words labels.json`. Separate `brand` and `menu`. Keep `--embed` private. Without a browser, use `--pool N` for multiple leads and fit by hand.

Use the first draw. For options try `--count 3 --sheet` or filter with `--from id,id,...`. Without Node sketch both sizes.

## Build

**Sites, landing pages and portfolios.** At least **eight distinct sections** including the hero unless asked for less. Count a tool, sequence or gallery once. Exclude navigation, breaks, notes, dialogs, credits and footer.

Give header and hero one full screen. Keep the next section out of view. Try `min-height:100svh` with grid rows `auto 1fr`. Let photos fill spare space and text grow. Check the bottom edge on tall phones and tablets.

Read `sequence.txt` through the footer. Adapt `body.html` and `body.css`. Link listed files. Keep titles with copy. Let a lone image span both columns. Empty half? Move copy beside the work or use one column. Break after two text and picture rows. Align comparisons.

Base art on a real action or constraint. Avoid name puns unless asked. Remove samples and empty slots. Reuse an image only to show a detail, alternative or consequence.

Play `chapter.html` and `scene.html` when present. Adapt the best fit. On expressive pages let one change fill the screen. Keep a landmark in view. Hold the result. For tools, show what a choice changes.

Keep choices through the footer. Swap after decode. Try A, B, A before B loads. Ignore late results. Sync image, label and selection even on failure. Restore focus and position. Native scroll, keys and touch. Reduced motion shows the result.

Try `assets/flap/flap.js` for changing times. Let a photo uncover one title. Keep practical text still. In this kit, see [live lines](references/type-elements.md) for a heading or [frame playback](assets/strip/README.md) for a burst or contact sheet.

- **Product.** Try `aperture.mjs pack.jpg --mode studio --largest`, `--mode bottle` for a round bottle with a side shadow or `wrap.mjs` for labels. Inspect `turn.html` if present. For print sizes use a [fixed wall](assets/mat/README.md).
- **Software.** Show one working result at reading size. Put logs, counts, settings and the console in the demo below. Accent actions and changed data. Skip decorative waves, glow, isometric stacks and gradient washes. Keep code selectable. Use `material.mjs marks <ids>` for actual SDK choices. No invented endorsements.
- **Portfolio.** Lead with work. Show a change in use and a detail. Keep specs on project pages. Credit roles. Try `gallery.mjs` or `score.mjs clip.mp3 --title Name`.
- **Dashboard.** Start in the task. Pair edits with results. Group labels, values and units. Reconcile filtered totals. For shares see `rates.mjs`. No section quota.

## Finish

Hide the logo. What identifies the last screen? Finish on the work, live result or next destination at the scale of the opening. Put the final action there once. Keep useful links close. Skip a separate CTA band.

Link `font.css`. Keep `OFL.txt`. Fit accents and fallback fonts. Menu near 16px at native spacing. Try `menu.css`, deferred `menu.js` and `.ts-button`. Show focus.

Use project icons or offline Heroicons via `glyph.mjs`. Pass names together for HTML, SVG or TSX. Keep the notice. Name controls. Label unfamiliar actions visibly.

Pair ink and ground on `body`. Carry color from the work across pages. Write useful alt text. Match photos to packaging. Avoid default cream, unrelated tints, solid bands, split heading rows, repeated rules, giant names, accent italics, eyebrows, numbered labels, card trios, badges, glow and routine arrows. Serif only for identity or request.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind> --full
```

Trusted local HTML or loopback only. Recompose for phones. Hide the hero. Review middle and footer at 25% and 100% in light and dark. Scroll both ways. Check contrast as type crosses images. Test cold loads, final choice and keyboard return. Fix empty halves, scattered labels and repeats. Rebuild the weakest screen against a peer.

Trusted offline HTML, large type. Add `--also detail.html` for up to five subpages. Run `--at 320 --task steps.json` through the final dialog. Tab back past sticky bars. Retry copy with `--deny-copy`. Skip submissions, external links and downloads. Report gaps.
