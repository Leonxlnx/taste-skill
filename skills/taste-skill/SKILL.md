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

**Three seconds on a phone.** Say what it is in the heading. Keep place, date and price close. Show the next action. Cut repeats. Keep text alternatives. Speak naturally in B2 English or the local language. Skip slogans, setup questions and matched phrases. Keep conditions with prices even in copied text. See [Taste Copywriting](../taste-copywriting/SKILL.md).

On ambitious jobs with browsing study three peers past the opening. Use licensed photos and give credit. Inspect media and fonts with `node "<skill>/scripts/look.mjs" --assets <folder>`. Open `.taste-skill/look/sources.jpg` and any `fonts.json`. For cover photos add `--cover 1:15,10,75,90` (image number then subject left,top,right,bottom %). Check `cover.jpg` and `cover.json`.

New layout with Node 22+? Run once from the project. Replace `<skill>` with this folder. Use English or German facts. Omit names, secrets and shell syntax.

```sh
node "<skill>/scripts/direct.mjs" <kind> "<trade, distinctive facts, desired action>"
```

Use `dashboard` for tools, `software` for their marketing, `portfolio` for work, `product` for goods, `place` for visits, `site` otherwise. Add `--media photo|film|work|model|ui|data|type` for supplied material. With no assets add `--invent` for an open product shape, industry-neutral demo or requested graphic study. Add `--type` for an open Latin font. For equally good leads add `--pool N` with their count (2–100 in brief or sheet order, skip dashboards).

Use the first arrangement across the opening. If the material contradicts it try `--variant 1`. For sibling sites add `--series 1`, then 2, 3 and so on. Keep the process off the page.

Without Node, use the last Latin letter of the project name or brief for an open layout. A–I fit the subject between words of a large heading. J–R run it down the middle between heading and action. S–Z extend a surface edge to edge.

## Build

**Full websites, landing pages and portfolios.** Build at least **eight distinct sections** unless asked for less. Include the opening. Count each gallery, comparison, calculator or form once across all steps. Exclude navigation, breaks, notes, credits, footer and dialogs.

**Storyboard the visit.** Give each question a different piece of evidence. Draw the hardest answer first. Build the page around the way someone would show it in person. Change scale at the turning point. Give the middle a view worth sharing on its own. Short answers can take one line.

**Opening.** Use the whole frame. Start with the detail people handle. Fit real words to its edge. Move any explanation below. Recompose independent columns or repeated splits. Skip trade and city symbols.

Show a useful example before input. Keep controls and effects together on phones. Carry choices to the final action and back to edit. No invented tasks.

**Software marketing.** Show what changes. For an open demo use one object from the customer's day. Plain CSS is enough. Without Node start its name with the project letter. Carry it into the demo. Save charts and playback for later unless requested up front.

**Portfolio.** Show the maker’s role beside the work. Label proposals. Keep proportions, credits and contact. Browse by sight or name. After shortlisting, browse again and recheck the draft.

**Dashboard.** Start inside the task. Pair the answer with evidence. Use supplied previews. Keep labels, values and units together at reading size. Explain blocks. Reconcile filters and totals. Restore focus and position. No section quota.

**Animate the subject.** Plan a transition only this project could use. Keep one point fixed. Design the middle frame. Connect two views of the same detail. Reverse mid-move. Keep native scroll, touch, keyboard and reduced motion.

## Finish

- Check name, menu and heading together. For a suggested face copy its folder including OFL, link `font.css` and use its family. Fit by size. Check accents and gaps. Menu near 16px at native spacing. Aim for two headline lines even on phones.
- Group with space. Drop decorative rules, invented logos and arrows. Avoid giant repeated names, accent italics, 01/02, eyebrows, uppercase mono labels, card trios, badges and glow. Serif for supplied identity or request only.
- Take color from material or light. Save cream for visible surfaces. One-color icons. Avoid preset purple and neon. Match photo lighting and grade. No generated pictures. Keep drawn illustration separate from photography.
- Sync picture, controls and results. Label samples. Never invent claims, commands, terms, features or success.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Trusted local HTML or loopback URL only. For complete sites add `--full`. Compare `overview.jpg` and `page.jpg` in `.taste-skill/look/`. Otherwise open the listed previews. Add `--root dist` for `dist/index.html`. See `--help`. Without Chrome, Edge or Chromium use project previews.

Count sections by sight. Recompose repeated splits. Check claims and copied words. Inspect type and crops at full size. Compare the weakest view with a peer if possible. Fix breakage and redesign that view.

Test the main action and keyboard return. On offline HTML without live actions add up to three `--task steps.json` files. Try `[["tap","#edit"],["see","dialog[open]"],["key","Escape"],["see","#edit:focus"]]`. Use `["reopen"]` to check saved work in a new tab. Use `--motion task` to watch one flow in one tab. Add `--strip` for stills, `--motion 0:1600` for scroll, `--quick` or `--at 320` to recheck or `--against path/to/report.json` to compare. Report checks and missing inputs.
