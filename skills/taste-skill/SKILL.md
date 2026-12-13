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

Inspect the material. `<skill>` is this folder. For supplied images, `node "<skill>/scripts/look.mjs" --assets images` makes one local preview. Open `.taste-skill/look/sources.jpg` before laying out the page.

What must this visitor decide? Which detail could change their mind? Predict the first design another model would make **for this exact subject**, down to its setting, framing, headline and gesture. Keep this private.

For a new composition, run once with Node 22+. Paraphrase positive facts in English. Omit names, private details and shell syntax. Write the interface in the user's language.

```sh
node "<skill>/scripts/direct.mjs" <kind> "<subject, distinctive facts, desired action>"
```

Use `dashboard` for the working tool, `software` for its marketing page, `portfolio` for a body of work, `product` for physical goods, `place` for visits, `site` otherwise. Add `--media photo|film|work|model|ui|data|type` only for material in hand.

Make the first instruction visible **in the opening frame**. Use it to change the composition itself. Folding it into a later section or secondary button leaves the default intact. If it conflicts with the brief, or without Node, invent a stronger experiment from two facts that interact. Keep familiar controls. Use `--variant 1` for another concept.

## Compose the experience

* **Websites and landing pages.** Build the defining image or interaction first. Let the subject determine the space for type. Resist separating the pitch and artwork into two predictable halves. Give visitors a reason to explore beyond the purchase panel. Move from immediate recognition to a detail someone could only discover here. Keep a direct path to act. Cut any section that merely restates a claim.
* **Portfolios.** Let the work establish the identity and the project order express an opinion. Preserve native proportions. Move between range and detail without losing the selection, credits or route back. Keep contact within reach.
* **Dashboards.** Start inside the task with a meaningful selection. Derive density from the decisions and comparisons, with aligned units and one legible scope. Make filters, totals, details and empty states agree. Preserve focus and context after an action. Skip decorative metrics and scroll effects.

For story motion, compose two strong resting views. Carry a recognizable detail between them. Choreograph what moves, what stays put and where control returns. A pinned scene must visibly develop as you scroll. Recompose for touch so the control and its effect are visible together. Keep native scrolling, keyboard and reduced motion useful.

## Cut the tells

- Choose a sans with character. Serif only for a supplied identity or explicit direction. No italic accent word, eyebrow, uppercase mono label or decorative 01/02/03. Set display lines by eye, at most two even on a phone. Contrast dense and quiet areas.
- Remove stock claims, repeated card trios, ornamental dividers, floating badges, glow and unrequested violet or neon. Keep interface icons one color. Preserve real status and data distinctions.
- Give photographs one light and grade. Never mix them with hand-drawn illustration. Use suitable licensed material or supplied work. Use original code for diagrams, models and illustrations. No generated pictures. For missing assets design an honest fallback. Never pass a stand-in off as client work.
- Write the shortest specific copy that preserves the facts. Name actions by their real outcome, including in prototypes. Label sample data. Never invent endorsements, results, working install commands or successful submissions.

## Inspect and revise

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Use a trusted local build or its loopback URL. For a framework export add `--root dist` with `dist/index.html`. This opens one temporary headless Chrome, Edge or Chromium. If unavailable, use the project's preview tools and say what remains unverified.

Open `.taste-skill/look/story.jpg`, `desktop.jpg` and `phone.jpg`. Fix breakage. Check review hints in context. Test the main action, keyboard return and the narrowest view. Does the user's choice survive? For an offline HTML prototype with no live actions, `--quick --task steps.json` captures the workflow on desktop and phone. Use a short JSON array like `[["tap","#edit"],["see","dialog[open]"],["key","Escape"],["see","#edit:focus"]]`.

Mirror the opening. Does it match your prediction? Cover the name. Which part could only belong here? Compare the weakest crop and transition with a strong real reference at the same scale when available. Change the biggest weak decision, then recheck (`--quick` for desktop and phone, `--strip` for more scroll frames). A clean report says nothing about originality. Report the working result, verification and outstanding client inputs briefly.
