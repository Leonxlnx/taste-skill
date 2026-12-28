# Type elements: the drawn wordmark and a few treatments, used big

Studied pages that look made by a studio set their largest line at about 6vw, change scale hard between sections (a
full-bleed picture, a small text spread, then a page-wide word) and say less (about 290 words over 7.5 screens). Almost
every one owns one graphic thing no font gives; most often it is the name, drawn. Our test pages set every heading in
one face, one weight, one colour, at one scale. So: one drawn wordmark, at most one more show treatment, used big.

Kit: `assets/type/type.css` (one block per treatment between `@tt <id>` and `@tt-end`), `assets/type/type.js` (the
three that need script), `assets/type/index.json` (when each fits, how often, what it says, what it never does).
Tool: `scripts/type.mjs` (`wordmark`, `moves`, `features`, `treatments`, `make`, `list`, `check`; `--help`).
`node scripts/type.mjs check index.html` before the gate: treatments within the budget, h1 and h2 in two lines at
1440 and 390, no faked small caps, bold or italic, nothing wider than 320.

## The drawn wordmark (first)

`node scripts/type.mjs wordmark --name "<name>" --family "<display face>" --page-face --weight <w> --out assets/wordmark.svg`
reads the face as TrueType (Google Fonts or `--font file.ttf`) and writes the name as outlines: real kerning from the
face, then one move of your own. The SVG's viewBox is the ink, so at `width: 100%` the name meets both column edges
with no script; the paths are `currentColor`, a drawn form is `var(--wm-mark)` (the ink or the accent).

One move, and it must come from the client. `--move auto` (or `type.mjs moves`, which lists them ranked) chooses it
from the name, the face, the page kind and the brief:

| Move | Flag | Reads as |
|---|---|---|
| Tracking for the size | `--track -0.03`, `--pair "Ka:-0.02"` | always: a name set by hand; display sizes want -0.01 to -0.04 em |
| A drawn ligature | `--join "nd"` | two letters that touch; `moves` only offers a round side meeting a stem (two stems fuse into a blot) |
| A lockup | `--stack "Haus am|Deich"` | the key word across the width, the rest at 0.3 of its size above it; for three words or a joining word |
| The face's own alternate | `--alt "a=ss01"`, `--feat ss01` | `features` lists them; Google's served files often lack the stylistic sets, a foundry `.ttf` has them |
| A dip | `--dip 0.34` | the letters below the line in the second ink: a glaze over raw clay, a water line; nothing is removed |
| A letter replaced by a form | `--mark "o=stamp"` (disc, ring, stamp, half, drop, leaf, wave) | the form fills the letter's own box and keeps its stroke weight, so the spacing holds |
| The dot of an i or j | `--dot "i=disc"` (disc, ring, half, drop, leaf, square) | the lamp of an osteria; the commonest wordmark cliche, so see below |
| A cut | `--cut "all@auto"`, `--cut "l@0.5"` | a band masked out; refused where it would make a letter hard to read |

How `moves` spreads them: a serious client (law, tax, clinic, software, data; pages of kind software or tech) gets a
quiet move only (tracking, a join, a lockup, an alternate, a cut). A drawn form or a dip needs a word of the brief or the
name (post, glaze, lamp). The dot of an i goes to about one name in four (a fixed draw from the name) or to a name that
says the form itself (Lume: a lamp); otherwise another move wins. A cut is tested letter by letter: within 0.6 stem of
the band no bowl may close and no arch leave its stem, within 0.35 stem no stroke may end, and the band may cross no
bar; a cut of the whole name stays inside the x-height. Bold faces and names with e, s or a rarely pass: take a dip.
The name is drawn in the page's own face (`--page-face`: the plan's wordmark line passes it), the pairing's display
face, so the mark and the page are one voice (r24 Tracewell: a software page's name drawn in Newsreader, Nordlicht's in
Libre Caslon Display, both serif marks on sans pages). A serif only where the pairing's display face is one and the
brief names a serif, or the trade takes one (a press, a writer, a type foundry, a law firm, a winery, a bookshop); a
serif display face anywhere else draws the name in its sans sibling, the pairing's text face. On a calm page the move is
a quiet one (`--quiet`: tracking, a join, a lockup, an alternate, a cut). Without `--page-face`, the faces our pages
overuse (`assets/type/index.json` `overused`) are refused unless the brief names the face.

Place it once at most: the hero's name at full column width where the hero is the name (its h1 or the picture idea),
or a page-wide word at the close after a small text spread (the scale change is the point). In a hero with a headline
the name never stands larger than the headline: the headline is the hero (the gate's `hero-match`). Markup: `<h1 class="tt-wordmark"><svg role="img" aria-label="Name">...</svg></h1>`.
Never two moves on one name, a form that says nothing about the client, or the name as plain default text at 400.
Where the name must stay selectable text, `.tt-fit` (type.js) fits live text to the width instead.

## The other treatments (at most one more a page)

`node scripts/type.mjs treatments --page <kind> --brief "<words>"` picks; `make <id>` prints the block.
Show treatments (count toward the budget of two, the wordmark included): accent-word (a serif italic word in a grotesk
headline), two-tone, inline-picture (one object on a plain ground, cropped tight), inline-mark (its stroke as heavy as
the stems), figure-unit, pull-quote, index-list, line-mask (below the fold, never the hero on load), draw-mark (a
strike with the new way after it), statement-text, edge-word. Craft (free, wherever they fit): side-notes, drop-cap,
magazine-caption, tabular-figures, hanging-punctuation, optical-display.
Cut (index.json `cut` says why): a word that swaps, a marquee of words, an outlined word, a counting figure; after
rendering every block in two faces at 1440 and 390: a photograph inside letters (reads as a texture), a highlighter
band (reads as a text selection), small caps (Google's served faces carry no `smcp`).

For a performance or editorial turn, put `.tt-lines` on one short heading below the fold. Use
`node scripts/type.mjs make line-mask` for the CSS and defer `assets/type/type.js`. Let the browser wrap the
title. A slightly sloped edge follows the reading direction across each line. Keep links, prices and instructions
still. Test a narrow window before scrolling, then change the copy while the title appears. It must remain
readable with the original spacing and emphasis. Follow a link to the section as well. A direct jump or reduced
motion should leave the title visible.

For a project index, keep the name and picture in the same link. Repeat this row for each project.
Omit the last span if the extra detail does not help someone choose.

```html
<ul class="tt-index" data-follow>
  <li><a href="library.html">
    <span>Town library</span>
    <img class="tt-index__pic" src="reading-room.jpg" width="1600" height="1200" alt="">
    <span class="tt-index__meta">Vienna</span>
  </a></li>
</ul>
```

Use the `index-list` block in `assets/type/type.css`. Set `--tt-index-ratio: 4 / 3` on the list for
landscape pictures. A wide list reserves space beside the names. The current picture stays in its link
and the keyboard selection takes priority. Narrow or touch layouts show each picture in its own row.
For a little vertical movement add `data-follow` and defer `assets/type/type.js`. Check the first and
last names with a pointer and a keyboard. Leave the picture still when it already sits at the right height.

## Craft a type designer checks

- No small caps from Google Fonts: the served files carry no `smcp`, and synthesis shrinks capitals (a fault a type
  designer sees at once). Figures: `tabular-nums lining-nums` in every column of prices or times; tables without
  zebra fills.
- No faked bold or italic: load the weight and the italic the CSS asks for (`font-synthesis: none` on headings).
- Optical size: a face with an `opsz` axis at its display size (Bricolage 96, Newsreader 72, Literata 72).
- Tracking per size: 0 for text, -0.01 to -0.02 em at 32 to 64px, -0.02 to -0.04 em above.
- A measure set in `ch` belongs on the element that carries the size (a 24ch quote box in the 17px text face broke a
  52px quote word by word).
- Two-line headlines break on sense, never a lone word on the second line (`text-wrap: balance`).
