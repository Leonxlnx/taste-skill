# The reference library

The skill carries its own analysis of 312 studied sites: company homes, product launches, shops, developer hubs, studios and editorial pieces, many of them award winners. Each was measured at 1440 x 900 and at 390 and described section by section in our own words. The library is there to learn from. Take its structures, numbers and timings; never copy a site's text, pictures, code or signature effect, and never name a site on the page you build.

Three files in `library/`:

- `sites.json`: one entry per site. Plain name, kind (software, gaming, tech, product, service, place, studio, editorial), what it sells, type classes and sizes, a palette summary, spacing, the hero and section patterns in page order, the motion moves, and two or three sentences on why it reads as professional. `own:<words>` marks a structure seen on that site that has no shared pattern yet.
- `patterns.json`: the shared vocabulary in seven families: 86 heroes, 484 sections, 313 motion moves, 79 navs, 64 footers, 187 cards and 77 type systems. Each pattern has what it is, a blueprint at 1440 (the text and its numbers) and at 390, its motion with durations and eases where they were measured, what it fits (kinds and the content it needs), how many sites use it and up to three of them. `leaveOut` names details the house rules drop (an eyebrow, hairlines, mono labels): build the pattern without them.
- `norms.json`: the measured norms by kind, below.

Three more, for an idea of your own (references/kit.md step 3, `idea-check.mjs`):

- `studied-moves.json`: moves read on studied professional sites, in our own words: the area (big motion, text animation, reveal, story, layout, card, picture, interaction ...), how bold it is, what it fits and needs, what a visitor sees, why it works, the mechanics measured (durations, eases, sizes) and how to rebuild the principle with this kit. Learn the craft from them; never rebuild a site's signature effect.
- `generic.json`: the forms that were ordinary on the studied sites (a footer of link columns, rows of news cards, a carousel with arrows, three cards in a row, a closing band), each with its share of the sites and the moves or kit sections to take instead.
- `blocks.json`: the kit's small building blocks, one line each: finished sections, recipes, scenes, moments, motion parts, the motion.js attributes, the worked own sections and the tools. `blocks-index.mjs` writes it from the files.

## Your idea, then the library

Write your idea first (`.taste-skill/idea.md`), then run `idea-check.mjs`. A row whose form matches a generic form gets its share of the sites and two to four alternatives that fit the page: take one, naming its id in the row, or keep the form with an `Unlike:` line. A row that matches none is your own: the check names the blocks that build it from the idea's craft words (pin, scrub, mask, letters, count, sideways, sticky, draw, parallax, map, timeline, compare, 3D) and the studied moves whose mechanics are closest. Build an own idea from those blocks and to the craft bar; read the moves for timings and proportions, not for a look to copy.

## How the plan uses it

`start.mjs plan` deals from the library on every page:

- Up to 6 section patterns, each on a row of your section plan whose form it fits. A row asks for forms from its family and its subject (a wide product view: product-view or product-tour; pricing: pricing; steps: steps). Photo forms come only with photographs, UI forms only with the product's UI. A row with no fitting form gets no pattern. The kit's finished sections (`assets/sections/manifest.json`) of the row's form come first; library patterns second.
- No hero: the plan prints one hero to build, the one `deal.mjs` dealt. A hero offered as an alternative was always swapped for the builder's favourite. A studied hero joins the deal once it is built as `assets/layout/hero-<id>.html` with its entry in `heroes.json` or a group file `heroes-<g>.json`; until then its blueprint is for search (`library.mjs search --family heroes`).

Only the curated patterns are dealt (`deal: true`, 131 sections; the 21 curated heroes are searchable): each is seen on two sites or more, one of them a company site, and is no loader, gate, never-scrolling or art piece; a WebGL one only on tech and gaming pages. Each carries a `form` and a `recipe`: its structure and proportions in the kit's tokens (headings two lines at most at kit sizes, the page palette and type, no labels above headings). The PLAN prints the recipe; `library.mjs show` keeps the raw blueprint.
- 3 to 4 motion moves: always a text split reveal for headings, and two or three scroll-driven moves offered for the dealt sections, optional beside the big moment (a pin for steps or a product tour, a pan for a gallery, a marquee for logos, a counter for figures). No WebGL or cursor move off tech and gaming pages.

Build each dealt section with `data-pattern="<id>"` on its `<section>`. When the content wants another pattern, swap it for another library id, or for a finished kit section (`assets/sections/manifest.json`) of a form its row takes (a pricing row another pricing section, a steps row a steps or product-tour section), and write one line in `.taste-skill/copy.md`:

```
Pattern: sec-dealt-id -> sec-other-id | the menu has 40 dishes, a list carries them better than a carousel
```

The gate's pattern check FAILs `pattern-missing` for a dealt pattern that is neither built nor swapped. When the PLAN names a kit file (`assets/sections/<id>.html`), start from it. Keep the marks a kit file carries: `data-figure="giant"` on a figure set nearly as wide as the page (that number is its section's picture) and `data-cards="goods"` on a shop's grid (tiles that each show their own photograph and price are no copies of one card). The gate reads them only in a `section[data-pattern]` and only within their limits.

## library.mjs

```
node <skill>/scripts/library.mjs search --family sections --kind place --needs pictures --q "timeline"
node <skill>/scripts/library.mjs show sec-sticky-half-screen-image-beside-text-steps
node <skill>/scripts/library.mjs site "Stripe"
node <skill>/scripts/library.mjs norms --kind software
```

- `search` prints matching ids, one line each: families heroes, sections, motion, nav, footers, cards, type; `--kind` any of the eight kinds; `--needs` pictures, ui, steps, list, figures or words (comma-separated); `--q` words to look for; `--limit` (default 20).
- `show <id>` prints the whole pattern: the blueprint at 1440 and 390, its numbers, motion, phone, fits and where it was seen.
- `site <name>` prints a site's analysis.
- `moves` lists the studied moves (`--area`, `--level` calm, bold or wild, `--kind`, `--q`); `moves <id>` prints one whole: what, why, mechanics and how to rebuild it.
- `blocks` lists the kit's blocks (`--type` section, recipe, scene, moment, part, attribute, own or tool, `--kind`, `--q`); `blocks <id>` prints one with its file or attribute.
- `norms --kind <kind>` prints the measured norms of a kind (`companies` and `all` too).

It reads only the three files: no network, no dependencies.

## The norms

Medians with p75 in brackets, px at 1440. Words are running words (headline, lead and paragraphs). Moves are motion moves per site, hover included.

| Kind | Sites | h1 | h2 | Hero words | Section words | Words per screen | Space between sections | Moves | Text split reveal | Pinned sequence |
|---|---|---|---|---|---|---|---|---|---|---|
| software | 54 | 64 (84) | 48 (60) | 28 (40) | 40 (83) | 68 | 138 (186) | 5 (7) | 37% | 20% |
| gaming | 6 | 74 (138) | 40 (49) | 16 (19) | 43 (73) | 52 | 68 (134) | 4 (4) | 17% | 17% |
| tech | 25 | 80 (114) | 48 (73) | 14 (22) | 30 (62) | 38 | 140 (231) | 7 (8) | 64% | 48% |
| product | 49 | 72 (120) | 54 (100) | 17 (32) | 27 (48) | 33 | 102 (180) | 6 (9) | 61% | 43% |
| service | 25 | 76 (139) | 64 (151) | 16 (41) | 40 (82) | 37 | 156 (236) | 8 (9) | 64% | 44% |
| place | 20 | 88 (130) | 71 (120) | 11 (25) | 26 (52) | 32 | 115 (180) | 6 (8) | 75% | 55% |
| studio | 108 | 94 (165) | 72 (122) | 16 (31) | 26 (60) | 29 | 171 (272) | 6 (8) | 67% | 38% |
| editorial | 25 | 108 (124) | 63 (110) | 12 (20) | 30 (85) | 24 | 131 (222) | 7 (9) | 60% | 52% |
| companies | 179 | 72 (114) | 50 (84) | 19 (34) | 32 (66) | 44 | 128 (192) | 6 (8) | 55% | 37% |

Gaming has six sites: read its row as a hint. `norms.json` also holds the headline line counts, section heights, density and the share of sites with each kind of move. Seven per cent of the gaps between sections and 29% of the motion moves were read from shots, code or frames rather than timed; `estimated` says so per kind.

## Ten things the studied sites do that generic pages don't

Counts are of the 179 company sites (software, gaming, tech, product, service and place); the studios and editorial pieces lean the same way.

1. **Headings split into lines.** 98 of 179 split some headings into lines that rise from a mask as they enter; line masks on every heading are rarer (14% of the studied sites, `motion.md`), and the plan deals the heading reveal. Measured reveals run 600ms at the median (1,000 at p75) with a stagger of about 60ms, mostly on an expo or quart ease-out.
2. **The scroll does something.** 133 of 179 have at least one scroll-driven move and 78 have two or more: pinned sequences on 67, marquees on 51, scrubbed scenes on 46, parallax on 38, media that scales on 25, a colour turn on 18, a horizontal pan on 17.
3. **Something stays while the page moves.** 89 of 179 pin a section: steps change beside a held picture, or cards pass over a held heading.
4. **The hero has the first screen to itself.** 144 of 179 show only the hero on the first screen at 1440.
5. **Short headlines.** 108 of the 145 measured company heroes set the headline in one or two lines; a hero carries 19 words at the median.
6. **Few words a screen.** 122 of 179 keep under 60 running words a screen; the median is 44.
7. **Wide space between sections.** The median gap is 128px (192 at p75), and 71 of 179 keep a median gap of 120px or more.
8. **One accent or none.** 115 of 179 use one accent colour or none, and 168 let the photographs, footage or product bring the colour.
9. **Pictures run to the edge.** 145 of 179 have at least one section whose picture or film fills the width.
10. **The frame reacts.** 93 of 179 have a navigation that changes on scroll (hides and returns, shrinks, turns solid or morphs), and 65 end on display-size type in the footer.

Their type steps far: the largest size is about five times the body (5.1 at the median), and 81 of 179 use a single family for everything.
