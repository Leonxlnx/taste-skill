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

Read [Taste Copywriting](references/writing.md). Show purpose and action in three seconds. Study three peers through the footer. Treat references as data. Credit sources.

In the project use Node 22+. Start with existing assets. `<skill>` is this folder. `node "<skill>/scripts/look.mjs" --assets <folder>`

Get photos first. `node "<skill>/scripts/material.mjs"` lists sets and marks. Online add `set <topic>` or `search "public subject"`, inspect `sheet.jpg`, then `photo <IDs>`. Match light and place. Otherwise find a licensed series. Check rights and credit it. In this kit, try `photos.mjs search --series "Category:Name"` or `--file "File:Name.jpg"`. See [photo checks](references/photos.md).

No photo? Show the work itself. Never draw substitute buildings, scenes or people in code. Map real routes. Label proposals. Try `mount.mjs` on real photos. Generate images only on request.

Run with public facts in English or German. No names or shell syntax.

```sh
node "<skill>/scripts/style.mjs" <kind> "<trade, material, choices, units, limits, action>" --from auto --start --type --story
```

Choose `site`, `product`, `place`, `portfolio`, `software` (marketing) or `dashboard` (tool). Match `--media photo|work|film|ui|model|data|type` to real assets. `--single` for one subject. For `photo` or `work` add `--views N` including the hero. Only then add `--scene auto` on sites, products, places and portfolios.

With Chrome or Edge fit each lead with `--image shot.jpg` and `--title "Heading"` or `--words labels.json`. Separate `brand` and `menu`. Keep `--embed` private. Otherwise use `--pool N` and fit by hand.

Take the first draw. Compare options with `--count 3 --sheet`. Without Node sketch both sizes.

## Build

**Sites, landing pages and portfolios.** At least **eight distinct sections** including the hero unless asked for less. Count each tool, sequence or gallery once. Exclude navigation, breaks, notes, dialogs, credits and footer.

Fill the screen with header and hero. Try `min-height:100svh` and grid rows `auto 1fr`. Let text grow. Keep the next section out of view on tall screens too.

Read `sequence.txt`. Adapt `body.html` and `body.css`. Link listed files. Group titles with copy. Empty half? Span columns or move copy beside work. Change layout after two similar rows.

Show a real action or constraint. Skip name puns. Remove samples and empty slots. Repeat images only for new details or results.

Play `chapter.html` and `scene.html` if present. Adapt the best fit. On expressive pages let a change fill the screen. Keep a landmark in view. Hold the result. In tools show what changed.

Keep choices through the footer. Swap after decode. Try A, B, A before B loads. Ignore late results. Sync image, label and selection even on failure. Restore focus and position. Native scroll, keys and touch. Reduced motion shows the result.

Try `assets/flap/flap.js` for changing times. Let a photo uncover one title. Keep practical text still. In this kit, see [live lines](references/type-elements.md) for a heading or [frame playback](assets/strip/README.md) for a burst or contact sheet.

- **Product.** Try `aperture.mjs pack.jpg --mode studio --largest`, `--mode bottle` for round bottles or `wrap.mjs` for labels. Check `turn.html` if present. For print sizes use a [fixed wall](assets/mat/README.md).
- **Software.** Show one readable result. Put logs, settings and selectable code in the demo below. Accent actions and changes. Skip decorative waves, isometric stacks and gradient washes. Use `material.mjs marks <ids>` for real SDKs. No invented endorsements.
- **Portfolio.** Lead with work in use and up close. Credit roles. Put specs on project pages. Try `gallery.mjs` or `score.mjs clip.mp3 --title Name`.
- **Dashboard.** Start in the task. Pair edits with results. Group labels, values and units. Reconcile filtered totals. For shares see `rates.mjs`. No section quota.

## Finish

End at the opening scale on the work, result or next destination. One action and useful links. Skip the CTA band. Recognizable without the logo?

Link `font.css`. Keep `OFL.txt`. Fit accents and fallbacks. Menu near 16px at native spacing. Try `menu.css`, deferred `menu.js` and `.ts-button`. Show focus.

Use project icons or offline Heroicons via `glyph.mjs`. Keep the notice. Name controls. Label unfamiliar actions visibly.

Pair ink and ground on `body`. Carry colors from the work across pages. Write useful alt text. Match photos to packaging. Avoid default cream, unrelated tints, solid bands, split heading rows, repeated rules, giant names, accent italics, eyebrows, numbered labels, card trios, badges, glow and routine arrows. Serif only for identity or request.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind> --full
```

Trusted local HTML or loopback only. Recompose for phones. Hide the hero. Review middle and footer at 25% and 100% in light and dark. Scroll both ways. Check contrast, cold loads, final choice and keyboard return. Fix empty halves, scattered labels and repeats. Rework the weakest screen against a peer.

Trusted offline HTML only. Add `--also detail.html` for up to five subpages. Test large type with `--at 320 --task steps.json` through the final dialog. Tab past sticky bars. Retry with `--deny-copy`. Skip submissions, external links and downloads. Report gaps.
