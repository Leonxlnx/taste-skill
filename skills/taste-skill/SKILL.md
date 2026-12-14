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

**Write before layout.** Keep the heading to one idea. Say what someone gets or can do in words they use. Keep conditions next to the offer. Drop slogans, setup questions and invitations to explore. Use B2 English or natural local phrasing. For copy, use [Taste Copywriting](../taste-copywriting/SKILL.md) when available.

## Give the page its shape

Inspect the material. `<skill>` is this folder. For supplied media or fonts run `node "<skill>/scripts/look.mjs" --assets <folder>`. Open `.taste-skill/look/sources.jpg` and any `fonts.json` beside it. On ambitious jobs with browsing, study three excellent peers past the opening. Study the size and position of their most important evidence.

For a new composition run once with Node 22+. Use positive facts in English. Describe a maker by their craft. Omit names, private details and shell syntax.

```sh
node "<skill>/scripts/direct.mjs" <kind> "<subject, distinctive facts, desired action>"
```

Use `dashboard` for tools, `software` for their marketing, `portfolio` for work, `product` for goods, `place` for visits, `site` otherwise. For supplied material add `--media photo|film|work|model|ui|data|type`. For an open Latin font add `--type`. If 2–100 subjects suit the opening equally well, add `--pool N` with their count. Follow brief or contact sheet order, starting at 1. Skip on dashboards. No supplied media? Add `--invent` for an open product shape or a software demo that could serve different industries, including developer tools.

**Build the spatial relationship in the first line.** Place related things together at useful scale. Fit the words and menu around them. If it conflicts with the brief or assets try `--variant 1`. Without Node derive it from two facts. Keep design notes off the page.

**Sites.** Compose a still that explains the offer in three seconds. Let one subject dominate. A service can show a sample of what the client receives. Keep teaching, labels and controls for closer inspection. Carry the visitor's choice into the next step. Where navigation already leads to the next section, skip the jump button. Check the phone crop separately.

**Software.** One heading says what the tool does. Keep it together above any controls on phones. With `--invent`, let the example supply the picture. Fill the space with a single recognizable moment. Plain HTML and CSS are fine. Save the demo title, charts and playback for the next step unless requested up front.

**Full websites, landing pages and portfolios.** Build at least **eight distinct sections**, opening included, unless asked for less. Answer this visitor's questions in order. Change the scale and placement of the evidence as the questions change. A form, gallery or comparison counts once. Exclude navigation, footer, dialogs and decorative breaks. Combine near repeats. Bring something from the opening back in the middle at a new scale or in a changed state. Use it to answer a harder question. End where the visitor can act with the last doubt answered.

**Portfolio.** Show the work as its audience encounters it. Let one piece lead into the next. Make projects reachable by name or by sight. Skip the row of caption, counter and arrows. Keep proportions, credits and contact. Keep browsing position. When someone picks a piece for an enquiry, store that choice separately. View another piece and recheck the draft.

**Dashboard.** Start inside the task. Give the hardest comparison room. Keep labels, values, units and consequences together at reading size. Show why an action is blocked, the way forward and what changed after acting. Reconcile filters, counts and details. Keep focus and position on return. No section quota or decorative scenes.

## Craft

- Set the real name, menu and heading together. For a suggested face copy its folder with its OFL, link `font.css` and use the named family. Check coverage. Start at native spacing, menu near 16px. Try `-0.02em` on large type if loose. Check word gaps, accents and line breaks. Keep numbers with their units. Fit headings in two lines even on phones. Resize before cutting meaning.
- Let space do the grouping. Skip decorative lines. Omit arrows on links and buttons unless direction is the action. Avoid improvised wordmarks, giant repeated names, accent italics, decorative 01/02/03, eyebrows, uppercase mono labels, card trios, floating badges and glow. Serif only for a supplied identity or on request.
- Take color from material. Keep UI icons one color. Avoid unrequested violet, neon or mustard on beige. Keep photographs supplied or licensed and consistent in light and grade. No generated pictures. Never mix photography and drawn illustration.
- Keep controls, picture and results in sync. Animate the change that matters most. Keep a recognizable detail in view. Check where moving edges pass text, from start to finish and with reduced motion. Preserve native scrolling, touch and keyboard use. Every still must make sense.
- Show only actions the product offers. Label samples. Never invent features, endorsers, commands, terms or successful submissions. Flag missing inputs in the handoff.

## Inspect and revise

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Add `--full` for full sites and portfolios. Use trusted local HTML or a loopback URL. For `dist/index.html` add `--root dist`. See `--help`. Without Chrome, Edge or Chromium use project preview tools.

Open the previews in `.taste-skill/look/`. View the whole scroll at thumbnail size. Can you tell the offer from its example at a glance? Is the middle as specific as the opening? Count real changes of subject. If three parts in a row put the same size heading and example in the same place, recompose the middle one. Inspect small type, actual wording and crops at full size. Compare the weakest view to a peer at equal scale when possible. Fix breakage. Weigh hints in context. Redesign the least specific part.

Test the main action and keyboard return. On offline HTML without live actions, combine up to three `--task steps.json` files with `--strip` for stills or `--motion 0:1600` for scroll playback. Try `[["tap","#edit"],["see","dialog[open]"],["key","Escape"],["see","#edit:focus"]]`. Recheck with `--quick` or `--at 320`. Check repetition with `--against path/to/report.json`. Report results, checks and missing inputs.
