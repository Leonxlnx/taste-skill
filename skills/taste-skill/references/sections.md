# Sections

Build the dealt frame. Choose each section's form from its content. Read `compose.md` before the first page, then the recipes you use in `sections-library.md`. Edges and spacing are in `layout-v4.md`.

“Tell our story”, “show how it plays” and “meet the bosses” each need a `show` ask mapped to the section that answers it.

## 1. Plan the sections

Before planning, name what the visitor needs to know before acting and which supplied fact answers it. Give that answer a section high on the page in its natural form: a guesthouse explains what guests get by booking direct and what follows their request, while an integration shows one real example in the existing system. Merge a section with only a heading, a sentence and a picture into its neighbour.

**Order the sections as a story** (`story.md`): the shape decides their order, the spine in the copy notes names it, and the plan follows it.

| The brief has | Shape |
|---|---|
| A pain, a rival or an old way it replaces | `problem-turn` |
| A product used in a sequence, or a service with a process | `work-path` |
| One object or platform with four to six distinct qualities | `chapters` |
| Something lived through a day, a stay, a session or a shift | `day-with-it` |
| A promise in two parts, two products or two audiences | `two-part-promise` |
| A small team or owner speaking, or a change of course | `letter` |
| A new version of something that existed | `sequel` |
| Many items to choose from, a body of work, releases | `catalogue-argued` |
| Buyers so different that the page should ask first | `question-first` |
| Makers, merchants or founders who grow with it | `reader-rise` |
| Real figures, standards or named customers | `claim-proofs` |

Keep the kind and frame in the working plan. Only the section rows go into `sections.txt`. Give each section a row with its id, idea, content, form and picture. The hero is the first row, named by `family hero`; the deal reads a file without one with the hero added before its first row (`#top`, showing what that row shows) and prints a `hero row` line, so the first section never becomes the hero by its place. Include every item the brief names. Mark the hosts for dealt motion and effects. A long menu or list of rooms grows to fit.

**Match each ask to an element.** Write `- <ask> -> #<id> : <outcome>` under `Asks:` in the copy notes, using `play` for media, `go` for an external destination, `send` for a form, `file` for a download or `show` for content, including a local area map. The gate checks what the visitor gets at that id.

  | Brief asks | Element on the page |
  |---|---|
  | book a slot, a class, a table, a repair | the day and the time as choices (`<fieldset>` of radio pills or two `<select>`s), then name and email |
  | a stay (rooms, a guesthouse, a hotel) | arrival and departure as `type="date"` (text fields on a page not in English), guests, and the room as a `<select>` or radio cards with each room's name and price |
  | pre-order goods for collection | an order form: each item with a quantity (`type="number" min="1"`), the total line, collection or delivery, then name and email |
  | a product | its price (or "from"), the colours as swatches that change the picture |
  | a place | its street and district (the town alone only when the brief gives no more), its hours |
  | a quote, a project enquiry | the type of work as a `<select>`, the budget or size, a textarea across the form |

  The form's markup and errors: `system.md`, Forms; `sections-library.md`, booking-form. Without a
  form service the action stays a `mailto:` on `.example`, but the fields are still the real ones.

**Match the content to a form.** The section can show a rail, comparison, booking bar, chart or working UI as its picture.

| Content | Form |
|---|---|
| Ordered steps with times or handoffs | Use order only for dependent steps with a distinct result each |
| The product's timeline, diff, board or map | Build that view large in HTML or SVG |
| Several uses of one product | One frame with tabs or a switcher |
| Plans priced by quantity | Print supported prices. A meter requires several supplied rates and `--carry figures` |
| One price, two plans, three or more | Pass `--has plans:<n>`: the deal gives a price row only sections of that count (a pricing kit section names it in `needs.plans`). One price is a price line beside the action, a buy box beside the product or a price board, never a plan table |
| A price argument or two costs | Comparison bars or an itemised receipt |
| A range or spec | Scale with reference points, or spec rows in type beside the product's photograph |
| Projects, rooms or goods with facts | Case rows or an index with a fact line per item |
| Two states | Toggle or divider |
| Hours or a schedule | Print identical days together. Use a day bar only for differences |
| A dated stay, table or class | Booking bar where the PLAN's booking line puts it (dealt per page), full form at the close |
| Goods sold here | Configurator or order pad within the first three sections |
| Photographs with words | A composition from `sections-library.md` |

**Show the subject.** Use the client's pictures first, including screens, art and renders. Next build the actual view (the product's UI in HTML) or plot its data; only a drawn page (a game world, a mascot app, an illustrated brand) draws its product or world, in one style. Finish what you build to `craft.md` (one light, three tones, a contact shadow, the subject filling its frame or leaving it) and set it beside the pair of its kind in `assets/craft/pairs/` before it ships. Start here for a game without art or a software claim. A product page without the client's photographs shows a stand-in photograph of the right kind of product, unbranded (linen bedding for a linen shop, a plain ceramic mug for a pottery), its UI, or its specifications in type, never a drawing of it (house rule 6); each stand-in is listed under “Client must supply”. Use a stand-in photograph only for what it shows, such as a street, a material, hands at work, the right kind of product or a whole room of the right kind. Never use another maker's recognisable product (its logo, a known design), a detail for a whole or mood beside prices. For each photograph write “heading says X, picture shows Y”. A list, table, form or FAQ may stand on type alone. On a quiet page, at most a quarter of sections may say `shows  nothing`. At 1440, show a subject on three of every four screens across the page.

- **One object cannot show every claim.** Show the whole product in the hero and at most two further sections. Elsewhere show its use, parts, output or setting. A recolour of the whole product still counts as a whole view. A game's crew, tools and world can share one drawing style.
- **Client files.** Reserve slots at their final ratio for promised art, renders, screenshots or films. Use a complete built picture until the file arrives. Name the file in a comment and the handoff report. Show a play control only for a playable source. See `sections-library.md`, client-slots.
- **One idea per section,** one h2, one action at most besides the main one (a pair only in the
  hero, or where a product needs "compare" beside "buy"). A long section holds one list, table or
  form, or one idea in two groups, never two ideas.
- **Main action.** Use the same words in the nav, hero, phone bar and wherever the visitor completes it. For orders put the controls early. For dated stays, tables and classes put the booking bar where the PLAN's booking line says and keep the full form at the close.
- **Merge short blocks.** Put a quote, logo row or short FAQ with the section it belongs to. A text moment rides on an existing h2 or the close. Only the page's main claim may stand alone, once, in a thin statement section; on a story with a turn, the turn may be that one statement instead.
- **Repeats:** a card layout (2x2, bento, three cards, split card, open tiles) at most twice a page;
  neighbours never share a layout (on a `chapters` page the chapters may share one scaffold when each
  shows the product in a different state); on software, product and service a calmer section (quote, prices,
  FAQ) after at most two visual ones, and the back third of the page calm before the close. Repeat
  the section scaffold (head, padding, ground logic) so it is learned once.
- **Proof.** Use the brief's named quotes, footnoted figures, reviews or permitted customer logos. A comparison needs comparable numbers and a source.
- **Repeated items.** Features, services, posts, steps and people sit on the page, with a picture when the subject needs one, a heading and a sentence. A plan, product, document or room that people can act on may use a flat box: the box is flat, the thing in it is finished (`craft.md`, The section as a picture). Separate rows with space.
- **Two boxes deep at most:** a card and its picture panel, or a panel and its UI. A card whose
  panel holds UI drops its box (`.card--open`) or runs the panel flush (`.panel--flush`).
- **Real destinations.** Direct links are the default. Use a panel for several related destinations; its label predicts what opens. Put supplied sign-in, docs, status and store links in both nav and footer. Without those links, a developer tool or software with a setup step links its setup section as Quickstart in both; a consumer app's route is its download or store link, a service's its booking. Use real page IDs for local links.
- **At 390** the page keeps the desktop's grounds, photographs and order, each photograph after
  its text.
- **At 768 and 820** (the judges' tablet, held upright) the sections stack and grow; the first
  screen ends on a whole picture or a clear bleed (`layout-v4.md` section 3).

## 2. The deal

Run `node <skill>/scripts/start.mjs plan --section-plan .taste-skill/sections.txt` with the kind, assets, main action and section count. Count the hero and close. Pass the material the copy actually holds with `--carry`. Record the PLAN in the comment at the top of `<body>`. Its machine copy is `.taste-skill/plan.json` beside the default history.

Build the palette, type pairing, hero, entrance, nav, footer, close, buttons, mark and density as dealt. A client logo takes the mark's place. An order goes within the first three sections. A booking for a stay, table or class gets the hero bar. The close keeps the full booking form or the shop's delivery and return facts.

- A quiet plan deals `one` page ground, one `band` on a second ground, or, with an explicit story or at least eight sections, `chapters` sharing a second ground. Use at most two grounds before the footer. Reserve a whole brand field for the dealt band or an expressive page. Keep fields distinct on a tint.
- `story` names the dealt shape from `library/stories.json` with its beats, its thread and how it is faked (`story.md`). Keep it or name a better fit on plan line 3. Keep non-tech heroes off bands.
- `density` sets `data-density="open|regular|compact"` on `html`. Follow `align` for left headings throughout or centred heads on proof and close. Apply `pictures` to picture corners: square, or soft (one radius on every photograph); no shaped corner on any picture.
- `composition` suggests a layout for photographs with words. Use it where it fits. A different form for steps, plans or a central view is part of the plan. Name the own sections. Each `ideas <id>: <line>` is one of four prompts to try or leave. `sub <name>: <why>` names the sub-skill to read (`compose.md`).
- Every page takes one big moment (house rule 5), quiet pages too: the dealt scene, or a kit section that holds its stage where no scene fits the material. Further scroll moves are optional. See `moments.md` and `scenes.md`.
- The nav, the footer and the close are decks (`assets/parts/manifest.json`, the `assets/parts/parts-*.json` fragments and the kit's close-cta sections): the plan deals one of each that fits the page, evenly, and its line names the demo. A part from `assets/parts` is copied with its markup and its `<style data-part>`, `data-part="<id>"` kept on it; a nav part's menu and scroll states run from `assets/parts/nav.js`, which the starter loads, so it works as delivered. On a quiet or lively page the nav is a plain one: its links as text on the page ground or clear over the hero, six at most, and one action; the expressive bars (colour bands, pills, a dock, words at display size) are dealt on a loud page only (`tempers: ["loud"]`, `look: "expressive"` in their entry). A kit close-cta section is copied whole as the last section of main with its `data-pattern`. The kit's first forms:
- **Nav** (direct links unless several related destinations share a panel; one fixed, opaque bar on the `.wrap`; `system.md`): `nav-mega` (link columns and one
  picture card in the panel), `nav-cards` (three or four picture cards), `nav-centre` (the words in
  the middle), `nav-split` (the words left, the name in the middle). `nav--tone` puts the bar on the
  inverse ground (tech only).
- **Footer** (after main, name, link groups and legal line): `footer-columns`, `footer-dark`, `footer-statement` (the lit
  ground on the preceding close, tech only: `footer--statement` on the closing section, the `<footer>` plain), `footer-visit` (a place or a service with a door).
- **Close** (last section of main, with its dealt ground): `close-type` (the h2 large, a
  line, the big button at its own width at the row's foot), `close-photo` (the head row, then the
  client's photograph down to the links), `close-word` (the h2 and the button, with the name across the wrap only for a dealt large wordmark on a quiet page), `close-split` (a tinted panel with the h2, one line, up to three short facts
  and the button, beside a photograph), `close-form` (the full form at the close). The plan deals the close to the section plan's last row: a close row that shows a subject gets a close with a picture (`close-split`, `close-photo`), one that shows nothing a close without (`close-type`, `close-word`); its `close` line is the one recipe for that row. Use the form once. When a final content section holds the form or booking panel, pass `--last-section form` and put only `.closing__links` in the footer; a section plan whose close row follows the form's row ends on the form, the close row folded into it (r24 Nordlicht: the order form, then a creed card, "the page ends twice"). The close is never a card: its words and its one action stand on the section's ground (the creed card, the quote-card stack and the letter card beside the close are held; the drifting-photos card and the game dialog window are dealt on a loud page only). Put hours and directions in the visit section. Link to it from the footer.
- **Buttons** on `<html data-buttons>`: `solid`, `pill`, `tonal`, `arrow`, `block`.
- **Mark** beside the name in the nav and footer (`system.md`); a client's own logo replaces it.

## 3. The plans

Start with the material the brief gives. Use these routes to place it.

**Software** (including developer tools and fintech). Show the product's central view near the top. Build its timeline, diff, board or map large enough to read. If the real task is to select a record and read its details, `app-frame` fits. For several uses, switch one frame by click, tap or keyboard. Show real tool icons for integrations. Use a meter only for multiple supported price outcomes, then the FAQ and close. Use supplied customer proof only. Rewrite any kit fragment to the client's subject and data (`cards.md`).

**Gaming.** Name the game and its genre in the hero. Give the release date or status from the brief and the main action, such as wishlisting. A supplied trailer gets the film hero only when the dealer picks it. Make the poster playable when there is a film. For a world section show what the player does through in-engine shots or the game's own key art. Without art files, draw the world in one style (`subskills/illustrate/SKILL.md`). Let a player switch the light or inspect an item if that shows how the game works. A game is dealt lively or loud: take its face, frames, edges and stickers from its own world, each with its source, within `expressive.md`.

- `devlog`: two or three dated posts, each with a picture and enough text to say what changed.
- `press-kit`: link to the downloadable file and give its size. Test the link.
- Use real store marks where available and plain type elsewhere (`icons.md`). Keep the wishlist or purchase action easy to find at the close.

**Product and hardware.** The hero shows the thing itself. Use supplied photographs, art or CAD first. If there is no product picture, show a stand-in photograph of the right kind of product (unbranded, listed under “Client must supply”), its output or companion screen built in HTML, and its specifications in type; never a drawing in a photograph's place (house rule 6). A drawn page (an illustrated brand) draws it to `craft.md` (Drawn objects). Choose views for what they show: a cargo bike carrying the stated load, the controls at the bench, the light a lamp casts. Use the product-render helper for a requested 3D view (`effects-objects.md`). An edge-to-edge product hero needs a product photograph to fill it (a drawing only on a drawn page). A film hero needs a film.

- Give the product room. Where the whole object leads, use about eight columns or let the photograph bleed. Put dimensions as spec rows beside the photograph. Put use cases in a switcher when the same view can show each one.
- **Selling on the page:** place the order pad or configurator within the first three sections. A colour choice changes the photograph (or the swatch, while one photograph serves every colour) and updates the chosen variant and price. Three or four options shown as pictures stand side by side and small or ride one swipe row with the chosen one large, at every width (`compose.md`). Keep the delivery and return facts at the close.
- Give a spec, price or unit once where it helps the decision. Use actual figures for results. A supporting photograph shows the part named or the claimed use. Never fill a price list with prop photographs.

**Service.** Name each service and its fee where applicable. Use supplied project names and facts. Mark a named case heading with `data-project-name="supplied name"`. Without named projects, show the kinds of work in the brief with plain captions and matching stand-in photographs. Never invent a client, case name or address. List each stand-in and its section first under “Client must supply” in the handoff. A drawn plan can sit beside the photograph. Put a process with deliverables and only durations supplied by the brief on a rail. Follow with the people the brief names, supplied proof and the enquiry or booking. A service enquiry has one action leading to its form.

## 4. Place

Cafes, bars, bakeries, restaurants, guesthouses and small hotels, shops, bookshops, florists, bike
shops, local studios (pottery, yoga; a creative agency stays service; a maker people visit who
also teaches or sells online stays a place: the door decides, the web shop is its goods section).
`<html data-type="place">`,
`<meta name="page-kind" content="place">` and place styles under `html[data-type="place"]`. The door, counter, rooms or work give the pictures their subjects. The plan sets the grounds and picture corners.

A season toggle can share one room view. Group equal hours on one line. A day bar is for days that differ. A direct-booking price can use comparison bars if the figures support it. Keep shaders, WebGL, tech-looking gradients and prints off a place page. Apply the ordinary rules for contrast, motion and assumed facts.

### Plan and length

The length follows the content: every section as tall as what the brief gives it (the whole menu,
every room, the location), never a section dropped or cut to make the page shorter.

Use the usable photographs for the parts they show. A full set may cover the visit, rooms, goods and work. With fewer pictures, combine related material. For a photo-led place, 8 to 12 usable frames suit a compact page and 12 or more a full one. With fewer, a short page can put the offer and visit together. Built pictures can carry a longer brief. Keep every ask, including the order or booking. The form, menu, map or room facts can carry the section.

### The deal

Use the frame and ground map from section 2. A place hero has a dealt form (`band`, `bleed`, `split` or `name`). Use `--action booking` with `--booking stay`, `table` or `class` for dated reservations. Goods use `--action order`.

### Photographs and type

For photographs with words, see `sections-library.md`, Compositions. A pair can put the whole room beside its joinery. A trio can show the workshop, a bench and the work in hand. A strip suits four details of the same process. Keep it away from price lists. Give the main picture enough width and check its crop at 390.

In `street-large`, use the supplied street as the visit heading. With only a district, put it in the lead or fact line under one heading. Link the address where the visitor can find it. Align headings, rows, controls and picture edges to the wrap.

- Link a room to its booking or a product to its order when that is the next task. Use a colour change or title underline for hover (`motion.md`).
- **Main action.** Use the same words where the visitor books or orders. On a visit page, link the address to directions. The phone bar waits until the hero action scrolls away and shows on the way up.
- **List text at 16px:** menu rows, descriptions, room facts and hours at 16/24 at least (the muted
  colour, never a smaller size, marks a description); 13px only for a group label.
- **Credits:** the one footer line that links the credits list (`photos.md`, Credits), never one
  link per photograph in the footer.

### The sections (1280px column, x 80 to 1360)

- **Hero:** the place hero in its dealt form (`layout-v4.md` section 3). What, where and one fact: an
  h1 with the place's own voice, never the brief's category ("Bread out of the oven before the
  street wakes up", not "Bakery in Leith"; the kind and the street go in the sub-line), 48 characters at most; sub-line "Sourdough, rye and cardamom buns from 7:30,
  Tuesday to Sunday." (80 at most). For a stay, table or class, the booking button belongs to the `.hero-book` bar in its dealt place (`layout-v4.md`).
- **Visit** (`data-place="visit"`, `id="visit"`) near the top:
  put the address, routes and opening hours where visitors can find them. Give directions to a supplied street, an area link for a district, and a call link only for a supplied phone. Print matching opening hours together. Use a day bar only when days differ: days that all read the same are one sentence ("Open every day of the year, in from 15:00, breakfast from 7:30"), never a week of seven tiles each saying Open (r26 Kalkhof: "filler", both critics). `[data-open-now]` requires supplied hours. Mark assumed hours `data-assumed` and leave them as text.
- **Map** only when the brief gives the street: `fx-map` baked still (`effects-creative.md`) in the
  photograph's frame, the pin on the street line; never an embed, a contour or a dot pattern.
- **The offer** opens with a head row: the h2 on the left line, one line, 40 characters at most
  (40/50; 28/35 at 390); at its right, on its baseline, one 16px line and a link ("Full menu", "See
  all"); leave `--head-gap` to the content.
  - **Menu or prices.** Group the full list by what the visitor orders. Use `.rows`, with the name left, price right in tabular figures, and a description beneath when needed. Rows are at least 44px high. On a phone stack the groups. Leave prices in live text. A photograph may show the dish or service named. Keep a price list free of detail strips.
  - **Rooms.** Show the room types and which beds they hold. Include the rate, its season and how to book that room. Use whole rooms for the photographs. A row, index or simple list can carry the room facts when no suitable picture exists.
  - **Goods** (beans, bread, books, parts, bouquets): four linked cards on span-3, 1:1 at 302x302
    (bouquets 4:5 at 302x378), one ratio per grid, one backdrop, angle and light. Each card a flat
    fill one step off the ground or a 1px hairline, no shadow, radius or pill; inside its padding
    under the photograph only the name (a two-line slot, 16/500) and the price; an outline Add
    button aligned across the row where it sells online. One or two full rows. At 390 two-up at 165,
    four or six, then a full-width button to the range. For a captioned shelf use the item-row recipe.
- **The place.** If the photographs and words carry a story, use the suggested showcase. A wall suits a set, a split suits the owner beside their work. Use the fact-line rule in `copy.md` when a project needs identifying.
- **Orders** (cakes, a bike service, weddings, classes): three kinds on span-4 under the head row,
  or two beside the head in the first span-4. Each: a 4:3 photograph of this business's own goods
  (411x308), a 1px hairline, a 13px label, the title at 20/28, one or two sentences at 16/26 with the
  lead time, where to collect and the price from, one text link with an arrow. A florist's events
  kind says what to send: date, venue, guests, budget.
- **Booking.** For a stay, table or class use the hero bar to choose dates or day, guests, room or time. Carry those choices into the full form at the close. Label the fields, state the price and use the same action words (`system.md`, Forms).
- **Close.** Follow the PLAN. A shop states delivery and returns here. Keep booking and newsletter forms distinct.
- **Footer.** Start with the name and contact line beside one row of return links. Give a column a heading only over three or more links. Repeat hours and directions, platform links, delivery or returns when they serve a returning visitor. Add a group only for distinct real routes. Keep legal and credits separate.
- **Phone bar** (`nav.actionbar`, required): the order or booking as one full-width button; without
  either, Get directions (primary; "See the area" when the brief gives no street) and Call (secondary, only with a
  phone the brief gives). system.js keeps it off the phone's first screen until the hero's button has scrolled away,
  away from any screen that already shows one of its actions (`system.md`, Nav; `copy.md` rule 5), and out of the way
  while the visitor scrolls down: it comes back on the way up and at the page's end, so it never lies over the text.
- **Notice line** (a florist's delivery cut-off, changed or holiday hours): one still 14px line with
  a number under the hero's action, never above the h1 (`layout-v4.md`), repeated where the fact belongs; never rotating.
- **Splits** as dealt (7/5, 5/7, 6/6, mirrored once a page at most), top-aligned, the picture down to
  the section's foot; on a phone the text first.
- **Phone:** the hours a ruled list (days left, times right on one line; system.css does it), at
  most two footer columns, no photograph under 200px tall.

### Order by trade

Keep the main task near the top. Place the remaining material in the order a visitor uses it.

- **Cafe or bakery.** Visit and opening hours, full menu, the counter and the work. If the page sells beans or takes bread orders, its order pad belongs in the first three sections. For multiple shops, give each address.
- **Guesthouse or small hotel.** Start with the house or its region and a booking bar. Show the room types and prices, what breakfast includes, how to arrive and the full booking form. Use a season switch when the same stay has two different uses.
- **Shop or bookshop.** Show the goods and order controls early, then categories, a story and each shop's address and hours.
- **Bike shop:** visit and workshop (usual repair turnaround); workshop prices in aligned rows with
  "Book a service"; new in (cut-outs on white, name and price); brands as a plain text list; story.
- **Florist:** a notice line with delivery area, cut-off and price; delivery and visit as the section after the hero;
  bouquets (four 4:5 tiles, each with a price from); weddings and events (three photographs of real
  installations, what to send); workshops as spaced rows.

### Look

- **Palette.** Use the palette and pairing on the PLAN. For client colours, run `start.mjs brand` with `--bg`, `--ink`, `--accent` and `--type`. Quote hex values so the shell reads the colour.
- **Grounds.** Use the flat grounds on the PLAN. Use the dealt ink or accent for the main button and focus ring. Check the label reaches 4.5:1 and the control 3:1 against its ground.
- **Type.** Use the display and text faces printed by the dealer. Sizes are in `layout-v4.md` section 5.
- **Motion.** The picture eases in about 3% on hover. Follow the dealt entrance, reveals and moments. A section can show its own content working within the limits in `compose.md`.

### The short page

Use `<html data-page-mode="short">` for this form. Keep the hero, the visit and offer, and the closing footer. Combine the hours and access with the address and put the menu or services in spaced groups. Give each group an id so the nav lands on it. Use a fitting picture where one exists. At 390 stack the groups in reading order. A text moment can ride the section's h2. A small page still has at least one own section.

## 5. Visuals

- **UI** (`cards.md`): paste `assets/ui/<name>/fragment.html` into the slot its recipe gives and
  rewrite every name, number, subject and logo, and a loop's arriving text in `data-ui-opts` (its
  `meta.json` `edit`). A pasted `<img src="assets/ui/icons/slack.svg">` is the kit's sample mark: write
  each as the client's tool, `<img data-icon="<id>" src="assets/icons/<id>.svg" alt="">`, and
  `icons.mjs scan --colour` fetches it. The product UI section shows the product's own subject, never a stand-in
  fragment. `data-ui-load` shows the kit's sample text: drafts only. None on gaming.
- **Diagram cards** (`diagrams.md`): when the point is how things connect; tech 0 to 2 with pulses,
  product and service one held still, place none.
- **Real icons** (`icons.md`): every tool, app or file type the page names, in its own colours; on
  other pages only tools the client really uses.
- **Shader grounds** (tech only): the one effect and the card group's still grounds
  (`effects-usage.md`).
- **Pictures.** Use the ladder in `photos.md`. Give photographs a `data-source` and `data-subject`.
