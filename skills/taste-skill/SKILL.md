---
name: design-taste-frontend
description: >-
  tasteskill 2.5.5, a frontend design skill. Builds websites the way a top studio builds a
  launch: a short film in scroll about the client's own thing. One big piece carries the page
  (the product in 3D, the app's screen at full size, full-bleed photographs, a drawn map), one
  built scroll experience changes it as the visitor moves, and 6 to 10 scenes change scale hard,
  each with one dominant thing and few words. Plain copy from a fact sheet; the frame is dealt
  so pages differ; motion follows the scroll. Sub-skills for single jobs (mascot, illustration,
  logo mark, chart, photos); a checker, a close look and a finish gate hold the floor in a real
  browser. Use it whenever you build or design a landing page, company, product, shop, cafe,
  hotel, studio, SaaS, AI, developer-tool or game site, as static HTML/CSS or in React, Next.js,
  Vue, Svelte, Astro or Tailwind, or when a page looks generic, templated or "AI-made".
hooks:
  Stop:
    - hooks:
        - type: command
          command: 'for f in ${CLAUDE_SKILL_DIR:+"$CLAUDE_SKILL_DIR/scripts/gate.mjs"} ${CLAUDE_PLUGIN_ROOT:+"$CLAUDE_PLUGIN_ROOT/scripts/gate.mjs" "$CLAUDE_PLUGIN_ROOT/skills/taste-skill/scripts/gate.mjs"} ${HOME:+"$HOME/.claude/skills/design-taste-frontend/scripts/gate.mjs" "$HOME/.agents/skills/design-taste-frontend/scripts/gate.mjs"} ${CLAUDE_PROJECT_DIR:+"$CLAUDE_PROJECT_DIR/.claude/skills/design-taste-frontend/scripts/gate.mjs" "$CLAUDE_PROJECT_DIR/.agents/skills/design-taste-frontend/scripts/gate.mjs"}; do if [ -f "$f" ]; then exec node "$f" --hook claude; fi; done; for d in .taste-skill */.taste-skill; do if [ -f "$d/build.json" ]; then echo "tasteskill gate: gate.mjs not found (CLAUDE_PLUGIN_ROOT=${CLAUDE_PLUGIN_ROOT-}); the build in $d is not checked" >&2; break; fi; done; exit 0'
          timeout: 600
---

# tasteskill 2.5.5

Build the page the way a top studio builds a launch: a short film in scroll about the client's own thing. The visitor sees the subject large on almost every screen, watches it change as they scroll, reads little, and leaves knowing what is sold and how to get it.

`<skill>` is this folder. Run its commands from the page project. It needs Node 22+ and Chrome, Edge or Chromium (ffmpeg optional).

## The page in five moves

Read this first. Everything after it serves these five.

1. **The subject and its change.** Name the one thing the page is about (the product, the place, the app, the work) and what changes about it as the story goes: the kettle turns and pours, the guesthouse goes from morning to night, the route draws and its climbs rise, the projects open one by one. One sentence in `.taste-skill/idea.md` (`Idea:`).
2. **The big piece** (the plan's `big` line, dealt by kind and material): the subject at full size, built first and finished before anything else. A product modelled in 3D that turns as the qualities are named (`assets/three`), the app's own screen full bleed stepping through its states (`assets/grounds`, `screen`), the place or the work in one full-bleed photograph (the hero, and at most one more section with `data-bleed`; every other picture in the grid), a drawn map or scene where nothing can be photographed (`tools/draw.mjs`). Mark it `data-big="<id>"` [big-missing].
3. **The experience** (the plan's `architecture` line): how the screen changes while the visitor scrolls: a pinned stage, a chapter that runs sideways, a picture the page walks into, a day that passes, the product assembled. Built as dealt, on its row, from its exemplar in `assets/architecture/` [experience-missing]. A swap takes `--architecture <id>` at plan time and a `Swap:` line with the reason.
4. **Scenes, not sections** (the plan's `scenes` line): 5 to 7 scenes and the close, each one idea with one dominant thing and a role: `bleed`, `object`, `screen`, `display` (one line of type is the visual), `split`, `quiet` (a small spread of text between big scenes), `practical` (form, prices, hours, questions: the only place for boxed panels, two at most). Headings take their dealt role in a calm range: the hero headline up to 7vw, statement 3.5 to 5vw, a display line 5 to 7vw on one line, quiet 2 to 3vw; no giant display words. Set `data-scene` on each section [scene-flat, boxed-flood].
5. **Motion tied to the scroll.** Entrances are small (the hero's picture settles, the words rise out of a mask line by line). The movement that counts is the held stage, where the story turns (the pin, the scrubbed change, the ground's colour); everything else stays quiet: text rises, pictures fade in, no parallax or scale-in for variety. Smooth wheel on desktop; touch and reduced motion get plain scrolling and finished content (`motion.md`, `architecture.md`).

**Freedom.** The house rules and the never list hold on every page. Everything else in this skill (families, widths, grounds, dealt patterns, heading sizes, reveal ranges) is a default. A scene may bend any of it when the bend serves the story: write `Bend: #<id> | <what> | <why>` in `.taste-skill/copy.md`. The gate does not judge the composition inside a scene, the big piece or the experience; it still fails what is broken, unreadable, slow or on the never list.

The studied sites are the bar: `references/studio.md` (how the best pages are built as scenes, measured) and `references/library.md`; finished pages built this way: `assets/exemplars/`.

- **The frame is dealt**, so two pages never come out alike and none falls back on a model's
  habits: the big piece, the experience, the scene roles, palette, type pairing, hero, entrance,
  nav, footer, close, buttons, mark and density (step 4).
- **The content is yours.** Every scene takes the form its content asks for (a price beside
  the offer, the product's own screen built large); `compose.md` is the method, and one signature
  move of your own is what a visitor keeps.
- **The kit is the floor:** the starter, the scene layer and the kit carry the type scale,
  spacing, nav, phone menu, forms, scrubs, pins and hover; the gate fails a page built without them.
- **The finish is the bar:** every visual you draw or build is finished to its exemplar or the pair
  of its kind in `assets/craft/pairs/` (`craft.md`), and you look at it up close before the gate passes (step 6).

## House rules

These ten win over everything else in this skill.

1. **No caption that explains, apologises for or labels a picture.** A work, project, room or
   product may carry one fact line (`.fact-line`: name, place, size, year or price, 60 characters
   at most). Label example data inside the product view. Licence credits go in one footer line.
2. **Every visual renders, never an empty ground,** at 1440, 1024, 768 and 390, and every section
   is complete and correct without script: a counter shows its final number, nothing waits hidden.
3. **Keep the hero's headline, lead, action and terms in one stack.** Size a content-led opening to its words between 72 and 100svh. A large picture, the big piece or the product window can fill the screen, and a hero that starts the experience may hold for two or three screens while its picture opens or its object turns. A complete heading from the next section may show.
4. **Equal left and right edges for text.** Pictures, the big piece and scenes may run to the screen's edge or past it.
5. **Every page moves, and the movement tells the story** (`studio.md`, `scene.md`, `motion.md`).
   - **The experience, once:** the dealt architecture holds its stage for 4 to 8 screens with a new beat at least
     every 1.5 screens (about one a screen), every change scrubbed by the scroll (eased, never on a timer), and starts
     in the hero where it can. It carries the plan's `big moment` inside it: the story's turn, a scene that changes at least half the screen over 1 to 3 screens of scroll, a stretch of those 4 to 8, not extra. A pinned move or scene outside a held stage holds 1 to 3 screens (`motion.md`, How long a stage holds). Build it right after the big piece and keep
     its pin, sizes and range; the gate measures it with motion on [motion-big, experience-missing].
   - **Hand-overs:** scenes overlap: a panel slides over the held one, the ground changes colour where the story
     turns, a picture opens from a shape to the full screen, the subject of one scene is carried into the next.
     Pick one, where the story turns; the other sections simply follow.
   - **The floor, everywhere:** the hero enters as dealt (`data-enter`: the picture settles from 1.08 to 1 over
     about 1.2s, the words rise out of a mask line by line); other entrances stay small (a fade or a 12 to 24px
     rise, 500 to 900ms on the page's dealt curve `data-curve`, never a bounce) on about a third to a half of the
     scenes; buttons, cards and links answer hover in colour and fill (cards lift only where the plan deals
     `data-hovers="lift"`; a button never lifts).
   Reduced motion and touch: nothing pinned, the beats as a plain sequence, everything in place; no script:
   everything visible. WebGL: the dealt 3D big piece on a product without photographs of its own (never on a place or a service); shader effect grounds stay on tech and gaming pages.
6. **Show the thing itself, in one picture language a page.** A photographic page: photographs,
   the product's UI as live HTML, charts, icons. A drawn page (a game world, a mascot app, an
   illustrated brand): drawings in one style (`data-drawn`), never beside a photograph. Without the
   client's photographs: the product's UI, type-led sections, or a stand-in photograph of the right
   subject (a landscape, a material, hands at work; for goods, the same kind of goods, credited and listed);
   never a drawing, texture or noise as a stand-in, another maker's product, repeated pictures or icon tiles. Search with the brief's subject words (the goods, the place); a display or colour scene beats a stand-in of the wrong subject [photo-off-subject].
   On a product page marked stand-ins of the same kind of goods go in as `--has photo,pictures:<n>`: they count as
   the page's photographs (the hero shows one; no 3D render or drawing of those goods beside them; `photos.md`).
   A hero or close photograph is rated 8 or more, one grade a page, no subject more than twice (`photos.md`,
   Pick and fetch); no line diagram beside photographs [product-texture, line-diagram]. Thrown and turned goods
   (pottery, stoneware, turned wood, glass) without the client's photographs: the plan deals the thrown piece;
   photographs there show use and setting only, and none where no right one exists [museum-photo].
7. **Logos in their own colours, every other icon in one.** A known product's real logo keeps its
   colours (integrations, platforms: `icons.mjs`, never a drawn look-alike; `data-logo` on it). Feature,
   list and product-view icons are one colour, from one set, at one stroke width; never a tile per
   colour [icon-rainbow]. Small diagram visuals in cards (`diagrams.md`).
8. **At least two sections are your own design for this content** (one on a page under six
   sections), marked `data-own`. What the brief names becomes an element on the page, never a
   mailto in its place, and the main action comes early: a booking bar for a stay or a table where
   the PLAN's booking line puts it, the order within the first three sections for a shop.
9. **Addresses:** street and district only (no street given: the district), no house number,
   postcode or coordinates; no register or VAT numbers; no phone in a real format; contacts on
   `.example`.
10. **Short words, generous air.** An h1 or h2: 2 to 7 words, one idea with rhythm (`copy.md`); the h1 two lines at every width,
    an h2 two lines at 1440, 1024 and 768 (three at 390). Word budgets: hero 32 (headline, lead, terms), lead 18, card 18,
    paragraph 40, section 40 running words beside its heading (UI, forms, tables, menus, prices and FAQ answers don't
    count), page 650 (software 800). Air at 1440 for quiet and practical sections: 144px top and bottom (compact 130, open
    173; 88 at 390), heading block to content 56px (48), heading to lead 20px (16), card gap and
    padding 24px or more.

Build the product screen a user would see (`mockups.md`; `craft.md`, Product views): about 45 words on a phone screen and 110 in a window, icons in one colour, the page's serious UI face, a thin frame or none, nothing stuck around the device, no glow [mockup-words, device-satellites, device-bezel, mockup-glow]. Put one small “Example” in the page’s first window only, once a page (on every window it becomes a repeated grey tag); sample names and figures stay in that picture, real prices and terms outside it. At 1440 give the hero window at least 880 × 480px and a section view seven columns by 360px; a phone as the view at least 300 × 600px, its screen filled. Reflow the phone view at 13px or larger.

## 1. The kind of business

Write the kind on the plan's first line and declare it on the page: the page type on
`<html data-type>` and `<meta name="page-type">` (the same value), and `<meta name="site-kind">`;
a place adds `<meta name="page-kind" content="place">`. The dealers take the last column.

| Brief | page type | site-kind | kind |
|---|---|---|---|
| App, SaaS, AI, developer tool, fintech or banking app, a studio selling its own software | software | software | software |
| A game, a studio launching its game | software | gaming | gaming |
| Hardware or a tech device (a drone, a robot arm, a keyboard) | product | tech | tech |
| Any other physical product or brand (a chair, a bike, coffee beans sold online) | product | other | product |
| People are hired: clinic, law firm, agency, creative studio, trade | service | other | service |
| People come to it: cafe, bar, bakery, restaurant, guesthouse, small hotel, shop, florist, bike shop, gym, local studio | place | other | place |

A maker that also opens its door or teaches (a ceramics studio, a bakery with a web shop) is a
**place**; its web shop becomes the goods section. It is a product only when nothing happens at
the door. "Tech" below means site-kind software, gaming or tech; "other" is everything else.

What each kind leads with (the full plans: `sections.md` section 3):

- **Software:** its own UI as live HTML showing what it works on, the central view built large,
  the real logos of the tools it works with, a chart where the copy holds a figure. Never a generic dashboard.
- **Gaming:** the game's name and its world. With the client's art, that art everywhere; without
  it, the world drawn in one style (`subskills/illustrate`), never a stock coastline in its place.
- **Tech hardware and products:** the product big and whole, a different view each section, every
  headline promise pictured; with no photograph, the product modelled in 3D (`three.md`), its output and companion screen
  built in HTML, never a flat drawing in a photograph's place.
- **Service:** the work as cases with a fact line each, the process with what the client gets at
  each step, what it costs, who does it.
- **Place:** photographs of the place and what it serves, the visit (street, hours) on screen
  two, the offer, the booking or order as real fields.
- **Shader effect grounds are tech only** (`effects-usage.md`). WebGL is for the dealt 3D big piece of
  a product without photographs of its own (a product turning), never a place or a service; a dark page suits any kind whose material is dark
  (night, a bar, film, black steel) when the plan's palette is dark.

**The temper.** The plan deals `quiet`, `lively` or `loud` from the brief's words, the kind and the
art. A quiet page keeps every rule as written. A lively or loud one (a game, a mascot app, a drink
or toy brand) sets `<html data-temper>` and may take a face, frames, edges and stickers from its own
world within the limits of `expressive.md`, each naming its source.

## 2. The run

0. **The stack.** An empty folder builds a static page: copy `<skill>/assets` into `assets` and
   use `assets/starter.html` when building in step 5. An existing
   project builds in its own stack, its components taking the starter's markup and classes, with
   the kit copied into its public folder and loaded from there by root paths once the page has
   hydrated; a Next.js brief builds a static export. Any framework build reads `frameworks.md`
   first.

1. **Read the brief.** Write down the kind, what is sold, who buys it, the one main action (the
   transaction: Book a room, Order a cake, Start a free trial; a place with neither: Get
   directions) and the real material: logo, screens, photographs, art, prices, address, hours.
   List every concrete thing the brief names (each feature, number, asset and ask): all of it
   lands on the page. Then arm the finish gate, before any page exists:

   ```bash
   node <skill>/scripts/gate.mjs --start index.html --kind <kind> --category "<what is sold>" --primary "<main action>"
   ```

   A framework build names its dev server's URL or its built page (`--start dist/index.html
   --root dist`) in place of `index.html`, and rebuilds before every gate run.

2. **Write the copy notes, then all the copy,** before the page. Copy the block in `copy.md` (The
   copy notes) to `.taste-skill/copy.md` and fill it from the brief: the fact sheet; the six
   questions; the voice card (`copy-voice.md`, `copy-registers.md`, `copy-moves.md`); `Asks:` with
   one line per request, `- <ask> -> #<id> : <outcome>`. Use `play` for media, `go` for a destination,
   `send` for a form, `file` for a download or `show` for on-page content. Before the draft, the `## Story`
   block (`story.md`): a shape from its table, the thread that comes back in three sections, the turn (`Turn: #<id> | <kind> | <what changes>`),
   the bookend, and the spine, every heading with its `beat: <id> | section: #id` and the word joining it to the one before (so,
   but, then; never *also*). Write the draft one line per
   part (`H1:`, `Lead:`, `H2:`, `Button:`). Lint it: `node <skill>/scripts/copy-lint.mjs
   .taste-skill/copy.md`. The hero tells a stranger in five seconds what is sold and where or for
   whom, with one hard fact; the heading alone or its pictured subject identifies what is sold; every later heading names a choice, answer or task; buttons a verb and an object; the close says
   something new. Nothing is invented but a coined brand name and the plain facts the page needs
   that the brief leaves out (hours, menu items, a district), each marked `data-assumed`
   and listed in the report. Record a supplied brand in `names.json` if copy-lint flags its name (`copy.md`). Never reviews, quotes, customers, awards, named people or result
   figures. An assumed fact never contradicts the brief. Prices come only from the brief: one it does not give is the client's to fill, `<span data-price="to-fill">€ –</span>`, listed under “Client must supply” (`copy.md`, Prices).

   Sign-up, free plan, app, download, store purchase or booking through a named service: a link button; without its address, a reserved URL such as `https://app.brand.example/signup` with `data-needs="sign-up address"`, the address listed first under “Client must supply”. Enquiries, slot bookings, pre-orders, demo requests and newsletters: short forms whose submit is the main action word for word; without a receiving address, an email draft (`action="mailto:..."`) whose button says the main action by email (“Book a table by email”, “Email the order”), with no line under it.

3. **Plan the page from its content** (`layouts.md`, `compose.md`, `sections.md` section 1). Start the working plan with the kind.
   Name what the visitor needs to know before acting and the fact in the brief that answers it.
   Give that answer its own section high on the page in the form the fact takes.
   Merge a heading, one sentence and a picture with a neighbour.
   Then one line per section in spine order with its id, beat, visitor’s question, worked form and change to the thread, its ground, family, optional width and subject. A whole row, as the plan and the checks read it: `#rooms | beat stage | which room fits us | the three rooms with sizes and prices | thread: one room picked | ground page | family wide-product-view | width wide | shows the room schedule | client brief`. Save only the section rows to .taste-skill/sections.txt.
   Use the sequence for your kind in `layouts.md`, dropping unsupported subjects. Use `split` for either orientation. Set `data-family` on each section to match its row. Change content width twice, include a wide view, use four families from seven sections, and stop after two consecutive splits. A longer page needs more client material (another view, integrations, a table, a real quote, questions people ask), never invented proof or filler; list what is missing under “Client must supply”.
   Mark the sections that are your own design. Count the sections and note what the page really
   carries (a statement, a list the brief names, photographs that show a claim, steps, figures)
   for `--has` in step 4.
   For every visual you will draw or build yourself (an object, a character, a scene, a product
   view, a device, a chart, a type-led hero), write beside it the pair of its kind in
   `assets/craft/pairs/` (the plan names one for the hero, the views and each section) and open
   that pair before you draw.

   **The signature move,** before the deal: the one thing a visitor will remember from this page,
   from the brief and your own idea, never from a list: the story's turn in motion, on its section. Write one line in `.taste-skill/copy.md`:
   `Signature: #<section id> | <what they remember> | <how: the craft moves and tools it takes>`.
   Mark its section `data-signature` and `data-own`. It may bend the dealt frame (its own layout,
   ground, scale or motion, `motion.md`) and is finished to the bar of its pair before
   anything else is polished [signature-notes, signature-unmarked]. When it moves, what moves
   covers a third of the screen at 1440 or more (`motion.md`).

   **Your idea first, then the library.** Before the deal, write the page as you would build it, in
   your own words, in `.taste-skill/idea.md`: `Kind:`, `Idea:` the concept in one sentence, and
   one line a row, `#<id> | form: <what you build> | motion: <how it moves>`. Then run
   `node <skill>/scripts/idea-check.mjs`. It calls each row and the signature own or generic.
   Keep an own idea and build it from the blocks it names, finished to the craft bar. A generic
   row: take one of the alternatives it prints (name its id in the row), or keep it with
   `Unlike: #<id> | <what makes yours unlike the common form>` in idea.md. The signature is never
   generic, and at most a third of the other rows stay generic; the footer, a FAQ and the close may be
   ordinary and do not count. Run it again after every change to the rows [idea-missing, idea-generic]. The gate also reads the page: a row called own and built as a common form (alike cards in a row, a zigzag, a logo row, a carousel, a price table, a closing band) FAILs idea-generic without its Unlike line. Browse
   with `library.mjs moves --area big-motion --kind <kind>` and `library.mjs blocks --q "<words>"`.

4. **Deal the frame.**

   ```bash
   node <skill>/scripts/start.mjs plan --section-plan .taste-skill/sections.txt --page <kind> --trade <trade> --sections <n> --brief "<client words>" --has <photo,ui,film,object,setting,logo,art,route,pictures:n,names:n> --carry <words,list,photos,steps,figures> --action <booking|order|trial|visit|contact|link> --history .taste-skill/history.json
   ```

   `--has` lists material available for this build, including verified stand-ins from the picture ladder on a place or service page (on a tech or software page `photo` and `pictures:<n>` count only the client's own photographs, named in `--brief`; on a product page also marked stand-ins of the same kind of goods, which then count as photographs: `photos.md`) (`art` is the client's own artwork in hand, named in the brief, never art you will draw: files the client supplied, never a style the brief names, such as pixel art or line art; counts open the scenes that need them: `pictures:<n>` for the photographs in hand, `names:<n>` for a named list the copy holds, such as dishes, clients or towns, `route` for a real route to draw); `--carry` is what the copy notes really hold (`photos` for photographs that carry the page: the client's own, or the verified stand-ins `--has photo` lists; a price alone is no `figures`; use a meter only with several supplied prices). Pass `--subjects 3` only for three independent subjects that each need an exhibit. A single workflow gets one view. For a dated place reservation pass `--action booking --booking stay|table|class`, choosing the booked item. A service intro call uses `--action contact`; a store, download or app link `--action link` (never a form). Pass `--last-section form` when the page ends with its own form or booking panel.
   It ends with a short PLAN block, the decisions one line each (about 7 KB), and writes `.taste-skill/plan.json`; run again with the same inputs it keeps that deal and prints it again (`--redeal` deals a new one; `--verbose` prints the long form with every reason, the studied numbers and the alternatives, and keeps the deal). Keep the section file as input. Record the PLAN after the kind in your working plan and in the comment at the top of `<body>` when building.
   Recent deals are shared across projects on this machine: the skill keeps the ids it dealt (never a project's name or words) in `<skill>/.taste-skill/recent.json`, not in the project, and deals others first; `--no-recent` or `TASTE_SKILL_RECENT=off` turns it off.

   - **The big piece** (the `big` line: id, row, how): build it first, on its row, at full size, marked
     `data-big="<id>"`, finished to its exemplar before anything else is polished [big-missing].
     `product-turn`: the product modelled in code on the three kit (`three.md`); `thrown-piece`: a thrown or
     turned piece in code that rises on the wheel, is dipped and changes glaze, opening on the finished piece
     (`assets/three/thrown-piece`, the plan's mount line); `screen`: the app's own
     view full bleed, stepping through its states (`grounds.md`, screen); `photo-bleed`: the hero photograph
     full bleed, still, and no full-bleed return of it; `scene-map`: a drawn map or
     scene (`drawing.md`), never beside photographs; `wordmark`: a type brand's drawn name.
   - **The experience** (the `architecture` line): built as dealt from `assets/architecture/<id>.html`, on its
     row, with its `data-ar-track`, held 4 to 8 screens with a beat a screen; a swap only with `--architecture <id>`
     at plan time and a `Swap:` line with the reason in `.taste-skill/copy.md` [experience-missing].
   - **Scenes** (the `scenes` line): each section row has its role and heading role. Set `data-scene="<role>"` on
     the section and the heading's class (`h-display`, `h-statement`, `h-quiet`); a scene leaves the section
     module and takes its own scale; only `practical` scenes use boxed panels and `.wrap`. Motion after the hero is
     scrubbed: `data-scrub="pin|cover|leave"` gives the scene an eased `--p`; move with the helpers (`sc-open`,
     `sc-travel`, `sc-depth`, `sc-fill`, `sc-over`) or your own `calc()` on `--p` under `html.scn-on`, the finished
     state first. Paint each scene's `data-ground` as the plan's `colour idea` deals it (colour blocks, a dark stage,
     the day passing, one field, ink and paper): two scenes after the hero at least on a ground that is not white,
     cream or pale grey. `data-bleed` only on the sections the scenes block names (the hero and one more at most); every
     other picture sits in the grid at 4:5, 3:2 or 16:9. The display face sets display (5 to 7vw) and statement (3.5 to 5vw) headings; at most half
     the scenes take a quiet one. Practical scenes sit on the dealt ground at the scene's scale, never a white panel
     dropped into the page (`scene.md`, `assets/scene/demo.html`) [scene-flat, boxed-flood, slab, ground-flat].
   - **Story:** the dealt shape and its beats; keep it, or deal again with `--story <id>` for the
     one your `## Story` names (it changes the story only; the rest of the deal is kept), and say why on plan line 3.
     The signed `letter` is dealt only when `--brief` names someone to sign it (a founder, owner or
     maker by name, or a small team with a named founder).
   - **Temper:** pass the brief's words with `--brief "<words>"`; a lively or loud PLAN names
     `expressive.md`.
   - **Built as dealt:** palette and type (the `start.mjs css` line it prints; the client's own
     colours go through `start.mjs brand`; when the dealt palette clashes with the client's logo or
     photographs, `start.mjs swap-palette` and the css command it prints), hero and its entrance, nav, footer, close, buttons,
     mark, action colour, headline width, wordmark, `data-density`, heading alignment, picture
     corners. A dealt pattern's own heading alignment wins inside its section: when its pattern line
     says "heading centred", set `data-align="centre"` on that `<section>` beside `data-pattern`; the
     align line holds everywhere else. Never violet: deal again.
   - **Grounds:** use the dealt surface for each section. **Compositions** suggest layouts for photographs with words.
   - **Prompts:** four `ideas` seeds. Take one where your content has that shape, or compose
     something else; a seed is never a part to paste.
   - **`sub` lines** name a sub-skill for one job on this page (a mascot, an illustration, a logo
     mark, a chart, photo direction). Read the ones printed and use each where its condition holds: `subskills/<name>/SKILL.md`.
   - **Parts.** Pass actual content with `--has ui,views:2,steps,logos:6,questions,plans:3,periods:2,pictures:3,compare,command,film,form`. Mount the matching parts from the plan. Script the single dealt demo in its named window. Other product windows run no scripted loop of their own; they take the page's entrance, reveals and scroll moves like every section.
   - **Patterns from the library.** The plan deals section patterns from 312 studied sites (`references/library.md`) only on the rows where a module belongs: `practical` rows (forms, prices, questions, hours) and a `quiet` row a pattern fits (a kit section from `assets/sections` first). Scene rows (`bleed`, `display`, `object`, `screen`, `split`) get none: build them from the scene layer (`assets/scene`) and the exemplars (`assets/exemplars`). The hero is the one the plan dealt, never a library alternative. Build each on its row with `data-pattern="<id>"` on the `<section>`, to its printed recipe: its structure and proportions in the kit's tokens, your own content. To swap one, write `Pattern: <dealt> -> <other id> | <why>` in `.taste-skill/copy.md` and build that one: another library pattern, or a kit section from `assets/sections/manifest.json` of a form its row takes; the gate FAILs `pattern-missing` otherwise. Search the library with `node <skill>/scripts/library.mjs search --family sections --kind <kind> --needs pictures --q "<words>"`, then `show <id>`, `site <name>` or `norms --kind <kind>`.
   - **Motion.** Every page moves, quiet ones too: the hero entrance the plan dealt (the `entrance` line: `data-enter` with the dealt value, never another), a reveal on the sections that carry a beat, two at least and never one entrance on every block (`data-reveal="heading"` on the h2, which arrives the way the plan's `headings` line set on `<html data-heading-reveal>`; `stagger` or `up` on the content and on pictures, which motion.js gives the quiet fade the plan deals, `data-picture-reveal="fade"`). Beside the held stage the plan deals at most one scroll move, on the row where the story turns, and none when the held stage carries the turn; its `build` line names its kit attribute (a dealt move keeps that attribute's range). Every plan also deals **one big moment** (the `big moment` line): the story's turn (the `turn` line), a scene chosen by what the turn shows, else a kit section, else your own held stage. It stands on the turn's row (never the first section after the hero of a longer page, never the close); build it first, before the other sections after the hero; the gate's `motion-big` measures it with motion on (a stage held for a screen of scroll or more while 40% of the viewport changes inside it). A lively or loud page, or `--motion ask` when the brief asks for animation, scroll effects or “wow”, also takes one moment in another third of the page. Follow the named gradient or effect slot (`--effect ask` for a requested moving field); shader and WebGL stay on tech and gaming pages.
   - **Small details.** Entrances stay small; no drift, parallax or scale-in on a picture unless the plan's one motion idea is a picture move (then on its `data-move` element); the main actions `.m-roll` or `.m-fill`, a list of rows `.m-rows` (`motion.md`, Small details).

5. **Build.** Copy the kit into the page once at the start from the installed skill folder, never from a working copy of the skill repository. Copy `assets/starter.html` to `index.html`. In it set `<html lang data-type data-radius data-buttons data-density
   data-pictures data-motion>`, the metas, the head block (`system.md`, Head) and the nav class. Link directly unless several related destinations share a panel; copy only the
   `<section class="hero …" data-enter>` of the dealt `assets/layout/hero-<id>.html`, with the
   attributes and files the PLAN's hero line names (a group template's stylesheet comes with the
   palette command's links, its script after `layout.js`), and make every word and picture the client's; move the dealt close and footer out of their
   `<template>`s and delete the rest. Content sections are `main > section` with one `.wrap`, h2 first; a scene (`data-scene`) builds its own frame from the scene layer the starter loads (`scene.md`). The close (a final form or booking panel counts) and its ground are the last section of main; the footer follows with the name, links and legal line. Count hero and close.
   Read `references/craft.md` once before the first visual. A visual is not finished when it shows
   the idea; it is finished when its close-up passes the finish checklist there. Build the
   big piece first, then the experience with the big moment inside it, then the signature section (one job
   when they are the same), then the scenes in order. Open the exemplar of the dealt architecture or the nearest
   one in `assets/exemplars/` before you start: learn its scale, timing and finish, never its layout or words.

   - **Own sections:** `<section class="section own" id="…" data-own="<what it is>">`, styled in
     the one `<style id="own-css">` block with the kit's tokens only (spacing, type, colour,
     radius; no new font or colour); worked examples in `assets/own/`. Interaction is
     click, tap and keyboard: tabs, a toggle, a slider, a stepper, an accordion, a chart readout.
     Show the result of the visitor’s action with `data-m-progress`, `data-m-draw` or `data-m-count` (`motion.md`).
   - **Photo sections:** the kit's compositions and recipes (`sections-library.md`; `sec-photo-band` only on the one section after the hero the plan grants `data-bleed`), directed
     with `subskills/image-direction` when the page has six photographs or more.
   - **Kit parts** (UI fragments, diagram cards, effects, moments, scenes) are mounted exactly as
     their reference says, with every name, number and logo rewritten to the client's; run
     `node <skill>/scripts/icons.mjs scan index.html --out assets/icons --colour` last. A form is the starter's
     `booking-form` (`system.md`, Forms).
   - Credits: the one footer line from `photos.mjs credits`. The link card is `share.jpg` beside the page: the hero's tile copied in step 6, or a card from `tools/share.mjs` (also the favicon); copy it again after the last change, as the gate FAILs an `og:image` missing or older than the page [share-image].

6. **Check and look.** Only the skill's scripts, one headless Chrome each (WebGL on the CPU),
   one at a time in the foreground with a 10-minute timeout; never in the background, a windowed
   browser or a browser tool. `--profile <dir>` is a folder in the project's `.taste-skill` or the
   OS temp folder.

   ```bash
   node <skill>/scripts/copy-lint.mjs index.html --kind <kind> --category "<what is sold>"
   node <skill>/scripts/motion-lint.mjs index.html --kind <kind>
   node <skill>/scripts/shoot.mjs --url index.html --w 1440 --out shots/1440.png --profile <dir>
   cp shots/tiles/desktop-sec-01-a.jpg share.jpg   # the link card og:image names: the hero's tile
   node <skill>/scripts/shoot.mjs --url index.html --w 390 --out shots/390.png --profile <dir>
   node <skill>/scripts/gate.mjs index.html
   node <skill>/scripts/inspect.mjs index.html --round --profile <dir>
   ```

   **Look at the screenshots before the gate,** section by section, at both widths: is each
   section's form the one its content asks for; does every picture show what its heading says;
   where is the page empty or cramped? Fix that first; then the gate (`gate.md`). A gate run takes 2 to 4 minutes (9.5 at most): run it in the
   foreground with your shell's longest timeout (Claude Code's Bash tool: `timeout: 600000`) and wait
   for its `GATE:` line; a run moved to the background is read to that line, never started twice. Each `WARN` line it prints is one thing to fix or to name in the report (a few a page; notes for the report come on one line). Fix what it lists and run it again until its last line is `GATE: PASS`
   or `GATE: OPEN`, three gate rounds at most (in Claude Code it also runs when you finish). Between
   gate rounds use `consistency.mjs index.html --quick --widths 1440,390` for the part you changed, not the full
   run. Before the last gate round take the close look (below), run `node <skill>/scripts/perf.mjs index.html --profile <dir>` and
   shoot 1024 and 768 once.

   `GATE: SETUP`: arm what a browser can open (step 1) and run it again. `GATE: ERROR`: fix what
   it names (a gate round, like a FAIL). `GATE: OFF`: after any edit to a closed page run the gate
   again (one gate round; report its verdict; at `GATE: OPEN` stop fixing); never re-arm a closed build with `--start`. When the user tells you to stop or ship as
   it is, `gate.mjs --done "<what they said>"`. Never edit the kit's files or hide anything from
   the checker. A FAIL you judge false is waived in `.taste-skill/waivers.json` with its reason
   (`gate.md`), never fixed by gaming the check. Inside a scene, the big piece and the experience the gate judges breakage, not
   composition (`gate.md`, The composed licence): bleed, overlap and scale freely there; overflow, contrast, cut text
   and the house rules still hold. `experience-missing`, `big-missing` and picture-cover's first-screen FAIL take no waiver.

   **The close look.** When every check passes, the gate stops at `GATE: FAIL 1 (polish-missing:
   the polish step, not a round)`. Run `inspect.mjs index.html --round --profile <dir>`. Open
   `.taste-skill/inspect/visuals-1440.jpg`, `visuals-390.jpg` and `sections-1440.jpg`, then each
   crop it names (`d01.png` …) at full size with its hints in `inspect.md`, beside the finished half of its pair. Answer the finish questions under each visual
   (`craft-checklist.json`). Under **Changed** of that close-look round in `.taste-skill/polish.md`, write
   one line per visual you change: its id and what reads cheaper, in numbers (tones, shadows,
   share of the frame, rows, line weights), the signature section first. Change the page, run
   `inspect.mjs --round` again, look at the new crops, run `consistency.mjs index.html --quick --widths 1440,390`
   on what you changed and fix its FAILs, then the gate: a polish change that breaks a check uses one of the gate's rounds. Close-look rounds
   (`inspect.mjs --round`): two at least, a change listed under Changed before the last; a larger edit
   after the last asks for one more. The polish step is never a gate round and cannot be waived.

7. **Report** the `GATE:` line, waivers with reasons, open FAILs, kind, deal, the signature move, own sections, the polish rounds with their Changed lines and each ask’s location and gate state. Start “Client must supply” with missing addresses and each stand-in picture and its section. Include assumed facts, the form’s `.example` address and unverified items.

## Toolbox

A tool generates a small material in the page palette. Run `node <skill>/tools/<tool>.mjs --preset <name> --from index.html --out assets/<name>.css` and apply the exported class (`tools/lab.html` compares presets). At most three tools on a quiet page besides shadow. Generate a dealt show gradient in its named slot and keep the left text zone clear. A gradient takes its colours from the palette tokens, never a stock blue-violet, and never takes the place of a close's photographs.

## 3. What to read

Before the first page, in full: `studio.md`, `scene.md`, `compose.md`, `sections.md`, `layout-v4.md`,
`system.md`, `copy.md`, `story.md`. Then only what the page uses:

| For | Read | Kit |
|---|---|---|
| The page as scenes: roles, the experience, hand-overs, phones, measured on sixteen pages (read first) | `studio.md` | `assets/exemplars` |
| The scene layer: `data-scene` roles, heading roles, the eased scrub (`data-scrub`: pin, cover, leave), the ground between scenes | `scene.md` | `assets/scene` |
| The rhythm of your kind (study it, never copy it) | [layouts.md](references/layouts.md) | [Developer tool](assets/pages/software.html), [consumer app](assets/pages/app.html), [hardware](assets/pages/product.html), [place](assets/pages/place.html) |
| Composing a section from its content, the idea seeds, the worked examples | `compose.md` | `assets/own`, `library/ideas.json` |
| The page as a story: shapes, spine, handover devices | `story.md` | `library/stories.json` |
| The page's one picture idea (the plan's `picture` line, dealt first; software with its UI always takes the screen, every other idea only on its cue; a place, product or service never opens on type alone; the hero is a template that carries it large: photograph, ground, 3D piece, drawing, type poster or screen), its word budget, its one hard scale change and the wordmark; the gate's study checks (picture-cover FAILs a place, product, service or portfolio first screen under a picture for less than 45%; a dealt type idea's drawn word counts) | `picture-idea.md` | `scripts/picture-idea.mjs`, `scripts/study-checks.mjs` |
| How the page is built along the scroll (the plan's `architecture` line): pinned, sideways, zoom, index, long read. A skeleton shows the architecture only; its `data-ar-filler` parts are replaced by the dealt kit sections | `architecture.md` | `assets/architecture`, `scripts/architecture.mjs` |
| The plan by kind, the deal, compositions and recipes | `sections.md`, `sections-library.md` | `assets/starter.html` |
| A lively or loud page: its moves, limits and type | `expressive.md` | `assets/expressive` |
| The drawn wordmark (the name as outlines, one move of its own) and the few text treatments | `type-elements.md` | `assets/type`, `scripts/type.mjs` |
| Air, grounds, heroes, edges, type | `layout-v4.md` | `assets/system.css`, `assets/layout` |
| Tokens, nav, footer, forms, head tags | `system.md` | `assets/system.css`, `assets/system.js` |
| Copy, voice, registers, hero forms, tells | `copy.md`, `copy-voice.md`, `copy-registers.md`, `copy-moves.md`, `copy-tells.md` | `scripts/copy-lint.mjs` |
| Pictures and stand-ins | `photos.md` | `scripts/photos.mjs` |
| Finishing a drawn or built visual, the close look | `craft.md`, `craft-checklist.json` | `assets/craft`, `scripts/inspect.mjs` |
| A drawn picture larger than an icon: a scene, a map, a pattern from the mark, an object | `drawing.md` | `tools/draw.mjs list`, `scripts/svg-quality.mjs` |
| A product view: a phone screen or an app window | `mockups.md` | `assets/craft/pairs/phone-app.html`, `tools/device.mjs` |
| Generated materials and placement | `tools.md` | `tools/lab.html` |
| Content-led motion parts | `interactions.md` | `assets/motion/parts` |
| Motion floor, helpers, entrances | `motion.md` | `assets/motion` |
| The dealt moment or scene | `moments.md`, `scenes.md` | `assets/moments`, `assets/scenes` |
| Feature cards, UI fragments, diagram cards, real icons | `cards.md`, `diagrams.md`, `icons.md` | `assets/ui`, `assets/diagrams`, `scripts/icons.mjs` |
| A 3D piece (a product turning, a place flown over, a device apart), one per page | `three.md` | `assets/three`, `scripts/three-poster.mjs` |
| Grounds and effects (tech only) | `backgrounds.md`, `effects-usage.md`, `effects-creative.md`, `effects-objects.md` | `assets/backgrounds`, `assets/effects`, `assets/objects` |
| The page's one ground idea from the client (every kind) | `grounds.md` | `assets/grounds`, `scripts/ground.mjs` |
| A framework build | `frameworks.md` | |
| The gate, waivers, speed | `gate.md`, `perf.md` | `scripts/gate.mjs`, `scripts/perf.mjs` |

Sub-skills, each one small job, read only when the plan names it:

| Sub-skill | Makes |
|---|---|
| `subskills/illustrate` | the product, its output or a game's world drawn in one style, in code (drawn pages only) |
| `subskills/data-picture` | a chart, scale, comparison or timeline from believable data |
| `subskills/image-direction` | photographs with scale contrast, deliberate crops, overlap and type on a calm part |
| `subskills/brand-mark` | a logo mark, wordmark and favicon for a client with none |
| `subskills/mascot` | a brand character in a few poses, built from simple shapes |

## 4. Checklist

For your eyes first, then the gate (its check ids in brackets):

- **First screen:** identify the offer, show its subject at phone width and keep the action with its terms [subject-first, small-terms, hero-screen, fold-action, fold-cut].
- **Each ask lands at its named element** [brief-ask, ask-outcome]. Keep build notes in the handoff [builder-words].
- **Sections from their content:** two own sections from six sections up, one below six [own-count]. Check the family sequence [split-run, one-family]; no section holds a few
  words in an empty band; no content cut or hidden to fit [section-height, empty-area,
  still-wrong].
- **Scenes and the big piece:** the dealt big piece on its row at full size, the dealt experience
  built and held, three scenes or more after the hero where one thing fills most of the screen,
  boxed panels only in practical scenes [big-missing, experience-missing, scene-flat, boxed-flood].
- **Air and grounds:** 128px above and below each quiet or practical section at 1440 (about 256 between two); headings in two lines at most [section-air, empty-band].
- **A designed phone layout:** the h1 in two lines at 390 too; steps and rows reflow, never cut at the edge; one bar
  at the top, no dock, bottom bar or floating pill over the words [heading-lines, phone-cut, bar-covers].
- **Equal text edges,** with the page inside the viewport [container-edges, right-edge,
  spill, off-viewport].
- **Photo-led pages** take a picture to a screen edge after the hero and keep runs of boxed picture sections to two [boxed-run].
- **Pictures show their claim** (your eyes: heading says X, picture shows Y); every visual draws
  at every width; no explaining caption [visual-empty, no-visual, visual-caption]; no stand-in of
  the wrong subject.
- **Finished, not crude:** light, three tones, a contact shadow, the subject filling its frame,
  one large thing in a type-led hero; two polish rounds [flat-drawing, no-shadow, one-weight,
  small-in-frame, opaque-borders, no-scale-contrast, use-unstyled, polish-*].
- **Few lines:** rows apart by space or a quiet fill, no rule under the header; a rule only where it
  carries meaning (a table of four columns or more, one divider) [hairline-heavy].
- **Nothing ships broken:** no console error or failed file, every link lands, forms send or open
  an email draft with real fields and each error under its field [console-error,
  links, forms, form-fields].
- **Motion:** the entrance, reveals on the sections that carry a beat (two at least), one big moment (a scroll-driven moment at a range a visitor sees) and hover; at most two autoplaying elements, never two in view; a pause control on each loop over five seconds; reduced motion and no script show finished content [autoplay-many, entrance-heavy, reveal-heavy, hover-shift, loop-pause, hidden-content].
- **One system:** one button pair, one card style, one radius scale, one heading scale, text
  contrast [button-styles, card-family, heading-scale, text-contrast].
- **Story:** the h2s alone read in order; the thread comes back; the close answers the hero
  [copy-story, spine-drift, label-run, thread-lost, close-unanswered].
- **Copy:** the notes first; headings name things, buttons a verb and an object; assumed facts
  marked and none against the brief; no slop word or stock line [copy-notes, copy-headings,
  copy-buttons, assumed, copy-slop-word].
- **Keyboard and head:** every control named and reachable, the skip link first, alt on pictures,
  lang, title, description and share tags [a11y-name, skip-link, focus-visible, img-alt,
  page-meta].
- **Phones:** one column at 390, nothing past the screen at 320, every control 44px tall, the
  menu and the action bar work [off-viewport, collide, tap-size, menu-toggle].
- **Fast:** no FAIL row in `perf.mjs`.

## 5. Never

Slop bans hold on every page; style limits follow the temper.

- Rotating words, ground loops, scroll-jacking (taking the wheel away or changing its speed beyond the
  kit's smooth wheel; a pin is no scroll-jacking), a bounce, or content hidden until a script runs.
- A stand-in photograph of the wrong subject; stock passed off as the client's product, people or
  place; two drawing styles, or drawings beside photographs, on one page; a product page that never
  shows the product.
- A drawn look-alike of a real logo; invented reviews, quotes, customers or figures; an assumed
  fact that contradicts the brief; a fake success message.
- Monospace uppercase labels, any label above a heading (a need the page shows, such as chapters a reader navigates, goes in the heading's own type; `copy-tells.md`), check-icon lists, a row of big
  stat numbers as filler.
- Violet or lavender the page invents (a real logo or the client's own art keeps its colours).
- Reading text in a pixel, hand, blackletter or condensed face or in capitals; text on busy art
  without a plate; a turned paragraph or control; three turned things on a screen.
- Tilt, capitals, a heavy display weight, a third section ground or a game's frames on a quiet page; past
  its limit or without its source on a lively or loud one.
- Copying a reference site's code, copy, pictures or signature effect.
