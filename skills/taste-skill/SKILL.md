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

Respect the brief, language, identity, stack, components, accessibility and existing behavior. Keep small edits local. For critique, inspect first and lead with the highest-impact fix. For an existing 2.5 kit build with an armed gate or an explicit kit request, follow [the kit workflow](references/kit.md) instead.

**Write before layout.** Say what someone gets or can do in everyday language. Put the answer in the largest words. Skip the setup question and the slogan. Add only what resolves their biggest doubt. Keep conditions together. Use B2 English or natural local phrasing. For new or revised copy, use [Taste Copywriting](../taste-copywriting/SKILL.md) when available.

## Decide what leads

Inspect the material. `<skill>` is this folder. For supplied images, clips or fonts run `node "<skill>/scripts/look.mjs" --assets <folder>`. Check `.taste-skill/look/sources.jpg` and `fonts.json` beside it. With browsing on ambitious jobs, follow three excellent peers past the opening. Notice where each spends space. Keep the study private.

For a new composition run once with Node 22+. Use positive facts in English. Describe a maker by their craft. Omit names, private details and shell syntax.

```sh
node "<skill>/scripts/direct.mjs" <kind> "<subject, distinctive facts, desired action>"
```

Use `dashboard` for tools, `software` for their marketing, `portfolio` for work, `product` for goods, `place` for visits, `site` otherwise. With material add `--media photo|film|work|model|ui|data|type`. Without it, add `--invent` only for an open product shape or an industry-neutral software demo.

When free to choose a Latin font, add `--type`. For the suggested face copy its folder including `OFL.txt`, link `font.css` and use the named family. Check language coverage.

Treat the result as a sketch. Keep its useful relationship. Change the staging if it crowds the opening or needs missing assets. Without Node derive it from two interacting facts. `--variant 1` explores another idea.

## Build the whole experience

* **Sites.** Make the offer and a next step clear in one glance at a still frame. Let one subject dominate. Save the lesson, annotations and controls for the point of use.
* **Full websites and landing pages.** Build **at least eight distinct sections** down the page, including the opening. Count a form, gallery or comparison once. Exclude navigation, footer, dialogs and decorative breaks. Follow the questions this visitor still has. Give each answer its own content and scale. Give the middle a discovery worth scrolling for. Resolve the last doubt by the action. Use real detail before adding copy. Respect explicit shorter scopes.
* **Portfolios.** Let the work set the identity. Edit the order to express an opinion. Preserve proportions, selection, credits, contact and a route back from detail.
* **Dashboards.** Start inside the task. Give the hardest comparison room. Align units and label scope. Make filters, totals, details and empty states agree. Preserve focus and context on return. Skip decorative metrics and scroll effects.

Start with the simplest convincing composition. Spend custom code where it changes understanding. Animate a meaningful change. Keep a familiar detail in view across the transition. A pinned scene must develop. Design the halfway view and the reduced-motion version. Preserve native scroll, touch and keyboard use. Drive controls, picture and results from one state.

## Edit

- Set the actual name and menu at final size. Choose a well-cut sans that suits these words. Keep small text comfortably spaced. Skip improvised wordmarks and giant echoes of the product name. Serif only for a supplied identity or explicit direction. Two headline lines at most, even on a phone.
- Compose with space before drawing lines. Keep arrows for directions that need them. Remove redundant routes, captions and symbols. Skip italic accent words, eyebrows, uppercase mono labels, decorative 01/02/03, repeated card trios, floating badges and glow.
- Take color from material. Avoid unrequested violet or neon. Keep interface icons one color. Preserve real status and data distinctions.
- Use supplied or licensed photographs with one light and grade. Never mix photos with hand-drawn illustration. No generated pictures. Identify stand-ins.
- Label samples. Show only actions the product offers. Never invent features, endorsements, commands or successful submissions. Flag missing inputs in the handoff.

## Inspect and revise

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Add `--full` for full sites and landing pages. Use trusted local HTML or a loopback URL. For `dist/index.html` add `--root dist`. See `--help`. Without Chromium, Chrome or Edge, use project preview tools.

Open the listed previews in `.taste-skill/look/`. Check small type and suspect crops at full size. Fix breakage. Weigh hints in context. Test the main action and keyboard return. On offline HTML without live actions, combine up to three `--task steps.json` files with `--strip` for stills or `--motion 0:1600` for scroll playback. Try `[["tap","#edit"],["see","dialog[open]"],["key","Escape"],["see","#edit:focus"]]`.

Check the whole scroll for depth and repeated layouts. Count actual changes of subject. Which part could another brand reuse unchanged? Compare the weakest crop and transition to a peer at equal scale when available. Redesign the least specific part. Recheck with `--quick` or target `--at 320`. Compare prior work with `--against path/to/report.json`. Judge originality yourself. Report results, checks and missing inputs.
