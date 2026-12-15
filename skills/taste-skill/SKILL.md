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

Respect the brief, language, identity, stack, components, accessibility and existing behavior. Keep small edits local. For critique inspect first and lead with the biggest fix. For an existing 2.5 kit build with an armed gate or an explicit kit request, follow [the kit workflow](references/kit.md) instead.

## Direction

**Three seconds on a phone.** Name the offer in the heading. Keep place, date and price close. Show one next action. Defer extra controls. Keep text alternatives. Use ordinary B2 English or the local language. Skip slogans, matched phrases and setup questions. Keep conditions with prices even in copied text. See [Taste Copywriting](../taste-copywriting/SKILL.md).

For large projects, study three peers beyond the opening if browsing is available. Use licensed photos and give credit. Inspect media and fonts with `node "<skill>/scripts/look.mjs" --assets <folder>`. See `.taste-skill/look/sources.jpg` and any `fonts.json`. For cover photos add `--cover 1:15,10,75,90` (image number then subject left,top,right,bottom %). Check `cover.jpg` and `cover.json`.

New layout with Node 22+? Run once from the project. Replace `<skill>` with this folder. Use English or German facts. Omit names, secrets and shell syntax.

```sh
node "<skill>/scripts/direct.mjs" <kind> "<trade, distinctive facts, desired action>"
```

Use `dashboard` for tools, `software` for their marketing, `portfolio` for work, `product` for goods, `place` for visits, `site` otherwise. Add `--media photo|film|work|model|ui|data|type` for supplied material. With no assets add `--invent` for an open product shape, industry-neutral demo or requested graphic study. Add `--type` for an open Latin font. For equal leads or requested studies add `--pool N` (2–100 in brief or sheet order, skip dashboards).

If the opening clashes, try `--variant 1`. For sibling sites add `--series 1`, then 2, 3 and so on. To change an earlier layout, add `--against path/to/report.json` to both commands outside dashboards. Keep the process off the page.

Without Node, use the last Latin letter of the project name or brief for an open layout. A–I fit the subject between words of a large heading. J–R run it down the middle between heading and action. S–Z extend a surface edge to edge.

## Build

**Full websites, landing pages and portfolios.** Build at least **eight distinct sections** unless asked for less. Give each visitor question a different proof. Include the opening. Count a gallery, comparison, form or tool once. Exclude navigation, breaks, notes, credits, footer and dialogs.

**Storyboard.** Design the hardest answer first. Show a constraint in context. Let one detail fill the screen halfway down. Short answers can take one line.

**Opening.** Align type to an edge of the subject. Show one fact in action. Let the next scroll explain it. Recompose unrelated columns. Skip stock symbols.

Show a useful example before input. Keep controls and effects together on phones. Carry choices to the final action and back to edit. No invented tasks.

**Software.** Build the opening around one result. Hide the title. Can you tell what the tool does? Carry that result into the demo. Plain CSS works. Keep charts and playback below unless requested.

**Portfolio.** Show the maker’s role. Label proposals. Keep proportions, credits and contact. Browse by sight or name. Change viewpoint, distance and layout for the second project. Recheck the draft after editing.

**Dashboard.** Start inside the task. Pair each answer with evidence. Put the effect of an edit beside the control. Keep labels, values and units together at reading size. Use supplied previews. Explain blocks. Reconcile filters and totals. Restore focus and position. No section quota.

**Motion.** Start complete. On long pages build one scroll transition. Keep the subject in view while its surroundings change. Tie the change to distance (CSS `view()` or a passive scroll listener). On input, animate the affected object. Keep one point fixed. Design the halfway frame. Reverse cleanly. Skip entrances. Keep native scroll, touch and keyboard. Reduced motion goes straight to the result.

## Finish

- Check name, menu and heading together. For suggested fonts copy the folder with OFL, link `font.css` and use its family. Fit by size. Keep accents, letters and words separate. Menu near 16px at native spacing. Aim for two headline lines even on phones.
- Group with space. Drop decorative rules, invented logos and arrows. Avoid giant repeated names, accent italics, 01/02, eyebrows, uppercase mono labels, card trios, badges and glow. Serif for supplied identity or request only.
- Take color from material or light. Save cream for visible surfaces. One-color icons. Avoid preset purple and neon. Match photo lighting and grade. No generated pictures. Keep drawn illustration separate from photography.
- Sync picture, controls and results. Label samples. Never invent claims, commands, terms, features or success.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Trusted local HTML or loopback URL only. For complete sites add `--full`. Compare `overview.jpg` and `page.jpg` in `.taste-skill/look/`. Otherwise open the listed previews. Add `--root dist` for `dist/index.html`. See `--help`. Without Chrome, Edge or Chromium use project previews.

Count sections by sight. Recompose repeated splits. Check claims and copied words. Inspect type and crops at full size. Fix breakage. Compare the weakest view with a peer if possible, then redesign it.

Test the main action and keyboard return. On offline HTML without live actions add up to three `--task steps.json` files. Skip submit buttons, downloads and external links. Try `[["tap","#edit"],["see","dialog[open]"],["key","Escape"],["see","#edit:focus"]]`. Use `["reopen"]` to check saved work in a new tab. Use `--motion task` to watch one flow. Add `--strip` for stills, `--motion 0:1600` for scroll, `--edges` for breakpoints, `--quick` or `--at 320` to recheck. Report checks and missing inputs.
