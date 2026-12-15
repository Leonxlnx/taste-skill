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

Preserve the brief, language, identity, stack, accessibility and behavior. Keep small edits local. Inspect before critique. Lead with the biggest fix. For an existing 2.5 kit build with an armed gate or an explicit kit request, follow [the kit workflow](references/kit.md) instead.

## Direction

**Three seconds on a phone.** Name the offer in the heading. Keep place, date and price close. Show one next action. Defer extra controls. Keep text alternatives. Use ordinary B2 English or the local language. Skip slogans, matched phrases and setup questions. Keep conditions with prices even in copied text. See [Taste Copywriting](references/writing.md).

For a new site, inspect three relevant peers past the opening and on a phone if available. What stays in place? What moves or disappears? Keep one useful relationship. Close the references. Invent a different composition around the actual material.

Use licensed work and credit it. Preview assets with `node "<skill>/scripts/look.mjs" --assets <folder>`. See `sources.jpg`, `fonts.json` and `--help` for `--cover`.

With Node 22+, run from the project. Use this folder for `<skill>`. Omit names, secrets and shell syntax.

```sh
node "<skill>/scripts/direct.mjs" <kind> "<trade, distinctive facts, desired action>"
```

Choose `dashboard` for tools or `software` for their marketing. Other kinds include `portfolio`, `product`, `place` and `site`. Use English or German facts. Add `--media photo|film|work|model|ui|data|type` for supplied material. See `--help` for `--invent`, `--type` and `--pool`.

Try `--variant 1` for a clash. Number siblings with `--series 1`, then 2, 3. Add `--against path/to/report.json` to both commands to vary a previous opening outside dashboards.

Without Node, sketch the opening at two sizes. Let the subject determine where words and navigation fit. Keep planning off the page.

## Build

**Full websites, landing pages and portfolios.** Build at least **eight distinct sections** unless asked for less. Give each visitor question a different proof. Include the opening. Count a gallery, comparison, form or tool once. Exclude navigation, breaks, notes, credits, footer and dialogs.

**Storyboard.** Solve the hardest question first. Show one constraint in context. Enlarge a detail midway.

**Opening.** Align one line to an edge in the subject. Show a fact in action. Let the first scroll explain it.

Show a useful example before input. Keep controls and effects together on phones. Carry choices to the final action and back to edit. No invented tasks.

**Software.** Show one result. Hide the title. Can you tell what the tool does? Carry that result into the demo. Defer charts and playback unless requested.

**Portfolio.** Show the maker’s role. Label proposals. Keep proportions, credits and contact. Browse by sight or name. Change viewpoint, distance and layout for the second project. Recheck the draft after editing.

**Dashboard.** Start inside the task. Pair each answer with evidence. Put the effect of an edit beside the control. Keep labels, values and units together at reading size. Use supplied previews. Explain blocks. Reconcile filters and totals. Restore focus and position. No section quota.

**Motion.** Start complete. On long pages build one scroll transition. Keep the subject in view while its surroundings change. Tie the change to distance (CSS `view()` or a passive scroll listener). On input, animate the affected object. Keep one point fixed. Design the halfway frame. Reverse cleanly. Skip entrances. Keep native scroll, touch and keyboard. Reduced motion goes straight to the result.

## Finish

- Check name, menu and heading together. Copy suggested font folders with OFL and link `font.css`. Check accents, letters and word gaps. Menu near 16px at native spacing. Aim for two headline lines even on phones.
- Group with space. Drop decorative rules, invented logos and arrows. Avoid giant repeated names, accent italics, 01/02, eyebrows, uppercase mono labels, card trios, badges and glow. Serif for supplied identity or request only.
- Take color from material or light. Save cream for visible surfaces. One-color icons. Avoid preset purple and neon. Match photo lighting and grade. No generated pictures. Keep drawn illustration separate from photography.
- Sync picture, controls and results. Label samples. Never invent claims, commands, terms, features or success.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Trusted local HTML or loopback only. For complete sites add `--full`. Open the previews under `.taste-skill/look/` or use project previews without Chromium. Inspect type and crops at full size. Count sections by sight. Recompose repeated splits. Check copied text. Compare the weakest view with a peer, then fix it.

Test the main action and keyboard return. For trusted offline HTML try `--task steps.json --motion task`. Skip submissions, external links and downloads. See `--help` for examples, scroll and breakpoint checks. Report results and missing inputs.
