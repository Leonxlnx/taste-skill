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

Keep the brief, language, identity, stack, accessibility and behavior. Scope small edits. Critique what you see, biggest fix first. For an existing 2.5 kit build with an armed gate or an explicit kit request, follow [the kit workflow](references/kit.md) instead.

## Direction

**Three seconds on a phone.** Name the offer. Keep place, date and price terms close. Show what happens in the example. Keep the writer’s instructions off the page. Use plain B2 English or the local language. Skip slogans and setup questions. Make the next action clear. A work can open directly. Defer other controls. Keep text alternatives. See [Taste Copywriting](references/writing.md).

When possible, study three peers on phones and past the opening. What stays as you scroll? Take one useful relationship. Close the references. Compose around your subject.

Credit licensed work. Preview with `node "<skill>/scripts/look.mjs" --assets <folder>`. Check `sources.jpg` for images, `fonts.json` for fonts. See `--help` for `--cover`.

New layout with Node 22+? Run from the project. `<skill>` is this folder. Use English or German facts without names, secrets or shell syntax.

```sh
node "<skill>/scripts/style.mjs" <kind> "<trade, distinctive facts, desired action>"
```

Kinds include `portfolio`, `product`, `place`, `site`, `dashboard` for tools and `software` for their marketing. Add `--media photo|film|work|model|ui|data|type` for supplied material and `--single` for one image.

Keep about five suitable IDs. Draw **once** with `--from id,id,... --start`. Add `--story` for full pages and `--type` for fonts. With `--type` and Chrome or Edge, fit `--title "Public heading"` or `--words labels.json` (see `--help`).

Outside dashboards, add `--image file.jpg` per trusted still for colors. With `--words` or `--title`, full photos get contrast checks. Optional `--embed` saves photos in a private `proof.html`. Without files rotate leads with `--pool N`. Keep source order.

Read the named guide. Fill the drawn HTML and CSS in your stack. Keep the subject, title and menu positions at both sizes. Drop unused slots.

Without Node, sketch both sizes privately. On a tall phone, turn a long plan upright, redraw the scene or bring the next example into view. Keep related items close.

## Build

**Full websites, landing pages and portfolios.** Build at least **eight distinct sections** unless asked for less. Give each visitor question a different proof. Include the opening. Count a gallery, comparison, form or tool once. Exclude navigation, breaks, notes, credits, footer and dialogs.

Use `sequence.txt` for the questions. Adapt `body.html` and `body.css` to your evidence at both sizes. Let the first scroll explain the opening. Change scale midway.

Show an example before input. Keep controls beside results. Carry choices to the final action and back to edit.

**Software.** Does one result explain the tool with the title hidden? Carry it into the demo. Defer charts and playback unless requested.

**Portfolio.** Show the maker’s role. Label proposals. Keep proportions, credits and contact. Browse by sight or name. Change viewpoint, distance and layout for the second project. Recheck the draft after editing.

**Dashboard.** Open inside the task. Pair answers with evidence, edits with effects. Keep labels, values and units together at reading size. Use supplied previews. Explain blocks. Reconcile filters and totals. Restore focus and position. No section quota.

**Motion.** Start complete. On long pages build one scroll transition. Keep the subject in view while its surroundings change. Use the transition files if the art fits. On input, animate the affected object. Keep one point fixed. Design the halfway frame. Reverse cleanly. Skip entrances. Keep native scroll, touch and keyboard. Reduced motion goes straight to the result.

## Finish

- Link `font.css`, keep `OFL.txt` and use the drawn title weight and spacing. Adjust size and line breaks before tightening letters. Check accents and word gaps. Menu near 16px at native spacing.
- Group with space. Drop decorative rules, invented logos and arrows. Avoid giant repeated names, accent italics, 01/02, eyebrows, uppercase mono labels, card trios, badges and glow. Serif for supplied identity or request only.
- Take color from material or light. Save cream for visible surfaces. One-color icons. Avoid preset purple and neon. Match photo lighting and grade. Use original drawings or licensed assets. Keep illustration separate from photos.
- Sync picture, controls and results. Label samples. Never invent claims, commands, terms, features or success.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Trusted local HTML or loopback only. For complete sites add `--full`. Inspect `.taste-skill/look/` or project previews at full size. Check type, crops, section count and price terms in copied text. Rework familiar splits. Compare the weakest view to a peer and fix it.

Test the main action and keyboard return. For trusted offline HTML try `--task steps.json --motion task`. Skip submissions, external links and downloads. See `--help` for examples, scroll and breakpoint checks. Report results and missing inputs.
