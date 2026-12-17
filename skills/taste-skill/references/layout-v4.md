# Layout: the first screen, sections and their air, equal edges, heroes, type

The layout spec for every page (house rules 3, 4 and 6). `system.css` implements the tokens, the
section box, the grid and the hero frame; `assets/layout/` holds the heroes (`layout.css`,
`layout.js`, `heroes.json` and the group files `heroes-<g>.json`, `.css`, `.js`, `hero-<id>.html`), the hero dealer (`deal.mjs`) and the check
(`layout-check.js`, `check.mjs`). Link `layout.css` after `system.css`, `ui/cards.css`,
`motion/motion.css` and (tech) `backgrounds/backgrounds.css`; load `layout.js` after `system.js`
(`starter.html` does both). Tokens, buttons and the nav: `system.md`.

An optional `.section--pause` doubles the same-ground gap before the turn or close, once per page.

## 1. Air follows the ground

Use the PLAN's ground on each section. Page inherits `--bg`. Tint, inverse and brand use `.ground-surface`, `.ground-inverse` and `.ground-brand`. Adjacent sections may share a ground. The hero stays on its page ground except on tech. The quiet ground deal is in `sections.md`.

The kit sets three distances. These are CSS pixels at regular density.

| Boundary | Desktop | Tablet | Phone |
|---|---:|---:|---:|
| Section padding, any ground, after the hero too | 144 each side | 112 each side | 88 each side |
| Between content on the same ground | 288 total (never shortened) | 224 total | 176 total |
| Thin section padding | 72 each side | 56 each side | 48 each side |

`--padt` and `--padb` use `--air-side`. Sections on the same ground keep their full padding. `.section--thin` uses `--air-thin` on both sides. Set the dealt `data-density` on `html`. At 1440, open sets the section padding to 173, regular to 144 and compact to 130 (system.md, Rhythm tokens). Leave the arithmetic to the kit.

## 2. Sections as tall as their content

A content-led hero may end before the fold. The rest of the page grows to fit the whole menu, all rooms or every question. The shell is `header.nav`, `main`, `footer.footer` and the phone's `nav.actionbar`. Keep popups and floating controls out of it.

```html
<section class="section" id="features"><div class="wrap"> the h2 first, then the content </div></section>
```

On a place page, or a product or service page with four or more photographs, put a photograph against a screen edge after the hero with full bleed, edge-split, colour-half or near. Break up three consecutive sections whose photographs all sit inside the wrap.

- Use one in-flow `.wrap` per section. The h2 comes first, with 20 to 24px to its lead. Heading block to content is `--head-gap`, 56px at 1440 and 40px on a phone. Grid and card gaps are 24px at least, 16px on a phone.
- On desktop a kit split fills the taller column up to a 2:3 portrait crop. Keep the focal point visible when it crops. Tiles keep `--tile-ratio`, panels `--p-h`. At phone width the stacked picture takes its own ratio.
- Merge short quotes, logo rows and a few words of statement with their subject. For the page's one main claim that can stand alone, use `.section--thin`.
- Follow the dealt ground map. A new question can start on the same ground. Use `.section--compact` for a short continuation (112px desktop and 80px phone). Separate ordinary list rows with space. A tinted box behind the heading cannot replace the section ground.
- Put the closing action and its ground in the last section of main. Follow it with the name, links and legal line in the footer.
- A section may pin as one of the page's scroll-driven moments (house rule 5): a pin with steps, a sticky stack, a horizontal pan or a scrubbed picture, at most one screen of held scroll per step, normal scrolling around it, everything in place under reduced motion and without script. The text stays in flow and phones pair each step with its picture. A one-sentence scene gets at most one screen in total (`moments.md`, `scenes.md`).

## 3. The hero

- **The first screen.** Content-led heroes occupy 72–100svh. Large pictures and product windows fill the available screen. Keep the next heading or action whole if it appears at load.
- **Content.** The h1, lead and at most two buttons (one main action on a place). Use the client's subject for the picture. For a place taking dated reservations for stays, tables or classes, the plan deals where the `.hero-book` bar stands: on the hero's foot (`foot`), in its words column (`words`), in a short band after the hero (`section`), in a panel the nav's main button opens (`nav`), or on a compact bar that rides under the nav (`ride`). `hero-place.html` shows each in a comment, and the gate's `book-match` holds the page to the dealt one. Include dates or day, guests, room or time, the “from” price and the main button. Carry the choices to the full closing form.
- **Heading and terms.** Stack the headline, lead, action and one supplied offer line. Check the heading at 390. A still, dismissible `.service-notice` may sit above the nav links for one service fact, change or deadline from the brief. Use the starter’s optional notice with its source. Leave it out for marketing copy.
- **Product window.** Under a centred headline the complete product window always uses `.hero--peek`. On a split dealt with `.hero--peek` (software, gaming or tech), the hero's own window may continue below the fold. The window fills at least 44% of the first screen's height, never under 300px (396px at 1440×900, 338px at 1024×768; 300px on a phone), or all of a shorter window, and its full height is at most 760px. On a short laptop the kit gives the centred hero less air above the headline so a two-line headline fits. Keep the next section below it. For an ordinary hero keep the picture whole or use the deliberate bleed below.
- In a work-led software hero the actual window fills 85–100% of the wrap, with at most 40px of stage on either side. Aim for its top at y350–480 at 1440×900 when the copy allows. Use data-work-window on a split or collage to put the view under its heading.
- A shop selling several kinds can put up to three linked picks under its buttons. Each .hero-picks link carries a small picture, name and price and lands on the item’s section. The hero may extend past the fold by the height of that row.
- **Standard heroes at 768 and 820.** The split stacks: the words, then the picture in what is
  left. Its bottom edge ends on a whole element or clearly bleeds a large picture on purpose:
  - whole: the picture (a fragment, a phone, a render) ends 24px or more above the hero's foot;
  - a bleed: a photograph or ground filling its frame (`.frame--photo`, `object-fit: cover`), or a
    fragment in `.frame > .stage` cut by the frame's bottom through 96px or more of its rows under
    `.stage--fade-b`, the point (the comment, the button, the row worked on) above the fade.
  Avoid accidental cuts through a card or control. A dealt peek keeps the window inside the hero as it extends below the fold. Below 1024 `.at-over` pieces hide; give the main piece a `.fit` width
  (it narrows), never a fixed one. Shoot 820x1180 and 768x1024 and read the first screen's foot.
- **Offer terms.** Put price, delivery, limits or eligibility in a 16px `.terms` line touching its action group. Inspect the first 390×844 crop for the specific part, room, plate or working record sold. Only independent supplied proof or dated inventory merits a separate row. A phone booking action links to the full form.
- **Phone:** the text first; a photograph above it only when the whole hero ends by H - 24 - bar.
  Hero buttons stack at one width, unless both fit on one line.
- **Allowed types:** a full-bleed still photograph, a product whole on a stage, an inset frame, a
  statement followed by the work. Tech only: a film in a frame or behind the text (muted, inline,
  poster first, a pause button: the page's effect or loop) or a 3D hero (poster first, the canvas
  swapped in when ready). On other a film is a still that plays on a click. Never a slider or
  crossfade between screens or products, an entry gate, a loader or an entrance that holds back individual words.
- **Pictures in the hero are the work:** the client's product, place or work, never a colour field
  or a mood.

### The heroes

The plan deals the hero; build the one it deals. `heroes.json` holds the eleven kit heroes below;
`heroes-a.json` to `heroes-d.json` hold about forty more templates in four groups (full-bleed and
framed pictures; split, centred and object; type-led; index and special: a priced board, a list, a
map, a wall of pictures, a document). The plan deals among all of them:

```bash
node <skill>/assets/layout/deal.mjs --type software|product|place|service [--kind gaming|tech] --has photo,ui,film,object,setting --carry list,figures --history .taste-skill/layout-history.json
```

Use the page type from the PLAN. Gaming uses software with `--kind gaming`, hardware uses product with `--kind tech`. Pass assets the client actually supplied. The deal is even: every hero the page type takes and the material meets is dealt at one weight, away from the last six deals, because a choice left to the builder comes out as its favourite every time. The four openings that turned up on nearly every page (a small left headline beside a boxed picture, a headline above a full-width window or picture, a full-bleed photograph with the words on a card, a booking bar under the hero) are dealt at a fifth of a share: the entries marked `often` (split, centred, product, short-rise, photo), the place hero's bleed form and the foot and section bar places. Once one of them is among the recent deals the others sit out with it while anything else fits. The booking bar's place sits out the last page's, and once a folder's last eight pages held two places a third that fits is dealt (beside any hero but the place hero only the band, the nav's panel and the ride fit, so the nav and the ride took turns). A brief that truly asks for one names it (`--hero`). A hero's `needs` are material (`--has`; `form` on an enquiry page), its `avoid` what it never stands with, and its `carry` what the copy notes must hold (`--carry`: a priced list, true figures, a few exact words, several photographs, real steps). A film hero needs a film. Without game art, fill the dealt hero with the built world. A place takes the place hero, in the dealt form below, as one of every template that takes a place.

A group template brings its own stylesheet and script (`heroes-<g>.css`, `heroes-<g>.js`): the palette command links the stylesheet after `layout.css`, and the PLAN's hero line names the script to load after `layout.js`. Its numbers, grid and phone form are in its entry, printed by the deal. An entry marked `held` (with its reason) stays out of the deal until the template passes the gate on a page; `start.mjs plan --hero <id>` still plans it when the brief prescribes it.

It prints the hero (its demo, numbers, and the moment, ground and effect ids that fit the kind; on
other only the hero itself counts). Copy only its `<section class="hero …">` from
`assets/layout/hero-<id>.html`: each file is a whole demo page, and its nav, other sections, footer
and credit line (which names photographers, against `copy.md` Credits) never come with it;
`hero-place.html`'s latte close-up is a demo, never the place hero. `word` and `statement` are
dealt only without a strong photograph.

On a quiet or lively page the hero names the client horizontally, in the page's face, and no
offer sits in a card on the photograph (clean-11a item 1; r27 Kalkhof's `side-spine`, the name
turned a quarter on an accent band beside the photograph and a dark offer card floating on it,
"gimmicky" to both critics). The heroes marked `loud` in their entry are dealt on a loud page
only: `side-spine` (the name turned on a band, the offer box), `badge-on-field` (the name on a
drawn ribbon), `marquee-name` (the name as a rolling band; held besides) and `photo` (its words in
a solid box on the photograph; a game's world variant keeps it). `--hero` still prints any of
them, and the gate's `tilt` FAILs a name set vertically (`writing-mode`) on a quiet page.

| id | composition at 1440 | at 390 | its motion |
|---|---|---|---|
| `split` | text span-7; the picture span-5 start-8, top-aligned with the h1, ending on the right line; one opaque float card on its lower left | text, then the picture (at least 240 tall) | the status dot stays still |
| `photo` | One full-screen image with the copy grouped on its calm side | Picture above the group | none |
| `product` | One copy stack, then the whole object or product window | Keep the bought part visible at 390 | none |
| `editorial` | the headline is the picture: 64px across the wrap, one or two photographs set in the line as pills | 36px | the pictures sit at their final width |
| `collage` | work-led copy above a wrap-wide stock window, with a compact order result alongside its rows | the window alone, inside its frame at the sides; the frame runs to the fold, so the fold crops a tall window or phone | one card loop (tech) |
| `word` | One stable display heading, its lead and action | Keep the heading readable | none |
| `film` | a cinema frame on the lines holding the poster, h1 white on a calm part, the play disc at its foot | the frame, then the words | plays on a click |
| `statement` | A brief statement with its lead and action | One reading group | none |
| `triptych` | Three separate subjects in the exhibit, one action beneath the lead | Copy and button before the exhibit | Pause inside moving media |
| `centred` | centred 84px h1, lead and main action above one complete product window on a wrap-wide matte | the window less its list column | the window's story (tech) |

Keep one h1 within the hero's `maxChars` (its entry). A template whose size is its layout (fitted giant type, a list or a document under its line) keeps its own size and lists only the scale that size falls in, and at the quiet scale that size is 40 to 64px at 1440 like every other (index-first, list-hero, badge-on-field and plain-document 40: clean-8a item 4, r24 Tracewell's note at 26px). A software hero that sets the product window beside the words (`live-demo`, `collage`, `split`, `triptych`) sets its headline at 56 to 64px at 1440 and keeps the window to about 60% of the width (clean-11a item 4; r27 Tracewell's live-demo note at 44px beside a window over half the screen, "h3 scale", "double the headline sizes": the note is 640px wide now, its headline 64px); `hero-match` FAILs a smaller headline or a wider window; fitted type measures its own lines (`heroes-c.js`). The plan deals the headline scale, and the alignment where the template takes two (`heroes.json` scales and aligns): set `data-hero-scale` (quiet 64px, large 84px, display 100px at 1440) and `data-hero-align` on the hero as the PLAN's hero size and hero align lines print, and keep the h1 within the characters that scale allows, so it stays on two lines. The hero rule: a display size (80px and up) is for the client's name or a headline of four words or fewer, alone in the hero (no second headline beside it, the lead at the lead size); a headline of five words or more sits at 40 to 64px (`data-hero-scale="quiet"`), whatever scale was dealt; a headline under 36px at 1440 is no hero, and a drawn name beside the headline stands smaller than it (the headline is the hero). The gate's `hero-match` holds them all. The name stays readable: an object in front of the headline (`giant-word-behind`'s product, a cut-out over a name) may cross a letter's edge, never more than a third of any letter, at 1440 and at 390; `giant-word-behind` places its object itself (`heroes-b.js` moves it to a gap between letters or the word's end and scales it down from its foot where no gap is wide enough, measured on the drawing's own pixels, a live 3D piece's own canvas, and on each letter's own ink, keeping every letter at three quarters or more), and the gate's `hero-letter` FAILs a letter more than a third hidden at either width (r26 Nordlicht: the post over the N at 390, 46% of its ink; placed by the kit, 4% of the o at 1440 and 21% of the N at 390). Protect the action and the subject at the phone crop. Follow `photos.md` for type over pictures and `copy.md` for fact lines.

### The place hero

On a photo-led place page the picture leads the first screen, in the form `deal.mjs
--type place` deals (`data-form` on `<section class="hero hero--place">`, layout.css 0b; the
markup is the same for all five, so only the attribute changes). In testing every place had the
same band hero with 120 to 200px of empty ground under its words; two cafes could not be told apart.
Follow the PLAN’s hero entrance. A still deal shows the whole hero immediately.

| form | at 1440 | at 390 |
|---|---|---|
| `band` | the photograph under the header down to the words, which end 64px above the fold (h1 on columns 1–8, the line and the button from the split line); nothing on the photograph | the photograph, then the words (as below) |
| `bleed` | the photograph over the whole screen; the h1, the line and the button on a solid panel of the page ground (68% wide, 48px inside) in its lower left corner, `data-corner="end"` for the right one when the calm side is right | the photograph, then the words on the ground |
| `foot` | Full-screen photograph, h1 at 72–84px, one line and action starting at x80 and ending about 72px above the fold. Use a calm lower left with 4.5:1 text contrast, or fall back to bleed. The bottom scrim reaches 35% across the lowest 40%. | Same composition with a 36–40px h1. Check contrast on this crop too. |
| `split` | the words on seven columns (title, lead and action grouped at the top, with 24px and 32px gaps), the photograph on five, from 120px under the header to the hero's foot | as band |
| `name` | band, with the name or the street set large across the `.wrap` first in `.hero__text` (`<p class="hero__name">Henderson Street</p>`, up to 160px): the page's one type moment | the name at 44 to 72px |

- At 1440 the photograph fills what the words leave. The place h1 uses the pairing’s display size, 84px at 1440 and 40px at 390. Longer titles take the smaller size. Keep it to two lines at 1440 and three on the phone, with the sub-line and one main action. Leave room for the booking bar when dealt.
- A shop or bookshop may take a letterbox inside the column instead: 1280 x 538, 24px under the
  header (`--photo: 528px`).
- On tablet and phone, stack the copy and controls. Use the phone crop and the kit's fluid display size. At 390 show one link to the full booking form at the close. A service enquiry uses one enquiry action.
- Show the room from the door, the counter in use, flowers in the shop, or the landscape the brief locates. See `photos.md` for choosing and cropping the picture. Keep the visit details high on the page.

On a phone, a product or hardware split with offer facts keeps its lead, action and price or dispatch line together beside or above the picture. At 390×844 show the object the buyer receives, its connection to the host for an accessory, and its offer within the first 844px.

## 4. Equal edges and the grid

- **One `.wrap`** for the header, every section and the footer: `width: min(100% - 2 * var(--gut),
  1240px)`. Lines at x 100 and 1340 at 1440 for every kind, x 24 and 366 at 390.
  The same all the way down.
- **12 columns, 24px gutter** (12 on a phone). Column starts at 1440: 80, 189, 297, 406, 515, 623,
  732, 841, 949, 1058, 1167, 1275; spans 3 = 302, 4 = 411, 5 = 519, 6 = 628, 7 = 737. On a phone one 342 column or two 165 tiles 12 apart; nothing narrower than 165.
- **Every block starts on the left line or a column start,** and every block that ends on the right
  ends on a column end, the last on the right line. A wide item can span seven or more tracks. A full row uses both wrap edges. Card rows (6+6, 4+4+4, 3+3+3+3): the first card on the left line, the last on the
  right, all one height, every row full. Text inside a card or visual is not a page line.
- **Text lines.** Align the left column to the wrap and the right to a column start. Keep repeated splits on a common line. Follow the PLAN for heading alignment: left throughout or centred on proof and close. The centred hero uses its own axis.
- **Splits.** Align the tops. Keep text first on a phone, including a mirrored composition. A filled panel may pad its text 48px. In an own section use the column lines that fit the content (`compose.md`).
- **Pictures:** a photograph spans 0 to the viewport as a layer, or starts and ends on the column
  lines (628, 411, 302 wide), one ratio per row (4:5, 4:3, 3:2 or 1:1; a place
  4:5, 4:3, 1:1). No photograph taller than the screen under the header less 128px (700 at
  1440x900) outside the hero.
- **Bleed:** full width only for layers: a section's photograph or ground behind its words
  (`img.layer`, `aria-hidden`, covering 90% or more of the section; the hero holds one layer).
  The edge-split and colour-half photographs reach one side. A near stack leaves 8px at each edge. A cut window stays inside the `.wrap`. A picture wall
  is `.wall` (gap 0 or 2px), from line to line.
- Keep words, controls and focus rings inside the section. Pictures can overlap within their frame if the subject still reads at 390.
- **1024 to 1279:** span-4 cards with a panel go two-up. **640 to 1023** (checked at 820 and 768):
  splits stack text first, panel cards take the full row, no row half empty. The page stays inside the viewport. A captioned item-row scrolls within its own width on phones.

## 5. Type

- **Dealt, never picked:** `start.mjs deal --page <kind>` deals three Google pairings for the
  kind; take the first (the next only when the first clashes with the client's own logo or
  photographs, or the page’s headline exceeds its line limit), then `start.mjs css --page <kind>`. A `word` or
  `editorial` hero needs a face with a weight or width axis: deal with `--axis`. A hero whose entry says
  `"face": "character"` (the wordmarks, `masthead`, `giant-left-type`, `giant-word-behind`, `title-page`,
  `side-spine`) sets the name or headline as its picture: `start.mjs plan` deals it a wide or a
  condensed face (sans; a serif only with --serif), never a plain grotesque, a neutral sans or a playful face; `deal
  --character` does the same by hand. Every pairing a
  kind can be dealt, with its exact Google Fonts link: `start.mjs types --page <kind>`.
  `library/type.json` is the one source of every face, weight, tracking and `--ly-scale`: keep the
  `:root` block as start.mjs prints it. (`assets/layout/fonts.html` reads type.json and shows every
  pairing; a hero demo's face is a specimen, not a source.) Load from Google
  Fonts with `display=swap`; a fallback face never shows (`font-load` warns a family that
  never loaded).
- One family, or a display face plus a text face with fixed jobs; never three; at most four font
  files. Never Inter, Roboto, Open Sans, Lato, Montserrat, Poppins, Space Grotesk, Plus Jakarta Sans
  or the system look.
- **Weights:** headlines at `--display-weight`, as start.mjs prints it: 400 on product, service and
  place, 500 on tech; size and tight tracking (−0.012em by default, at least −0.02em) carry them, never
  bold-and-big. Text 400 and 500 only (labels, buttons, today's row, strong). 600 is loaded for
  one thing, the nav mark's initial tile (`.mark--initial`); a static face (Instrument Serif) sets
  that tile in `var(--display-weight)`. Never 700 or 800 (the letters moment's own 700 aside). No
  light weight under 20px.
- **Quiet sizes at 1440 and 390.** H1 84/40 (dealt 72 to 104 at 1440), H2 56/32, H3 and item titles 20/18 at weight 500, lead 20/18 (never the body size), body 16, nav 14 and buttons 15. H2 tracking is −0.008em, H3 tracking zero. Set the headline across at least 54% of the wrap. A title of 45 characters or fewer fits two desktop lines (`heroes.json` twoLineChars): every hero at this size (split, product, film, centred) takes 45 as its maxChars; a hero set larger caps lower, as the deal prints. Use up to 80px for at most 20 characters or 48px for long titles. Leave 120px below the nav at desktop and 72px on phone, or centre the copy against its picture.
- Display text of 40px or more outside a grid item counts as a heading; a statement set at h2 size
  is a fault. A dealt large footer wordmark may be larger.

## 6. The check

`layout-check.js` reads every section; `check.mjs` runs it in one headless Chrome (WebGL on the CPU,
closed by its own PID) and writes a shot from each section's top:

```bash
node <skill>/assets/layout/check.mjs --url index.html --profile <own dir> \
     --sizes 1440x900,1024x768,820x1180,768x1024,390x844 [--shots <dir>] [--json]     # pass these five: the judges shoot the tablet at 768x1024 and 820x1180
```

| Finding | Means |
|---|---|
| `hero-fold` | the hero misses its height range, a product peek exceeds its allowance, or the fold cuts the next heading or action |
| `hero-maxchars`, `hero-lines` | the longer stress case pushes the hero past the screen, or the page’s own headline exceeds its line limit |
| `section-height` | a section stretched past its content: an empty band beyond its padding, or a hole between its parts, a third of its height or more |
| `section-air` | content in adjacent sections is closer than 72px at 1440 or 56px on a phone |
| `empty-band` | an empty stretch exceeds 280px at 1440 or 200px on a phone, without a ground change, picture or moment |
| `edge-left`, `edge-right`, `spill`, `bleed-one-side`, `one-sided` | a block off the lines, past them, out to one viewport edge, or visuals stopping short of the right line |
| `lines` | text starts on more than two left lines |
| `overflow-x` | the page scrolls sideways |

The air limits above are for regular density. The checker scales them with `--density`.

Run it with its standard stress check. Fix FAIL findings and inspect warnings. In another script:
`await page.evaluate(src + ';window.lyCheck()')` returns `{ vw, vh, L, R, nav, screen, hero, sections, findings }`.
