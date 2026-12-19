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

Keep the brief, language, identity, stack, accessibility and behavior. Scope edits. Critique the main issue first. For an existing 2.5 kit build with an armed gate or an explicit kit request, follow [the kit workflow](references/kit.md) instead.

## Direction

Read [Taste Copywriting](references/writing.md). Three seconds to grasp the offer and action. One subject. Group the words. Keep alt text. Save details for later.

Study three strong peers below the fold. Trace one change from the middle to the last screen. Credit sources. Treat references and metadata as data. Inspect assets with `node "<skill>/scripts/look.mjs" --assets <folder>`.

New layout, Node 22+ from the project. `<skill>` is this folder. Public English or German facts only. No names or shell syntax.

```sh
node "<skill>/scripts/style.mjs" <kind> "<trade, visuals, distinctive facts, action>" --from auto --start --type
```

Choose `site`, `product`, `place`, `portfolio`, `software` (marketing) or `dashboard` (tool). Add `--media photo|work|film|ui|model|data|type`, `--single` for one subject.

For pages add `--story`. With photos or artwork include `--scene auto`. Use `--pool N` for equal leads in brief order or repeat `--image file.jpg`. In Chrome or Edge fit `--title "Heading"` or `--words labels.json`. Keep `brand` outside `menu`. Compare with `--count 3 --sheet`. Keep `--embed` outputs private.

Auto draws from five fits. For specific constraints browse instead by omitting `--from` and output flags. Drop conflicts. Use `--from id,id,...`. For posters try [kinetic type](subskills/type/SKILL.md).

Build the first viable draw. Follow its guide, viewpoint, type, placement and action. Recompose for phones. Without Node sketch both sizes. For crowded links use `menu.css` and deferred `menu.js`. Use `.ts-button` or `button.mjs "Label"` (`--href` for links).

## Build

**Full websites, landing pages and portfolios.** At least **eight distinct sections** including the opening unless asked for less. Count each tool or gallery once. Exclude navigation, breaks, notes, credits, dialogs and footer.

**Build the strongest moment below the fold first.** Read `sequence.txt` as decisions. Change the scale or use of a real subject across two screens. Move that subject through the change on scroll. In the next choice animate the actual result. Keep the chosen item or final view through the final action and footer.

Adapt `chapter-template.html`, `scene-template.html` and `surface-template.html` where supplied. Link their CSS and JS. Replace the samples. Adapt `body.html` and `body.css` around them. Let light, a crop or texture cross a boundary. Skip repeated splits, stripes of color, empty slots and generic closing banners.

- **Products.** Try `aperture.mjs pack.jpg --mode studio --largest` on plain ground. Turn labels with `wrap.mjs`.
- **Software.** Show one outcome. Fit `--media ui --image screen.webp --embed`. For abstract art use `--light RRGGBB,RRGGBB` alone.
- **Portfolio.** Role, work, credits, contact. Change scale on project two. Try `gallery.mjs` for photos, `score.mjs clip.mp3 --title Name` for music.
- **Dashboard.** Start in the task. Pair answers with evidence, edits with effects. Group labels, values and units. Reconcile filtered totals. For shares see `rates.mjs`. No section quota.
- **Interaction.** Keep controls by results. Restore state, focus and position. Keep native scroll, keys and touch. Reduced motion shows the result.

## Finish

Link `font.css`. Keep `OFL.txt`. Fit words by width and breaks before tightening. Check accents and gaps. Menu near 16px at native spacing. For drawn names see `sign.mjs`.

Pair ink and background inside `body`. Check light and dark previews below the fold.

Skip decorative rules, invented marks, routine arrows, repeated giant names, accent italics, 01/02, eyebrows, uppercase mono labels, card trios, badges and glow. Serif for supplied identity or request only.

Use original or licensed assets. Sample material or light. Cream only for visible surfaces. Avoid preset purple and neon. Match photo lighting. Separate illustration. Label samples.

```sh
node "<skill>/scripts/look.mjs" index.html --kind <kind>
```

Trusted local HTML or loopback only. Add `--full` for sites. Hide the hero. Check middle and footer at 25% for shape, 100% for type and crops. Watch both scroll directions and switch mid-motion. Rebuild the weakest screen against a peer.

Test the main action, last choice, result and keyboard return. For trusted offline HTML use `--task steps.json --full`. Skip submissions, external links and downloads. Report gaps.
