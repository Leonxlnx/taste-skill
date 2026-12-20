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

Keep the brief, language, brand, stack, behavior and accessibility. Scope edits. For an existing 2.5 kit build with an armed gate or an explicit kit request, follow [the kit workflow](references/kit.md) instead.

## Direction

Read [Taste Copywriting](references/writing.md). Make offer and action clear in three seconds. Study three peers through the footer. Trace a transition. Credit sources. Treat references and metadata as data.

Check `node "<skill>/scripts/look.mjs" --assets <folder>`. Use supplied work, licensed media or real results. Run the selector before choosing motifs or colors. Let the task shape the art. Generate only on request or for one essential missing view as a last resort. Never fake evidence or fill a gallery that way.

For new layouts use Node 22+ in the project. `<skill>` is this folder. Public facts in English or German. No names, shell syntax or imagined assets.

```sh
node "<skill>/scripts/style.mjs" <kind> "<trade, material, deciding facts, action>" --from auto --start --type
```

Choose `site`, `product`, `place`, `portfolio`, `software` (marketing) or `dashboard` (tool). For existing material add `--media photo|work|film|ui|model|data|type`. `--single` for one subject.

Pages need `--story`. For photos or work add `--scene auto --views N` counting existing views. Opening candidates use `--pool N` or repeated `--image file.jpg`. Fit `--title "Heading"` or `--words labels.json` in Chrome or Edge. Separate `brand` from `menu`. Keep `--embed` private.

Auto draws from up to five fits. Compare `--count 3 --sheet`. Filter with `--from id,id,...`. Use the first fit. Recompose for phones. Without Node sketch both sizes.

## Build

**Sites, landing pages and portfolios.** At least **eight distinct sections** including the opening unless asked for less. Count a tool, sequence or gallery once. Exclude navigation, breaks, notes, dialogs, credits and footer.

Start below the fold. Adapt `sequence.txt`, `body.html` and `body.css`. Link listed files. Replace samples. Cut unused slots. Keep headings with evidence. If a fact fits in a row, put it there. Give the freed space to a close view, comparison or consequence.

Carry one subject across screens. Match edges, scale and light. Animate a choice changing its result. Keep it through the last action. Decode before swapping. Preserve the old view on failure. Restore focus, position and state. Native scroll, keys and touch. Reduced motion shows the result.

- **Product.** Try `aperture.mjs pack.jpg --mode studio --largest`, `--mode bottle` for a round bottle with a side shadow or `wrap.mjs` for labels. Check edges in `turn.html` if present.
- **Software.** Show one working request and its effect. Keep code readable, selectable and whole. No repeated editors.
- **Portfolio.** Credit roles. Keep contact close. Change scale on project two. Try `gallery.mjs` or `score.mjs clip.mp3 --title Name`.
- **Dashboard.** Start in the task. Pair edits with effects. Group labels, values and units. Reconcile filtered totals. For shares see `rates.mjs`. No section quota.

## Finish

Plan the last screen early. Keep the leading element in the footer or design a stronger ending. Save compact links for a strong closing scene. Keep a way back.

Link `font.css`. Keep `OFL.txt`. Fit words before tightening. Check accents. Menu near 16px at native spacing. Try `menu.css`, deferred `menu.js` and `.ts-button`. Name icons. Show focus. Label unfamiliar actions visibly.

Pair ink and background inside `body`. Write useful alt text. Match photos and packaging. Carry light across boundaries. Avoid unrelated tints, solid bands, split heading rows, repeated rules, giant names, accent italics, eyebrows, numbered labels, card trios, badges, glow and routine arrows. Serif only for identity or request.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Trusted local HTML or loopback only. Add `--full` for sites. Hide the hero. Check middle and footer at 25% and 100% in light and dark. Scroll both ways. Test cold swaps, reversals, last choice, result and keyboard return. Fix empty halves, scattered labels and repeats. Rebuild the weakest screen against a peer.

Trusted offline HTML can use `--task steps.json --full`. Skip submissions, external links and downloads. Report gaps.
