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

Honor the brief, language, identity, stack, accessibility and behavior. Scope edits. Critique the biggest visible issue first. For an existing 2.5 kit build with an armed gate or an explicit kit request, follow [the kit workflow](references/kit.md) instead.

## Direction

**Public opening.** A visitor should understand the offer and next step in three seconds. Let one subject or typographic idea dominate. Group the words. Use [plain language](references/writing.md). One supporting paragraph at most. Unless requested, move prices with terms, captions, choices and controls below. Keep text alternatives.

Study three peers past the opening and on phones when possible. Take a relationship between elements. Close the references. Credit licensed work. Inspect supplied images and fonts with `node "<skill>/scripts/look.mjs" --assets <folder>`.

For new layouts with Node 22+, run from the project. `<skill>` is this folder. Use public facts in English or German. Omit names, secrets and shell syntax.

```sh
node "<skill>/scripts/style.mjs" <kind> "<trade, distinctive facts, desired action>"
```

Choose `site`, `product`, `place`, `portfolio`, `software` (marketing) or `dashboard` (tool). For supplied material add `--media photo|work|film|ui|model|data|type` and `--single` for one subject.

Check the proposed five against the content and assets. Swap or drop weak fits. Repeat **once** with `--from id,id,... --start`. Add `--story` for full pages and `--type` for fonts. With a font and Chrome or Edge, fit `--title "Public heading"` or `--words labels.json`. For photos outside dashboards repeat `--image file.jpg` in source order for color or `--pool N` to rotate leads. `--embed` keeps photos in a private `proof.html`. See `--help`.

Follow the named guide. Keep title, subject and menu positions. Omit unused slots. Without Node sketch both layouts. Recompose for tall phones. Fold crowded links with `menu.css` and deferred `menu.js` on static sites.

Use `.ts-button` on the main link or button where offered. For a separate action try `node "<skill>/scripts/button.mjs" "Label"`. Add `--href` for links.

## Build

**Full websites, landing pages and portfolios.** Build at least **eight distinct sections** unless asked for less. Include the opening. Count a gallery, form, comparison or tool once. Exclude navigation, breaks, notes, credits, dialogs and footer.

Adapt `sequence.txt`, `body.html` and `body.css`. Answer a different question with evidence each time. Explain the offer on first scroll. Change scale midway.

- **Software marketing.** Show one outcome. Put the live demo, labels and chart together below. Try `node "<skill>/scripts/gradient.mjs" <hex,hex,hex> --at mid-left` with your colors and position.
- **Portfolio.** Show role, work, credits and contact. Browse visually or by name. Change distance on project two.
- **Dashboard.** Start inside the task. Pair answers with evidence, edits with effects. Group labels, values and units at reading size. Explain blocks. Reconcile filters and totals. No section quota.
- **Interaction.** Show an example before input. Keep controls by results. Restore choices, focus and position. Start complete. On long pages connect two sections with motion around a fixed subject. On input move the affected object. Check halfway and reverse. Keep native scroll, keys and touch. Reduced motion goes straight to the result.

## Finish

Link `font.css` and retain `OFL.txt`. Try actual words. Adjust width, breaks and size before tightening. Check accents and word gaps. Menu near 16px at native spacing.

Use space. Skip decorative rules, invented marks, routine arrows, repeated giant names, accent italics, 01/02, eyebrows, uppercase mono labels, card trios, badges and glow. Serif for supplied identity or request only.

Use original or licensed assets. Take color from material or light. Reserve cream for visible surfaces. Avoid preset purple and neon. Use one-color icons. Match photo lighting. Keep illustration separate. Label samples and proposals. Never invent claims, commands, terms, features or success.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Trusted local HTML or loopback only. Add `--full` for complete sites. Inspect `.taste-skill/look/`. At quarter size move scattered text together or down. At full size check type, crops, sections and wording. Compare the weakest view to a peer and fix it.

Test the main action and keyboard return. For trusted offline HTML try `--task steps.json --motion task`. Skip submissions, external links and downloads. Report results and gaps.
