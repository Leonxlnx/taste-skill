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

Follow the brief, language, identity, stack, components, accessibility and existing behavior. Keep small edits local. For critique, inspect first and lead with the biggest fix. For an existing 2.5 kit build with an armed gate or an explicit kit request, follow [the kit workflow](references/kit.md) instead.

## Begin with the work

Before styling, say what someone can do here in everyday words. On a homepage, use that as the heading. Give the example, theme or special offer its own line. Keep prices and conditions together, even in a copied plan. Use B2 English or natural local phrasing. Drop slogans, matched phrases and setup questions. For copy, use [Taste Copywriting](../taste-copywriting/SKILL.md) when available.

Inspect the material. `<skill>` is this folder. Run tools from the project. Each has `--help`. For supplied media or fonts run `node "<skill>/scripts/look.mjs" --assets <folder>`. Open `.taste-skill/look/sources.jpg` and any `fonts.json`. On ambitious jobs with browsing, study three excellent peers beyond their openings. Notice where the scale changes.

For new layouts use Node 22+ once for a direction. Give facts in English. Name the trade. Mention fictional samples if requested. Omit names, secrets and shell syntax.

```sh
node "<skill>/scripts/direct.mjs" <kind> "<subject, distinctive facts, desired action>"
```

Use `dashboard` for tools, `software` for their marketing, `portfolio` for work, `product` for goods, `place` for visits, `site` otherwise. Add `--media photo|film|work|model|ui|data|type` for supplied material. With no assets add `--invent` for an open product shape, an industry-neutral software demo or an explicitly requested portfolio graphic study. Add `--type` for an open Latin font. Equally good subjects? Add `--pool N` with their count (2–100, brief or contact sheet order from 1, skip dashboards).

**Apply the first arrangement to the whole opening, including its words.** If the material contradicts it, try `--variant 1`. Without Node derive it from two facts. Keep design notes off the page.

## Build it

**Websites.** Make the offer clear in three seconds, including the phone crop. Use the whole opening for the thing someone came to see or try. Keep the deciding input with its result. Fit words and controls to a real edge of the work. If the halves could switch sides untouched, recompose them.

**Software.** Say what the tool does in one heading. Keep it together before controls on phones. With `--invent`, fill the view with one recognizable moment in the example. Plain HTML and CSS are fine. Save the demo title, charts and playback for the next step unless requested up front.

**Full websites, landing pages and portfolios.** Build at least **eight distinct sections** unless asked for less. Count by sight. Each needs its own composition and a new answer. Include the opening. Keep notes with their subject. Count each gallery, comparison or form once. Skip navigation, footer, credits, dialogs and visual breaks. Make a detail from the opening useful halfway down. Carry the visitor’s choice through to the last available action. Avoid repeating a question already answered.

**Portfolio.** Show the work as its audience sees it. Fit the studio name to a line in the work. Label proposals. Keep proportions, credits and contact. Reach projects by sight or name. Skip caption and arrow bars. Preserve browsing position. Keep enquiry choices separate. Browse another item and recheck the draft.

**Dashboard.** Start inside the task. Put an answer beside the records that prove it. Use supplied previews to recognize items. Keep labels, values and units together at reading size. Explain blocks. Show effects. Reconcile filters and totals. Restore focus and position on return. No section quota or decorative scenes.

## Craft

- Set name, menu and heading together. For a suggested face copy its folder with its OFL, link `font.css` and use the named family. Check coverage. Start at native spacing, menu near 16px. Try `-0.02em` on loose display type. Check word gaps and accents. Keep numbers with units. Fit headings in two lines even on phones. Keep the place, date and price right beside the offer if they need their own line.
- Group with space. Drop decorative rules and arrows. Avoid improvised wordmarks, giant repeated names, accent italics, 01/02/03, eyebrows, uppercase mono labels, card trios, badges and glow. Serif only for a supplied identity or on request.
- Draw color from the material. Use one-color icons. Avoid unrequested violet, neon or mustard on beige. Match light and grade in supplied or licensed photos. No generated pictures. Never mix photography and drawn illustration.
- **Animate a connection.** Find two useful views of the same subject. Keep a recognizable point in sight as scale or state changes with scroll or input. Check moving edges against text, including halfway through. Preserve native scrolling, touch, keyboard and reduced motion. Every still must make sense.
- Keep picture, controls and results in sync. Label samples. Never invent features, endorsers, commands, terms or successful submissions.

## Inspect and revise

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Add `--full` for full sites and portfolios. Trusted local HTML or loopback URL only. For `dist/index.html` add `--root dist`. See `--help`. Without Chrome, Edge or Chromium use project preview tools.

Open `.taste-skill/look/` previews. Scan the whole scroll small. Count distinct sections again at this size. Recompose repeated splits. Check copied text against the brief. Check menu, words, crops and type at full size. Compare the weakest view to a peer at the same scale when possible. Fix breakage. Weigh hints in context. Redesign the least specific part.

Test the main action and keyboard return. On offline HTML without live actions, add up to three `--task steps.json` files. Try `[["tap","#edit"],["see","dialog[open]"],["key","Escape"],["see","#edit:focus"]]`. Use `["reopen"]` once between steps to check saved work in a new tab. Use `--strip` for scroll stills, `--motion 0:1600` for playback, `--quick` or `--at 320` to recheck, `--against path/to/report.json` to compare. Report results, checks and missing inputs.
