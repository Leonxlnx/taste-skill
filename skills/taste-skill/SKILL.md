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

**Public hero.** Let one image, object or typographic idea own the space. Group the words in one place. Name the offer in plain language. Add one readable paragraph only if needed. A visitor should get it in three seconds and see the next step. Move prices with terms, choices, captions and tool controls to the first scroll. Honor explicit requirements. Keep text alternatives. See [Taste Copywriting](references/writing.md).

Study three peers past the opening and on phones when possible. Take a relationship between elements. Close the references.

Credit licensed work. Preview with `node "<skill>/scripts/look.mjs" --assets <folder>`. Check `sources.jpg` for images, `fonts.json` for fonts. See `--help` for `--cover`.

New layout with Node 22+? Run from the project. `<skill>` is this folder. Use English or German facts without names, secrets or shell syntax.

```sh
node "<skill>/scripts/style.mjs" <kind> "<trade, distinctive facts, desired action>"
```

Kinds include `portfolio`, `product`, `place`, `site`, `dashboard` for tools and `software` for their marketing. Add `--media photo|film|work|model|ui|data|type` for supplied material and `--single` for one image.

Keep about five fits. Draw **once** with `--from id,id,... --start`. Add `--story` for full pages and `--type` for fonts. With `--type` and Chrome or Edge, fit `--title "Public heading"` or `--words labels.json` (see `--help`).

Outside dashboards, add `--image file.jpg` per trusted still for colors. With `--words` or `--title`, full photos get contrast checks. Optional `--embed` saves photos in a private `proof.html`. Without files rotate leads with `--pool N`. Keep source order.

Read the named guide. Use the drawn HTML and CSS in your stack. Keep subject, title and menu positions at both sizes. Leave extra slots empty.

Without Node, sketch both sizes privately. Redraw wide scenes for tall phones.

## Build

**Full websites, landing pages and portfolios.** Build at least **eight distinct sections** unless asked for less. Give each visitor question a different proof. Include the opening. Count a gallery, comparison, form or tool once. Exclude navigation, breaks, notes, credits, footer and dialogs.

Use `sequence.txt` for the questions. Adapt `body.html` and `body.css` to your evidence at both sizes. Let the first scroll explain the opening. Change scale midway.

Show an example before input. Keep controls by results. Preserve choices on return.

**Software marketing.** Lead with one outcome. Put the live demo, labels and chart together below. For an original backdrop try `node "<skill>/scripts/gradient.mjs" <hex,hex,hex> --at mid-left` with your own colors and text position.

**Portfolio.** Show the maker’s role. Label proposals. Keep proportions, credits and contact. Browse by sight or name. Change distance and layout on the second project.

**Dashboard.** Open inside the task. Pair answers with evidence, edits with effects. Keep labels, values and units together at reading size. Use supplied previews. Explain blocks. Reconcile filters and totals. Restore focus and position. No section quota.

**Motion.** Start complete. On long pages build one scroll transition. Keep the subject in view while its surroundings change. Use matching transition files. On input, animate the affected object. Keep one point fixed. Design the halfway frame. Reverse cleanly. Skip entrances. Keep native scroll, touch and keys. Reduced motion goes to the result.

## Finish

- Link `font.css`, keep `OFL.txt` and use the drawn title weight and spacing. Adjust size and line breaks before tightening letters. Check accents and word gaps. Menu near 16px at native spacing.
- Group with space. Drop decorative rules, invented logos and arrows. Avoid giant repeated names, accent italics, 01/02, eyebrows, uppercase mono labels, card trios, badges and glow. Serif for supplied identity or request only.
- Take color from material or light. Save cream for visible surfaces. One-color icons. Avoid preset purple and neon. Match photo lighting and grade. Use original drawings or licensed assets. Keep illustration separate from photos.
- Sync picture, controls and results. Label samples. Never invent claims, commands, terms, features or success.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Trusted local HTML or loopback only. For complete sites add `--full`. Inspect `.taste-skill/look/` or previews. At quarter size, merge scattered bits of text or move them down. At full size check type, crops, sections and copied terms. Compare the weakest view to a peer and fix it.

Test the main action and keyboard return. For trusted offline HTML try `--task steps.json --motion task`. Skip submissions, external links and downloads. See `--help`. Report results and missing inputs.
