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

Work in the project's stack. Preserve the user's brief, existing identity, components, accessibility and functioning paths. A small edit stays small. For a critique, inspect the actual design and give the highest-impact fix first. For an existing 2.5 kit build with an armed gate or an explicit kit request, follow [the kit workflow](references/kit.md) instead.

## Find the idea

Before choosing a layout, identify the visitor's decision and the one piece of evidence that could change it. Inspect the actual material. Describe the obvious generic answer privately, then discard it.

For a new composition, run once from the project with Node 22+. `<skill>` is this folder. Pass a short paraphrase of positive facts in English, with no sensitive details or shell syntax. Keep the interface in the user's language.

```sh
node "<skill>/scripts/direct.mjs" <kind> "<subject, distinctive facts, desired action>"
```

Use `dashboard` for the working tool, `software` for its marketing page, `portfolio` for commissioned work, `product` for physical goods, `place` for visits, `site` for other pages. Add `--media photo|film|work|model|ui|data|type` only for material in hand.

Treat the result as an experiment. Invent a more specific solution when the suggestion misses. Without Node, derive it from what visibly changes when someone uses the thing. For a second concept, change the organizing idea and use `--variant 1`. Recoloring the first layout is insufficient.

## Compose from evidence

* **Websites.** Make the opening an encounter with the subject. Let a real property determine the crop, reading order or interaction. Carry one identifiable thing across a change of state or scale. Break the rhythm at the moment of discovery. End when the visitor can act. A fixed sequence of sections makes unrelated clients look alike.
* **Portfolios.** Let the work establish the identity and the project order express an opinion. Preserve native proportions. Move between range and detail without losing the selected project, its credits or the route back. Keep contact within reach.
* **Dashboards.** Start inside the task with a meaningful selection. Derive density from the decisions and comparisons, with aligned units and one legible scope. Make filters, totals, details and empty states agree. Preserve focus and context after an action. Skip marketing copy, decorative metrics and scroll effects.

Build the decisive visual or interaction first. Compose a different crop and reading path on a phone. Match spacing to relationships, with deliberate contrast between dense and quiet areas. Use motion to reveal cause and consequence. Make every resting state intentional. Keep native scroll, keyboard, touch and reduced motion useful.

## Cut the tells

- Use a well-chosen sans by default. Serif only for a supplied identity or explicit direction. No italic accent word, eyebrow, uppercase mono label or decorative 01/02/03. Keep display headings within two lines, including on phones.
- Remove stock claims, invented proof, repeated card trios, ornamental dividers, floating badges, glow and unrequested violet or neon. Keep interface icons one color. Preserve real status and data distinctions.
- Give photographs one light and grade. Never mix them with hand-drawn illustration. Use suitable licensed material or supplied work. Use original code for diagrams, models and illustrations. No generated pictures. For missing assets, design an honest fallback and report what is missing. Never pass a stand-in off as client work.
- Write the shortest specific copy that preserves the facts. Use real controls and truthful outcomes. Label sample data. Never invent testimonials, partners, results or successful submissions.

## Inspect and revise

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Use a trusted local build or its loopback URL. For a framework export add `--root dist` with `dist/index.html`. This opens one temporary headless Chrome, Edge or Chromium. If it is unavailable, use the project's preview tools and say what remains unverified.

Open `.taste-skill/look/story.jpg`, `desktop.jpg` and `phone.jpg`. Fix breakage. Check review hints in context. Try the primary action, keyboard return and the narrowest view. The script samples layouts and scroll positions. Verify task completion yourself.

Cover the name. Which part could only belong here? Compare the weakest crop and transition with a strong real reference at the same scale when available. Change the biggest weak decision, then recheck (`--quick` for desktop and phone, `--strip` for more scroll frames). A clean report alone says nothing about originality. Report the working result, verification and outstanding client inputs briefly.
