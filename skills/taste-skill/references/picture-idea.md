# The picture idea, the word budget, the scale change, the wordmark

`start.mjs plan` prints four lines after the architecture: `picture`, `words`, `scale`, `wordmark`. They come from
`scripts/picture-idea.mjs` (run it alone with `deal --page <kind> --brief "<words>"`). The gate holds the page to them
with four WARNs. This file says why, and how to build them.

## What the studied pages do

Measured with one crawler on the strongest studied pages and on our own test pages:

- A picture, scene or canvas covers a median 81% of the screen over the whole page and 100% at the fold. Our pages:
  24%, with most screens on a light ground and photographs in boxes.
- About 290 words over 7.5 screens. Ours: 447 over 9.4, built from one module at one scale.
- A section runs 0.85 to 1.4 screens (the calm sites of 10 Dec: Snøhetta 0.85, Cursor 1.0, Linear, Whitney and Koto
  1.1, Resend 1.25, Mugaritz 1.3); only the page's one held stage runs longer, 2 to 4 screens. The plan's kind and
  words lines count the page's screens so: about 1.1 a section, about 3 for the held stage, about 40 words a section.
- The scale changes hard between sections: a full-bleed picture, then a small text spread, then a page-wide word.
- Almost every page owns one graphic thing no font gives: a drawn wordmark, lettering, an illustration hand, a pattern.

## The picture idea

One idea a page. It fills the hero; at most one more section shows a picture edge to edge (`data-bleed`, on the
section the plan's scenes line names). Every other picture sits in the grid at a steady ratio (4:5, 3:2 or 16:9). The idea is dealt among the ones that fit, by kind,
brief and what is in hand, and seeded: two similar briefs can get different ideas.

| Family | What it is | Dealt when | Made with |
|---|---|---|---|
| photo | the client's photograph full bleed, plain or treated (halftone, dither; duotone only when the brief asks for it by name), or beside a felt surface (paper, limewash) | photographs are in hand, or the page carries stand-ins anyway; a treatment or surface only when the brief names its words (grounds index); photographs keep their own colour, the brand colour goes to type, buttons and one ground (r23 Feld: a cobalt duotone turned timber and brick into blueprints) | the photograph; `scripts/ground.mjs make <treatment> --src` |
| ground | a ground of role picture: window, leaves, sky, topo, mark, terrazzo, metal; flow, bars, dots on tech pages | the brief names its material (the shaders too: bars for speed, launches or deploys, flow for data or sound that moves, dots for counting or monitoring); never a surface alone, never a cut ground | `scripts/ground.mjs make <id>` (references/grounds.md) |
| three | a Three.js piece: product-turn, terrain-flyover, exploded-assembly | a physical product or device without photographs of the client's own: always, first (the object modelled in code is hero and spine; library photographs then show use and setting only, never the same kind of goods, which would be a second, different product). Otherwise only the subjects its index names; one a page; never beside photographs of the same subject | `assets/three/kit.js`, `scripts/three-poster.mjs` (references/three.md) |
| drawn | a drawn valley scene or a map (town, district); shore and street are not dealt as a hero (at full size they still read as stock) | the brief names the place; never on a page with photographs or supplied art | `tools/draw.mjs make scene|map` (references/drawing.md) |
| type | the drawn wordmark at page width, or one page-wide word | software, tech, a game, or a pure type brand (a type foundry, a lettering studio, a writer, a press): the name or the word is what they sell. Never on a place, product, service or portfolio page: its first screen shows the subject (the client's photographs, stand-ins, a made ground, the 3D piece or a drawing), and the wordmark sits over or beside that picture | `scripts/type.mjs wordmark`, `type.mjs make edge-word` (references/type-elements.md) |
| screen | the product's own screen at full bleed (the grounds kit's `screen`) | always, before any other idea, for software and tech (not a device) with the product UI in hand (`--has ui`, a software page's default) or a hero row that shows a product view; another idea only when the brief says no screenshots, or with `--picture` | `scripts/ground.mjs make screen` (references/grounds.md) |

## One hero, one story

The picture idea decides the hero, and the plan prints one hero block (hero, size, alignment, picture, wordmark) whose
lines agree:

- The idea is dealt first; the hero template is dealt only from those that carry it large (`scripts/lib/hero-carry.mjs`:
  the picture over about 40% of the 1440x900 first screen or more, or the type over a made ground):

  | Idea | Templates |
  |---|---|
  | photo, plain or treated | the full-bleed and large-photo heroes (photo, the place hero but its split form, the bleed heroes, film, diptych, split-halves, slider-stage, side-spine, masthead and others) |
  | photo beside paper or limewash | split-halves, cell-grid (the photograph about half the width, to the edges) |
  | ground, drawn scene | type over the ground: statement, word, giant-left-type, number-led (a drawn map also map-ground) |
  | three product-turn, exploded-assembly | the product stage: object-stage, object-flank, giant-word-behind |
  | three terrain-flyover | type over it, or a bleed hero |
  | type wordmark | wordmark-poster, title-page |
  | type page-word | word, giant-left-type, statement, centred-statement |
  | screen | the window heroes: centred, collage, split, live-demo, short-rise, triptych |

  A template whose picture is a small box (a row of doors, a stepped headline over a short slot) carries no idea and is
  built only when the brief names it (`--hero`). An idea no template carries with the material in hand is dealt again
  without it (a physical product's hero shows the product, so its idea is a photograph or the 3D piece). A hero whose h1
  is the client's name is dealt only when the name fits its character limit.
- A hero that shows the product's own window (the UI in hand) takes the screen idea; any other idea takes no window,
  no peek and no product-window pair. A section plan whose hero row shows a product view (a window, a screen, a view,
  the dashboard, the transcript, the trace) on a software or tech page gets the screen and a window hero. The hero's pair follows the idea: none for a ground, a 3D piece or a scene.
- A gradient, moving field or effect dealt for the hero gives way to the picture idea (the plan says so). A gradient
  dealt for the close stays, and the idea comes back in the middle instead.
- The name is large once: on the hero when the hero template or the picture idea is the name, in the footer when the
  footer's large wordmark was dealt, on the close when a page-wide word holds the hero. A type wordmark idea comes back
  as one word of the offer, never the name a second time.
- A scene is never dealt as the hero (the idea carries it); a plan kept from before with a scene hero keeps it as the
  hero's picture.
- An effect the brief or `--effect` asked for, once dealt, is the hero's picture.
- An architecture that holds the screen (all but classic-stack, index-first and long-read) is the page's one big moment:
  no scene or pinned kit section is dealt beside it, and the signature is that experience or stays small. Zoom-through
  is dealt only with a photograph idea and the client's own wide photograph or film (never stand-ins).

Rules that hold for every idea:

- The words sit where the picture is quiet (the sky, the shade, the plain side), never over its subject.
- A picture used as a ground is never repeated as a boxed picture on the same screen.
- One picture language: a drawing never beside photographs; one drawing hand a page; one live 3D piece a page.
- The mark is made once: `draw.mjs make mark --preset crop` makes the shape, the grounds kit places it. The repeated
  initials pattern is never a hero ground.
- The deal keeps the machine's last one or two ideas behind the others (recent deals), and no idea takes more than
  about a third of the weight when three or more fit.

`--picture <id or family>` takes another one (the rest of a kept plan stays as dealt); say why on plan line 3.

## The word budget

About 40 words a screen in the page outside the nav, the footer and the site header. The plan aims at one screen a
section (4 to 8; a held stage adds scroll, not words): seven sections, about 280 words (260 to 340). Cut sentences
before sections; a picture says what a paragraph would. Lists, menus, prices and tables are words too: keep them
short.

## The scale change

One place where the page jumps: the one picture to the edge (`data-bleed`) or one statement at the statement size (type kit
`statement-text`, 48px at 1440), always straight after a small text spread. No word or figure is set at page width (the
type scale line: no display moments); the type kit's `edge-word` and `figure-unit` stand only where a brief asks for them
by name. Everywhere else the headings keep one size. The element that carries the jump takes `data-scale-jump`
(and the type kit's class, `tt-statement`): it is the one size jump the plan deals, so the
gate's heading-scale leaves that one element alone.

## The big piece and the scenes

After `wordmark` the plan prints `big` and `scenes` (`scripts/scene-deal.mjs`; `plan.json` keeps `big: { id, row, how }`
and `scenes: [{ id, role, heading }]`).

- **One big piece a page, by brief.** Software: `screen` (the app's own view edge to edge, stepping through its
  states). A product or a device: `product-turn` (the object modelled in code with the three kit; `exploded-assembly`
  when the brief names its parts) as the hero's picture idea, held again by `pinned-chapter` or `snap-chapters` while
  its qualities pass; `photo-bleed` when the brief names the client's own photographs of the goods, and for handmade
  or organic goods with photographs on the page (ceramics, food, textiles, leather, plants: they read as CG in 3D). A place,
  a service, a portfolio with photographs: `photo-bleed`. No photographs and no software: `scene-map` (a drawn map or
  scene, never beside photographs); a pure type brand: `wordmark`. It stands in the hero when the hero's picture idea
  is the same thing, otherwise pinned on the turn's row, inside the architecture's `data-ar-track` when that holds the
  row. Mark it `data-big="<id>"`: it covers at least half of the first 1440x900 screen of its row.
- **Every section is a scene with a role** (`data-scene`): `bleed`, `display`, `object`, `screen`, `split`, `quiet`,
  `practical`. The deal holds: three scenes or more after the hero are bleed, object or screen (the big piece counts),
  two practical scenes at most (forms, prices, FAQ, hours: the only place for boxed panels), no two neighbours with
  the same role.
- **Headings have roles too:** the hero headline up to 7vw, display (5 to 7vw, one line, the line is the visual),
  statement (3.5 to 5vw, two lines at most), quiet (2 to 3vw). Two display or statement headings or more after the hero.

## The one more picture to the edge

The idea does not come back full bleed: besides the hero, at most one section carries `data-bleed` (the plan's scenes
line names it). Build that one as one of these, which the gate reads as a picture at the edge:

- a section whose direct child is the picture (`img`, `picture`, `video` or `canvas`) with class `layer`, absolute and
  edge to edge (`comp-bleed` in sections-library.md), `data-scene="bleed"` on the section;
- the photo band: a section with class `photo-band` (the kit's `sec-photo-band`), one photograph across the full width
  with at most one short line over its quiet part;
- `.edge-split > .edge-photo` or `.colour-half > .edge-photo`: the picture to the screen edge, words on the other half
  (`data-scene="split"`).

Each carries its own line (clean-8b; r24 Kalkhof f9: a grey stub and a hill, no words): a statement or a caption at
16px or more that is on the screen with the picture, never a photograph alone for a screen; the gate's
`wordless-screen` FAILs two half-screen steps in a row with no line of 16px or more (references/motion.md).

## The wordmark

The client's name drawn with `type.mjs wordmark --move auto`, in the header at nav size and once large on the hero, the
close or the footer: never two of them. A hero whose h1 is the name takes the name large there, and its header carries
the mark, links and action without the name (never a nav part that is the name itself: the corner name, the corner
stack); a footer part that draws the name large is the large one, and close-word then leaves out its name line. The
command asks only for a weight the face has (library/type.json; a one-weight face such as Instrument Serif: 400). Software, tech and serious clients take a quiet move (tracking, a pair, a join, a stack). A display face on
the type kit's overused list is replaced for the wordmark by one of its listed alternatives.

## What the gate tells

| Check | When | Where |
|---|---|---|
| picture-cover | FAIL: a place, product, service or portfolio page under a picture for less than 45% of the first screen at 1440 (a dealt type idea's drawn word, the wordmark or the page-wide word, counts as picture). WARN: the share over all screens under 35%. Utility and docs pages are not read | `scripts/study-checks.mjs` |
| word-budget | the words over the plan's budget by more than 25% (plan.json `words`; without a plan, the page's sections) | `scripts/study-checks.mjs` |
| scale-flat | the largest text of every section after the hero within 1.5x of the others, and no full-bleed picture among them | `scripts/study-checks.mjs` |
| scroll-many | an architecture that holds the screen or a pinned 3D track beside another held stage (on one section they are one experience: a held stage with its pinned piece counts once) | `scripts/lib/study-measure.mjs` |

A picture is an img, picture, video, canvas, iframe, an svg of 200 x 200 or more, anything with a background image,
a grounds-kit ground of role picture that paints across its box, a 3D host and a product window. Text boxes, cards,
flat colour and surfaces (paper, limewash, any repeating texture tile) are not: a photograph beside a paper ground counts
its own box only.
Each WARN asks for the reason in the report when the page keeps it. A first screen that stays type-led without a dealt type
idea waives the picture-cover FAIL in `.taste-skill/waivers.json` with its reason.
