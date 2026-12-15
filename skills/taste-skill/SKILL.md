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

## First screen

**Say what you offer in everyday words.** Make that the homepage heading. Keep the place, date and price beside the offer. Keep terms with prices, including in copies. B2 English or natural local phrasing. Skip slogans, matched phrases and setup questions. For copy use [Taste Copywriting](../taste-copywriting/SKILL.md) when available.

For supplied media or fonts run `node "<skill>/scripts/look.mjs" --assets <folder>`. Point to the folder holding the files. Inspect `.taste-skill/look/sources.jpg` and any `fonts.json`. On ambitious jobs with browsing study three peers past their openings. Use licensed photos when allowed. Keep credits.

## Direction

For new layouts run once from the project with Node 22+. Replace `<skill>` with this folder. Use English facts without names, secrets or shell syntax.

```sh
node "<skill>/scripts/direct.mjs" <kind> "<trade, distinctive facts, desired action>"
```

Use `dashboard` for tools, `software` for their marketing, `portfolio` for work, `product` for goods, `place` for visits, `site` otherwise. Add `--media photo|film|work|model|ui|data|type` for supplied material. With no assets add `--invent` for an open product shape, industry-neutral software demo or requested graphic study. Add `--type` for an open Latin font. Equally good examples, works or product colors? Add `--pool N` with their count (2–100 in brief or sheet order, skip dashboards).

Apply the first arrangement to the whole opening. If the material contradicts it try `--variant 1`. For several sites in sibling folders add `--series 1`, then 2, 3 and so on. Keep the process off the page.

Without Node, use the last Latin letter of the project name or brief for an open website layout. A–I fit the subject between words of one large heading. J–R run it down the middle between heading and action. S–Z extend a surface edge to edge. Put the heading where its own lettering goes.

## Build

**Websites.** Make the offer clear in three seconds on a phone. Fill the frame with the subject in use. Start from the part someone handles. Leave out symbols for the trade or city. Fit words to a real edge. If two independent columns remain, recompose.

**Software marketing.** Show what the tool changes. For an open demo, fill the opening with one object from the customer's day. Plain CSS is enough. Without Node start its name with the project letter. Carry that example into the working demo. Save charts and playback for the next screen unless requested up front.

**Full websites, landing pages and portfolios.** Build at least **eight distinct sections** unless asked for less. Include the opening. Count a gallery, comparison or form once. Skip navigation, notes, breaks, footer, credits and dialogs.

**For long pages, design the middle first.** Give the hardest decision the most space. Show what changes under the visitor's control. Work outwards from there. Answer each question once. Fit short answers together. Break up alternating bands. Revisit the subject at another scale to show a new fact. Carry selections into the last action. Link back to edit.

**Portfolio.** Show precisely what the maker did. Fit the name to an edge in the work. Label proposals. Keep proportions, credits and contact. Browse by sight or name. Keep position. After shortlisting, browse again and recheck the draft.

**Dashboard.** Start inside the task. Pair the answer with evidence. Use supplied previews. Keep labels, values and units together at reading size. Explain blocks. Show effects. Reconcile filters and totals. Restore focus and position. No section quota.

## Finish

- Check name, menu and heading together. For a suggested face copy its folder including OFL, link `font.css` and use its family. Size words before tightening. Check accents and word gaps. Menu near 16px at native spacing. Aim for two headline lines even on phones.
- Group with space. Drop decorative rules, invented logos and arrows. Avoid giant repeated names, accent italics, 01/02, eyebrows, uppercase mono labels, card trios, badges and glow. Serif for supplied identity or request only.
- Take color from material or light. Save cream for visible surfaces. One-color icons. Avoid preset purple and neon. Match light and grade in supplied or licensed photos. No generated pictures. Keep drawn illustration separate from photography.
- **Animate the subject.** Connect two views through one moving detail. Show cause and effect on input. Check start, midpoint and end for readable words and clear edges. Preserve native scroll and touch. Give keyboard users immediate control. Respect reduced motion.
- Sync picture, controls and results. Label samples. Never invent claims, commands, terms, features or success.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Add `--full` for full sites and portfolios. Trusted local HTML or loopback URL only. Add `--root dist` for `dist/index.html`. See `--help`. Without Chrome, Edge or Chromium use project previews.

For full sites compare `overview.jpg` and `page.jpg` in `.taste-skill/look/`. Otherwise open the listed previews. Count sections by sight. Recompose repeated splits. Check claims and copied words against the brief. Inspect menus, type and crops at full size. Compare the weakest view with a peer when possible. Fix breakage and redesign that view.

Test the main action and keyboard return. On offline HTML without live actions add up to three `--task steps.json` files. Try `[["tap","#edit"],["see","dialog[open]"],["key","Escape"],["see","#edit:focus"]]`. Use `["reopen"]` to check saved work in a new tab. Use `--motion task` to watch a single flow that stays in one tab. Add `--strip` for stills, `--motion 0:1600` for scroll, `--quick` or `--at 320` to recheck or `--against path/to/report.json` to compare. Report checks and missing inputs.
