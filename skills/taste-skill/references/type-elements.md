# Type elements: the drawn wordmark and a few treatments, used big

Studied pages that look made by a studio set their largest line at about 6vw, change scale hard between sections (a
full-bleed picture, a small text spread, then a page-wide word) and say less (about 290 words over 7.5 screens). Almost
every one owns one graphic thing no font gives; most often it is the name, drawn. Our test pages set every heading in
one face, one weight, one colour, at one scale. So: one drawn wordmark, at most one more show treatment, used big.

Kit: `assets/type/type.css` (one block per treatment between `@tt <id>` and `@tt-end`), `assets/type/type.js` (the
three that need script), `assets/type/index.json` (when each fits, how often, what it says, what it never does).
Tool: `scripts/type.mjs` (`wordmark`, `features`, `treatments`, `make`, `list`; `--help`).

## The drawn wordmark (first)

`node scripts/type.mjs wordmark --name "<name>" --family "<display face>" --weight <w> --out assets/wordmark.svg`
reads the face as TrueType (Google Fonts or `--font file.ttf`) and writes the name as outlines: real kerning from the
face, then one move of your own. The SVG's viewBox is the ink, so at `width: 100%` the name meets both column edges
with no script; the paths are `currentColor`, a drawn form is `var(--wm-mark)` (the ink or the accent).

One move, and it must come from the client:

| Move | Flag | Reads as |
|---|---|---|
| Tracking for the size | `--track -0.03`, `--pair "Ka:-0.02"` | a name set by hand; display sizes want -0.01 to -0.04 em |
| A drawn ligature | `--join "nd"` | two letters that touch; a round letter meeting a stem joins well, two stems fuse into a blot |
| The face's own alternate | `--alt "a=ss01"`, `--feat ss01` | `features` lists them; Google's served files often lack the stylistic sets, a foundry `.ttf` has them |
| A letter replaced by a form | `--mark "o=ring"` (disc, ring, half, drop, leaf, wave) | the postmark of a post office, the plate of a kitchen |
| The dot of an i or j | `--dot "i=disc"` (disc, ring, half, drop, leaf, square) | the lamp of an osteria, the sun over a dyke, the leaf of a field |
| A cut | `--cut "all@0.34" --cut-w 0.03` | the line where a pot was dipped in glaze, a horizon, a fold |

Place it once: the hero's name at full column width, or a page-wide word at the close after a small text spread
(the scale change is the point). Markup: `<h1 class="tt-wordmark"><svg role="img" aria-label="Name">...</svg></h1>`.
Never two moves on one name, a form that says nothing about the client, or the name as plain default text at 400.
Where the name must stay selectable text, `.tt-fit` (type.js) fits live text to the width instead.

## The other treatments (at most one more a page)

`node scripts/type.mjs treatments --page <kind> --brief "<words>"` picks; `make <id>` prints the block.
Show treatments (count toward the budget of two, the wordmark included): accent-word (a serif italic word in a grotesk
headline), two-tone, inline-picture, inline-mark, picture-in-letters, figure-unit, pull-quote, index-list, line-mask
(below the fold, never the hero on load), draw-mark, statement-text, edge-word. Craft (free, wherever they fit):
side-notes, drop-cap, magazine-caption, small-caps, tabular-figures, hanging-punctuation, optical-display.
Cut as gimmicks (index.json `cut`): a word that swaps, a marquee of words, an outlined word, a counting figure.

## Craft a type designer checks

- Small caps from the face only (`font-variant-caps: all-small-caps` with synthesis off); a face without `smcp` shows
  lowercase, never shrunken capitals. Figures: `tabular-nums lining-nums` in every column of prices or times.
- No faked bold or italic: load the weight and the italic the CSS asks for (`font-synthesis: none` on headings).
- Optical size: a face with an `opsz` axis at its display size (Fraunces 144, Bricolage 96, Newsreader 72).
- Tracking per size: 0 for text, -0.01 to -0.02 em at 32 to 64px, -0.02 to -0.04 em above; small caps +0.04 em.
- Two-line headlines break on sense, never a lone word on the second line (`text-wrap: balance`).
