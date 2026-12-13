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

Respect the brief, language, identity, stack, components, accessibility and working paths. Keep small edits local. For critique, inspect the design and lead with the highest-impact fix. For an existing 2.5 kit build with an armed gate or an explicit kit request, follow [the kit workflow](references/kit.md) instead.

## Find the idea

Inspect the material first. `<skill>` means this folder. For supplied images run `node "<skill>/scripts/look.mjs" --assets images` and open `.taste-skill/look/sources.jpg`.

Which detail changes the visitor’s decision? For ambitious work with browsing, follow three excellent peers from promise to proof. Find something only this project can show. Keep the study private.

For a new composition run once with Node 22+. Give positive facts in English. Omit names, private details and shell syntax.

```sh
node "<skill>/scripts/direct.mjs" <kind> "<subject, distinctive facts, desired action>"
```

Use `dashboard` for the working tool, `software` for its marketing page, `portfolio` for a body of work, `product` for physical goods, `place` for visits, `site` otherwise. Add `--media photo|film|work|model|ui|data|type` only for material in hand.

Make the first instruction visible **in the opening frame**. If it misses or Node is absent, build a stronger experiment from two facts that interact. `--variant 1` explores another idea.

Set aside the predictable picture, headline formula and color pairing. Keep familiar controls. When free to invent, let the proposed shape or incident determine the entire scene. The idea should survive at thumbnail size.

## Compose the experience

* **Websites and landing pages.** Design the payoff first. Build the defining image or interaction around what visitors discover after the opening. Let the subject carve out space for type. Keep a direct path to act.
* **Portfolios.** Let the work set the identity. Edit the order to express an opinion. Preserve native proportions, selection, credits, contact and a route back from detail.
* **Dashboards.** Start inside the task. Give the hardest comparison the most room. Align units and label scope. Make filters, totals, details and empty states agree. Preserve focus and context through a change and back. Skip decorative metrics and scroll effects.

For a story, **build the transition**. Choreograph a recognizable detail through a change of scale or role. Compose the halfway view. Carry the visitor’s choice into a later discovery beyond a summary. A pin must develop as you scroll. Keep touch controls beside their effect. Respect native scroll, keyboard and reduced motion.

## Cut the tells

- Build identity from a working detail. Skip category pictograms. Take color from material. Choose a distinctive sans. Serif only for a supplied identity or explicit direction. No italic accent word, eyebrow, uppercase mono label or decorative 01/02/03. Set display lines by eye, two at most even on a phone. Contrast dense and quiet areas.
- Remove stock claims, repeated card trios, ornamental dividers, floating badges, glow and unrequested violet or neon. Keep interface icons one color. Preserve real status and data distinctions.
- Use supplied or licensed photographs with one light and grade. Never mix photos with hand-drawn illustration. Use original code for diagrams, models and illustrations. No generated pictures. Identify missing assets and stand-ins honestly.
- Lead with a specific finding. Name actions by their real outcome, including in prototypes. Label sample data. Never invent endorsements, results, install commands or successful submissions.

## Inspect and revise

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Use a trusted local build or loopback URL. For `dist/index.html` add `--root dist`. Requires Chrome, Edge or Chromium. Otherwise use project preview tools and note what remains unverified.

Open `.taste-skill/look/story.jpg`, `desktop.jpg` and `phone.jpg`. Fix breakage. Weigh hints in context. Test the main action, keyboard return and narrowest view. On offline HTML prototypes without live actions, add `--task steps.json` for desktop and phone. Combine up to three tasks and `--strip` in one launch. Try `[["tap","#edit"],["see","dialog[open]"],["key","Escape"],["see","#edit:focus"]]`.

Cover the name. Could a competitor reuse the picture, words and gesture? Compare the weakest crop and transition to a peer at equal scale when available. Redesign the least specific part. Recheck with `--quick` for desktop and phone or `--strip` for more scroll frames. A clean report cannot judge originality. Briefly report what works, verification and outstanding inputs.
