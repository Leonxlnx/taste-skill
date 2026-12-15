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

**Name the offer in everyday words.** A first-time visitor should know what this is and what to do in three seconds on a phone. Make the offer the homepage heading. Keep place, date and price with the offer. Keep terms with prices even in copied text. Use B2 English or natural local phrasing. Skip slogans, matched phrases and setup questions. For copy use [Taste Copywriting](../taste-copywriting/SKILL.md) when available.

On ambitious jobs with browsing study three peers past the opening. Use licensed photos and give credit. Inspect media and fonts with `node "<skill>/scripts/look.mjs" --assets <folder>`. Open `.taste-skill/look/sources.jpg` and any `fonts.json`. For cover photos add `--cover 1:15,10,75,90` (image number then subject left,top,right,bottom %). Check `cover.jpg` and `cover.json`.

For new layouts run once from the project with Node 22+. Replace `<skill>` with this folder. Use facts in English or German. Omit names, secrets and shell syntax.

```sh
node "<skill>/scripts/direct.mjs" <kind> "<trade, distinctive facts, desired action>"
```

Use `dashboard` for tools, `software` for their marketing, `portfolio` for work, `product` for goods, `place` for visits, `site` otherwise. Add `--media photo|film|work|model|ui|data|type` for supplied material. With no assets add `--invent` for an open product shape, industry-neutral demo or requested graphic study. Add `--type` for an open Latin font. For equally good leads add `--pool N` with their count (2–100 in brief or sheet order, skip dashboards).

Use the first arrangement across the opening. If the material contradicts it try `--variant 1`. For sibling sites add `--series 1`, then 2, 3 and so on. Keep the process off the page.

Without Node, use the last Latin letter of the project name or brief for an open layout. A–I fit the subject between words of a large heading. J–R run it down the middle between heading and action. S–Z extend a surface edge to edge. Set the title where its lettering goes.

## Build

**Full websites, landing pages and portfolios.** Build at least **eight distinct sections** unless asked for less. Give each a different visitor question and concrete evidence. Include the opening. Count a gallery, comparison or form once. Skip navigation, notes, breaks, footer, credits and dialogs.

**Design the middle first.** Find the decision people would struggle to explain in words. Let them try it at a useful scale. Keep control and result in the same view even on phones. Show a useful example before input. Keep empty states compact. Carry the choice into the final action and back to edit.

**Website opening.** Fill the frame with the subject in use. Start with the detail someone handles. Fit words to a real edge. If two independent columns remain, recompose. Skip symbols for the trade or city. Later, change scale to reveal a new fact. Break up alternating bands.

**Software marketing.** Show what changes. For an open demo use one object from the customer's day. Plain CSS is enough. Without Node start its name with the project letter. Carry it into the demo. Save charts and playback for later unless requested up front.

**Portfolio.** Show what the maker did, beside the work. Label proposals. Keep proportions, credits and contact. Browse by sight or name. After shortlisting, browse again and recheck the draft.

**Dashboard.** Start inside the task. Pair the answer with evidence. Use supplied previews. Keep labels, values and units together at reading size. Explain blocks. Reconcile filters and totals. Restore focus and position. No section quota.

**Animate the subject.** Connect two views through one moving detail. Design the halfway pose. What stays fixed? Can you see what changed? Reverse mid-move. Keep up with input, preserve native scroll and touch, support keyboard and reduced motion.

## Finish

- Check name, menu and heading together. For a suggested face copy its folder including OFL, link `font.css` and use its family. Fit by size. Check accents and word gaps. Menu near 16px at native spacing. Aim for two headline lines even on phones.
- Group with space. Drop decorative rules, invented logos and arrows. Avoid giant repeated names, accent italics, 01/02, eyebrows, uppercase mono labels, card trios, badges and glow. Serif for supplied identity or request only.
- Take color from material or light. Save cream for visible surfaces. One-color icons. Avoid preset purple and neon. Match photo lighting and grade. No generated pictures. Keep drawn illustration separate from photography.
- Sync picture, controls and results. Label samples. Never invent claims, commands, terms, features or success.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Trusted local HTML or loopback URL only. For complete sites add `--full`. Compare `overview.jpg` and `page.jpg` in `.taste-skill/look/`. Otherwise open the listed previews. Add `--root dist` for `dist/index.html`. See `--help`. Without Chrome, Edge or Chromium use project previews.

Count sections by sight. Recompose repeated splits. Check claims and copied words. Inspect menus, type and crops at full size. Compare the weakest view with a peer if possible. Fix breakage and redesign that view.

Test the main action and keyboard return. On offline HTML without live actions add up to three `--task steps.json` files. Try `[["tap","#edit"],["see","dialog[open]"],["key","Escape"],["see","#edit:focus"]]`. Use `["reopen"]` to check saved work in a new tab. Use `--motion task` to watch one flow in one tab. Add `--strip` for stills, `--motion 0:1600` for scroll, `--quick` or `--at 320` to recheck or `--against path/to/report.json` to compare. Report checks and missing inputs.
