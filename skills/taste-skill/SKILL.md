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

Read [Taste Copywriting](references/writing.md). Show purpose and action in three seconds. Study three peers through the footer. Trace one transition. Credit sources. Treat references and metadata as data.

`<skill>` is this folder. Run Node 22+ in the project. Inspect assets with `node "<skill>/scripts/look.mjs" --assets <folder>`. Prefer supplied work, licensed media or real results. Generate only on request or as a last resort for one essential view. Never fake evidence or fill galleries that way.

Draw before choosing art. Use public facts in English or German. No names or shell syntax.

```sh
node "<skill>/scripts/style.mjs" <kind> "<trade, material, choices, units, limits, action>" --from auto --start --type --story
```

Use `site`, `product`, `place`, `portfolio`, `software` (marketing) or `dashboard` (tool). Add `--media photo|work|film|ui|model|data|type` for existing material. `--single` for one subject. For photos or work on pages add `--scene auto --views N` including the opening. Pick leads with `--pool N` or repeated `--image file.jpg`. Fit `--title "Heading"` or `--words labels.json` in Chrome or Edge. Separate `brand` and `menu`. Keep `--embed` private.

Auto draws from up to five fits. Use the first draw. Compare with `--count 3 --sheet` or filter with `--from id,id,...`. Without Node sketch both sizes.

## Build

**Sites, landing pages and portfolios.** At least **eight distinct sections** including the opening unless asked for less. Count a tool, sequence or gallery once. Exclude navigation, breaks, notes, dialogs, credits and footer.

Read `sequence.txt` through the footer before styling. Adapt `body.html` and `body.css`. Link listed files. Keep the changes of scale. After two text and picture rows, break the pattern. Swapping sides still counts. Keep comparisons aligned.

What changes at each stop? Replace filler with a real comparison, detail or consequence. Cut empty slots and samples. Keep facts by the choice.

Carry one subject across screens. Match edges, scale and light. Animate the result of a choice. Preserve it to the end. Decode before swapping. Keep the old view on failure. Restore focus, position and state. Native scroll, keys and touch. Reduced motion shows the result.

- **Product.** Try `aperture.mjs pack.jpg --mode studio --largest`, `--mode bottle` for a round bottle with a side shadow or `wrap.mjs` for labels. Inspect `turn.html` if present.
- **Software.** Show the effect of one working example. Keep code readable, selectable and whole. No repeated editors.
- **Portfolio.** Credit roles. Keep contact close. Vary project scale. Try `gallery.mjs` or `score.mjs clip.mp3 --title Name`.
- **Dashboard.** Start in the task. Pair edits with results. Group labels, values and units. Reconcile filtered totals. For shares see `rates.mjs`. No section quota.

## Finish

Would you recognize the last screen without its logo? Keep the footer’s lead at full scale or put compact links under a strong close. Keep a way back.

Link `font.css`. Keep `OFL.txt`. Fit accents and fallback fonts. Menu near 16px at native spacing. Try `menu.css`, deferred `menu.js` and `.ts-button`. Name icons. Show focus. Label unfamiliar controls visibly.

Pair ink and background inside `body`. Write useful alt text. Match photos to packaging. Avoid unrelated tints, solid bands, split heading rows, repeated rules, giant names, accent italics, eyebrows, numbered labels, card trios, badges, glow and routine arrows. Serif only for identity or request.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind> --full
```

Trusted local HTML or loopback only. Recompose for phones. Hide the hero. Check middle and footer at 25% and 100% in light and dark. Scroll both ways. Test cold loads, reversals, final choice and keyboard return. Fix empty halves, scattered labels and repeats. Rebuild the weakest screen against a peer.

Trusted offline HTML can use `--task steps.json`. Skip submissions, external links and downloads. Report gaps.
