---
name: design-taste-frontend
description: >-
  Design, build or critique distinctive websites, landing pages, product pages, portfolios
  and working web dashboards. Use for new frontend work, redesigns or generic AI-looking UI.
  Includes brief-specific art direction and a local responsive browser check.
hooks:
  Stop:
    - hooks:
        - type: command
          command: 'for f in ${CLAUDE_SKILL_DIR:+"$CLAUDE_SKILL_DIR/scripts/gate.mjs"} ${CLAUDE_PLUGIN_ROOT:+"$CLAUDE_PLUGIN_ROOT/scripts/gate.mjs" "$CLAUDE_PLUGIN_ROOT/skills/taste-skill/scripts/gate.mjs"} ${HOME:+"$HOME/.claude/skills/design-taste-frontend/scripts/gate.mjs" "$HOME/.agents/skills/design-taste-frontend/scripts/gate.mjs"} ${CLAUDE_PROJECT_DIR:+"$CLAUDE_PROJECT_DIR/.claude/skills/design-taste-frontend/scripts/gate.mjs" "$CLAUDE_PROJECT_DIR/.agents/skills/design-taste-frontend/scripts/gate.mjs"}; do if [ -f "$f" ]; then exec node "$f" --hook claude; fi; done; for d in .taste-skill */.taste-skill; do if [ -f "$d/build.json" ]; then echo "tasteskill gate: gate.mjs not found (CLAUDE_PLUGIN_ROOT=${CLAUDE_PLUGIN_ROOT-}); the build in $d is not checked" >&2; break; fi; done; exit 0'
          timeout: 600
---

# Taste Skill 2.6

Respect the brief, language, identity, stack, components, accessibility and existing behavior. Keep small edits local. For critique, inspect first and lead with the highest-impact fix. For an existing 2.5 kit build with an armed gate or an explicit kit request, follow [the kit workflow](references/kit.md) instead.

## Find the idea

Inspect the material first. `<skill>` is this folder. For supplied images, clips or fonts run `node "<skill>/scripts/look.mjs" --assets <folder>`. Open `.taste-skill/look/sources.jpg` and see `fonts.json` beside it for variable axes.

Which detail changes the visitor’s decision? For ambitious work with browsing, follow three excellent peers from promise to proof. Keep the study private.

For a new composition run once with Node 22+. Use positive facts in English. For portfolios describe the maker’s craft. Omit names, private details and shell syntax.

```sh
node "<skill>/scripts/direct.mjs" <kind> "<subject, distinctive facts, desired action>"
```

Choose `dashboard` for tools, `software` for their marketing, `portfolio` for a body of work, `product` for goods, `place` for visits, `site` otherwise. For supplied material add `--media photo|film|work|model|ui|data|type`. Without it, add `--invent` only if a product’s shape is open or a software demo could follow a customer in any field.

Show the first instruction **in the opening frame**. If it misses or Node is absent, derive a better experiment from two interacting facts. `--variant 1` explores another idea.

Set aside the obvious prop, headline and color pairing. Build around the proposed shape or incident when given. Test the idea at thumbnail size.

## Compose the experience

Spend custom code on what only this project needs. Use familiar controls. Drive the picture, labels and result from one state.

* **Sites and landing pages.** Design the payoff first. Build the opening around what visitors will discover. Let the subject carve out space for type. Keep a direct path to act.
* **Portfolios.** Let the work set the identity. Edit the order to express an opinion. Preserve proportions, selection, credits, contact and a route back from detail.
* **Dashboards.** Start inside the task. Give the hardest comparison room. Align units and label scope. Make filters, totals, details and empty states agree. Preserve focus and context on return. Skip decorative metrics and scroll effects.

For stories, **build the transition**. Follow a recognizable detail through a change of scale or role. Compose the halfway view. Carry the visitor’s choice into a later discovery. A pin must develop as you scroll. Keep touch controls beside their effect. Respect native scroll, keyboard and reduced motion.

## Cut the tells

- Give the name distinctive lettering. If the symbol could mark any competitor, drop it. Take color from material. Choose a distinctive sans. Serif only for a supplied identity or explicit direction. No italic accent word, eyebrow, uppercase mono label or decorative 01/02/03. Set display lines by eye, two at most even on a phone. Contrast dense and quiet areas.
- Remove stock claims, repeated card trios, ornamental dividers, floating badges, glow and unrequested violet or neon. Keep interface icons one color. Preserve real status and data distinctions.
- Use supplied or licensed photographs with one light and grade. Never mix photos with hand-drawn illustration. Use original code for diagrams, models and illustrations. No generated pictures. Identify stand-ins.
- Lead with a specific finding. Name actions by their real outcome. Label samples. Never invent endorsements, results, install commands or successful submissions.

## Inspect and revise

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Use trusted local HTML or a loopback URL. For `dist/index.html` add `--root dist`. See `--help`. Without Chromium, Chrome or Edge, use project preview tools.

Open the listed previews in `.taste-skill/look/`. Check small type and suspect crops at full size. Fix breakage. Weigh hints in context. Test the main action and keyboard return. On offline HTML without live actions, combine up to three `--task steps.json` files with `--strip` for stills or `--motion 0:1600` for scroll playback. Try `[["tap","#edit"],["see","dialog[open]"],["key","Escape"],["see","#edit:focus"]]`.

Cover the name. Could another brand reuse the picture, words and gesture? Compare the weakest crop and transition to a peer at equal scale when available. Redesign the least specific part. Recheck with `--quick` or target `--at 320`. Compare prior work with `--against path/to/report.json`. Judge originality yourself. Report results, checks and missing inputs.
