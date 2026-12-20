# System

Use the kit's fonts, palette, spacing, radius and button families throughout. Use `layout-v4.md` for edges and air, `backgrounds.md` for grounds and `motion.md` for timings. For a content-shaped section, see `compose.md`.

## Base

- `*{box-sizing:border-box}`, `html,body{margin:0}` and `<meta name="viewport" content="width=device-width,
  initial-scale=1, viewport-fit=cover">` (without the reset the hero ends at 908 and `.wrap` at x 88).
- Spacing scale 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 (`--s-1` to `--s-10`) for every margin, gap
  and padding you write. One rhythm inside a section: heading to lead `--head-lead` (20px, 16 on a phone), lead to
  content `--head-gap` (56px, 48 on a phone), running text at most `--measure` (64ch); cards 24px apart (20). A kit
  section and your own sections take these tokens and the section air below, never numbers of their own.
- Let each section grow with its content. Keep cards aligned within a row.
- The skip link is the first child of the header's `.wrap`, as `starter.html` has it:
  `<a class="skip-link" href="#top">Skip to content</a>` (`main id="top"`), in the page's language.
  `.skip-link` keeps it out of the layout until the first Tab, then shows it over the logo, so it
  never pushes the logo off the left line [skip-link].
- `<html lang>` is the language the page is written in, from the brief, or its market when the
  brief does not say ("de" for a German page). Screen readers read in it and the headings hyphenate
  by it (`hyphens: auto` for words of 10 letters or more) [lang].

## Rhythm tokens

On `:root`, used everywhere (desktop / under 640px):

| Token | Value | Use |
|---|---|---|
| `--nav` | 72 / 56 | the fixed header |
| `--air-side` | 144 / 112 tablet / 88 phone | `--padt` and `--padb` of every section, after the hero too (open 173, compact 130 at 1440) |
| `--air-same` | 288 / 224 tablet / 176 phone | total gap on one ground: never shortened |
| `--air-thin` | 72 / 56 tablet / 48 phone | padding per side of `.section--thin` |
| `--head-lead` | 20 / 16 | heading to its lead (`.section-head` gap, an h2 followed by a p) |
| `--head-gap` | 56 / 48 | the heading block (heading and lead) to the content |
| `--measure` | 64ch | the longest line of running text (`.measure`, a section head's lead, FAQ answers) |
| `--container` | 1240 | the content column; `--gut` (80 / 48 tablet / 24 phone) is its least side margin: x 100 to 1340 at 1440 |
| `--hgap` | 48 / 40 (place 40 / 24) | the local hero gap, subject to `--hero-clearance` (122 / 74px) for the opening copy |
| `--hpadb` | 64 / 24 | the hero's bottom padding (plus `--bar`) |
| `--bar` | 0, or `calc(64px + env(safe-area-inset-bottom))` with `nav.actionbar` under 640 | added to the footer's bottom padding (the hero's only without script: the bar is never on the first screen), so the page's end clears it; content is never cut to hide behind the bar |

These air values are at regular density. The PLAN sets `data-density` on `html`. The kit scales the three distances by 1.2 (open), 1 or 0.9 (compact); a phone keeps 1. A closing footer ends with 64px plus `--bar`.

`.grid` has twelve columns and a 24px gap (12px on a phone). Section and header edges share `.wrap`.

## Type

Use the dealt pairing. **One calm scale, no giant words** (clean-1): the hero headline is the largest line on the page, up to about 7vw (100px at 1440); every section heading takes one size (the kit's h2, 56px at 1440, 1.5 to 3.5 times the body), two lines at most, quiet and practical sections too, and one statement size above it (3.5 to 5vw, 50 to 72px at 1440) on the one heading the plan's sections line marks (`(.h-statement)`), two lines at most, every other statement heading at the kit's h2 (clean-refs 8); beside a quiet hero (its headline 64px or less, not the name) the statement size is the headline's or under, never larger than the h1 (the plan's type use line says it, `heading-scale` FAILs an h2 over the h1). A display word of 9vw or more is no longer asked for: at most one a page, where the story turns on it. The gate WARNs `type-scale` when no line reaches 3.5vw or when two composed scenes or more set a heading over 7vw. At 1440/390 the headline is 84/40px (dealt 72 to 100 at 1440), the section heading 56/32px, the small heading and item title 20/18px at 500, and the lead 20/18px, never the body size. Body text is 17px at 1024 and up (16 on a phone), leading 1.55 (calm sites: 16 to 20px, 1.3 to 1.6); under 14px only notes and UI labels. Keep supporting paragraphs in secondary ink at 7–10:1 against their ground. Headings, prices and other decision terms take full ink. Every text role needs at least 4.5:1.

- The hero has one quieter level of small text at most (one supplied offer term by its action, or an optional dated service notice).
- Highlight by contrast, never by colour: no marker highlights or coloured bars behind words; colour
  inside a word once a page at most, never on a place.
- Sentence case everywhere; labels 13px at 500, never tracked capitals or small caps; italic only
  for quotes, attributions and contact lines. Curly quotes; a number never breaks from its unit
  (never "250 / W"); lines at most 64 characters (`.measure`, `--measure`). Nothing under 13px: notes, the legal
  line, dropdown heads, image text.
- Use one type size per role. An own section may use the page's one off-scale display word or numeral (`compose.md`; a numeral marked as a figure or in the signature section, never a heading). Keep text live and legible at 390.
- A lively or loud page (`expressive.md`) sets its dealt expressive face at that face's own weight, capitals on h1 and h2
  only in a face drawn for them, an h1 up to 7vw (100px at 1440) and one off-scale word; reading text keeps every rule above.

The centred proof and close deal uses `.section-head--center` on the heading or heading group. A close with a button may combine it with `.section-head--split`.

## Colour

- **The interface stays 90 to 95% neutral;** colour comes from the photographs, the product, the
  work and real logos. One near-black ink, often warm, never #000, for text, hairlines (12 to 15% of
  it), button borders, interface glyphs and a designed mark.
- Body copy, labels and tables inherit the neutral ink for their ground. Use full ink for quiet headings.
- **Real logos keep their own full colours** (house rule): a client's logo or a known product's icon (the
  Google Docs icon) from `icons.mjs` or the brand's press kit, never redrawn or tinted
  (`icons.md`). A fictional client's own mark is designed, not borrowed.
- **One accent at most,** from the client (its product, shopfront paint, tiles, a bag label): the
  primary button (the only filled accent), links, focus and at most one small mark. Use ink on rules, large type and repeated figures or icons. A dealt ink action keeps saturated colour off controls. Set `data-action="ink"` or `data-action="accent"` on the root as dealt. A quiet brand band uses the palette’s separate field. Use `--action` for buttons, links and focus. Check the label reaches 4.5:1 and the button 3:1 on its ground.
- **Grounds.** Any section can take its planned ground. Page inherits `--bg`. Add `.ground-surface`, `.ground-inverse` or `.ground-brand` directly to the section for tint, inverse or brand. The hero uses the page ground outside tech.
- **Panels on a dark ground** stand a clear step off it: 1.3:1 or more (the palette command derives `--p-surface` on a dark palette and `--p-inv-surface` so; the scene layer's practical panels take the same step), the body and muted text on them at AA or better (the tokens aim at 7:1). Never grey on grey: no panel a shade off the ground with grey text on it, no white card on a dark page.
- **The grade** (light or evening) is chosen once on load or by a click, never by scrolling; the dark
  evening grade is tech only.
- **Words on a photograph.** Choose the crop and check contrast at each width (`photos.md`).
- **Never violet or lavender:** a token whose OKLCH hue falls between about 270 and 330 degrees is
  turned to 255 (blue) or 345 (rose), whichever is nearer; a deal that returns violet is dealt again.

## Radius and buttons

- `<html data-radius>`: `sharp` 4/6/8, `soft` 8/12/16 (default), `round` 10/16/24. `--r-lg` cards
  and frames, `--r-md` panels, `--r-sm` controls, `--r-btn` buttons; software windows one radius
  (12 to 20) with a 1px line. Set the PLAN's `data-pictures="square|soft"` on html: every photograph square, or every one the same soft radius on all four corners (the shaped mask, `data-picture-mask`, is retired). Full-bleed grounds reach the edges.
- `.btn.btn--primary` and `.btn.btn--secondary`, 44px high (48 on a place, with
  `data-buttons="block"` and in the phone bar; the nav's button is the same `--btn-h`, never
  smaller), label 15px, 20px side padding, at most two in a `.btn-row`, full width on a phone.
  The look is dealt once on `<html data-buttons="solid|pill|tonal|arrow|block">`; the markup never
  changes. Exactly one filled button marks the main action in any view; every secondary takes one
  style; text links use `.link`. `.btn--xl` once, in the type close. Never a slanted, gradient,
  ghost or shadowed button, or a third style. Their hover and press: `motion.md`.
- Keep the main button text-only. An external link or download may carry one mark, once per page. At most two text links carry arrows.

## Nav

- `header.nav`: `position: fixed`, full width, `--nav` tall, opaque ground, no rule under it,
  `z-index: 10`, the same form at every scroll depth: no blur, shrink, shadow or floating pill. Its ground is the
  ground of the section under it (`system.js`), never a strip of another colour over a section; over a full-bleed hero
  it is clear and steps aside the moment the hero's words reach it (`heroes-a.js`). One line of links, six at most,
  and one action (clean-refs 10). Its button steps aside while the same action is on the screen in main (the same
  address or the same words: the hero's button, a close's link; `system.js` sets `data-twin-on`, hidden and inert),
  so one screen shows one action once (clean-9c; r25 Nordlicht f2: "Order the lamp" in the header and at the hero's
  foot; the gate's `twin-action` WARNs a pair at rest). A control in the bar (a menu button, an icon) fills from the
  bar's own ink (`color-mix(in oklab, currentColor 10%, transparent)`) or not at all, never from `--surface`: the bar
  takes the ground and ink of the section under it, and a surface it carries over can be the page's light one under a
  light ink (clean-9c; r25 Tracewell f2-5: nav-action-stays' menu button a white disc with its icon gone; `system.js`
  gives the bar a surface of its own ground, and the gate's `nav-blank` FAILs a control under 2:1 on its fill). Its `.wrap` puts the logo and main action on the page's edges. Sticky content belongs inside its own section (`compose.md`); the one page-level exception is the `chapter-nav` (Story parts).
- The dealt type is a class (`sections.md`): `nav` (nav-mega, nav-cards), `nav nav--centre`,
  `nav nav--split`; `nav--tone` puts the bar on the inverse ground (tech).
- Use the client's logo, the mark supplied by `brand-mark`, or the dealt `data-mark` and name. Repeat it in the footer.
- Four to six plain one-word nouns (ST-09; a place: Menu, Rooms, Workshop, Visit, About) at
  14px/500 on quiet pages, each on one line, each with its own anchor; a second action as a plain word only when the client has one
  (Sign in for an app with accounts, Gift cards for a shop that sells them); the main action as the
  one button. Link directly to each destination. A panel groups several related destinations with a label that predicts what opens.
  The current page: `aria-current="page"` on one word at most, a 2px bar under it.
- 640 to 1023: the bar keeps the primary button beside the 44x44 menu button, never a bar of only
  the logo and the menu. The menu button takes the secondary button's look.
- Under 640: the menu opens a full-screen sheet (56px rows, closes on any tap; a place adds the
  street and the week's hours at its foot). `nav.actionbar` (required on a place, optional
  elsewhere) is fixed at the foot, on the ground with a 1px top hairline: one 342x48 main action or
  two 165x48 buttons; `--bar` is then its height. It never covers a label or link. With the bar
  the nav's button moves into the sheet (system.css). system.js shows the bar only once the hero's
  main button has scrolled off the top, and hides it again while that button, or a link or button
  that does what one of the bar's does (the same address or the same words, such as the close's
  booking button or the footer's directions), or the form it links to, is on the screen, and while
  the visitor scrolls down (it comes back on the way up and at the page's end): it never rides over
  the text being read (the gate's bar-covers). The nav and hero may repeat their action. Keep a third copy off the same screen [action-repeat]. Hidden, it is off the screen and inert, so nothing in it takes the focus;
  it never hides while the focus is in it. The hero does not pad for it then. Without script the
  bar is simply always at the foot, over the page as it scrolls by; the hero and the footer pad for
  it, so it covers neither the first screen's button nor the page's end. Write it as the starter does, a child of `body` after the footer, and add no script of your own.

## Footer

The final section of main holds the closing action and any dealt band. Follow it with a footer containing the name, supplied links and the legal line. Use one row for a few destinations. Give a group a heading when it has at least three related links. A place links to its visit section for hours and directions. Keep legal and photograph credits together. Include social links only when the brief supplies the accounts.

Only the dealt large-wordmark option adds `data-wordmark="large"` to the footer. Use the supplied contact at 18–20px in `.footer-contact`. Put supplied sign-in, docs, status or app store routes in both navigation and footer. For a developer tool or software with a setup step and without those URLs, link the setup section as Quickstart in both; a consumer app links its download or store page, a service its booking.

## Cards, lists and forms

- `.card` as `cards.md` builds it; one height per row; never text in a box in a box. Open tiles
  (`.tile`) for rooms, models and people; `.rows` for menus, prices and specs (space between ordinary rows, rules for tabular data). `.faq` shows answers in full. Use `.faq--columns` for two columns on the page grid and `.faq.faq--fold` for a long set. For a composed accordion follow `compose.md` and `motion.md`.
- Opening hours that are the same every day are one sentence, never a week of tiles that each say Open (r26 Kalkhof:
  "filler"); hours that differ by day:
  `<dl class="hours">` of `dt`/`dd` pairs with `data-days="tue-sun"` or `data-days="sat,sun"` on each `dt` (the row's label; the `dd` takes none) and
  `data-tz="Europe/Berlin"` on the `dl.hours` itself (the venue's zone; system.js reads it only there): system.js marks today's row (weight 500) and
  fills `[data-open-now]` ("Open now, until 16:00"; "Closed, opens Tuesday at 7:30"); never
  `.is-today` by hand. Without `data-tz` the rows read as plain text, and the panel must read right
  without the script. Hours the brief does not give carry `data-assumed` on the `dl` and get no
  open-now line: system.js never fills it from them [open-now].
- Forms: the recipe below.
- A `[bracketed placeholder]` or "(sample)" tag left in visible text is outlined in red by
  system.js, as is a visual that fails to draw: fix both. `[data-placeholder]` (a stand-in such as
  an `.example` address) is outlined only while the checker runs (`html[data-check]`), never for a
  visitor; the finish gate fails a page that still holds one.
- On a phone the hours are a ruled list (days left, times right, one line each) and the footer has at
  most two columns; system.css does both, so never set a footer's spans for the phone yourself.

## Pictures, statements and compositions

- A split picture fills its row beside the text and takes its own ratio when stacked. See `layout-v4.md`.
- `.fact-line` styles one line under a picture. Add `.fact-line--beside` when it sits alongside. Content and length are in `copy.md`, house rule 1.
- Use `section.own[data-own]` for a composed section. Put its scoped rules in `<style id="own-css">` after the kit styles or link `own.css` there. See `compose.md` for the markup and interaction limits.
- A text moment rides on a heading. For a standalone main claim use `.section.statement.section--thin`.
- `.hero--peek` lets the dealt hero window cross the fold. `.hero-book` is the booking row, in the place the plan deals (the hero's foot or words column, `.book-after`, `.nav-book`, `.book-ride`). See `layout-v4.md`, The hero.
- Photo compositions and closes keep the markup in `sections-library.md`. `.btn--xl` fits the closing row.

## Story parts

For the page as a story (`story.md`); each is complete without script and reachable by keyboard.

- **`chapter-nav`:** `<nav class="chapter-nav" data-chapter-nav aria-label="Chapters"><div class="chapter-nav__bar"><div class="chapter-nav__in"><ol>` with one `<li><a href="#id"><span>1</span> Name</a></li>` per chapter, four to six, each Name the words of its chapter's h2 (or its section's `data-chapter`), as the first child of the first chapter's `.wrap`, before its h2. system.js pins it under the fixed nav from the first chapter to the last and marks the chapter on screen; under 640px it folds to one line "2 / 5 · Name" that opens the list. It is the one page-level exception to "nothing sticky outside its section", on `chapters` pages only.
- **`contents-row`:** `<nav class="contents-row" aria-label="On this page"><p>` holding up to five chapter links (`<a href="#id"><span>1</span> Name</a>`) under the hero's lead, in the order the page takes them.
- **`end-notes`:** a figure's source as `<sup class="note-mark"><a href="#note-1" id="ref-1">1</a></sup>`, the notes as `<ol class="end-notes">` above the footer, each `<li id="note-1">` ending in `<a class="note-back" href="#ref-1">Back to the text</a>`.
- **`.record`:** one named record (an id, a sum, a booking line) in one look in every built UI of the page (`--record-bg`, `--record-ink`, `--record-line`); `.record--quiet` without its fill. Name its fields once in the copy notes' Thread.

## Forms

Match controls and form fields with `data-choice="name"`. A `data-choice-set="name:value"` link selects its tab or field before the jump.


One recipe for every form (booking, enquiry, call request, newsletter); `starter.html` has it as
`booking-form`, system.js runs it. A booking system the brief names replaces the form with its link.

- **Where it sends:** `data-endpoint` holds the address of the client's form service when the
  brief gives one; system.js posts to it. Without one the form's `action` is a `mailto:` on
  `.example` (`hello@brand.example`, `copy.md`): a stand-in, listed in the report as the address
  the client must supply. Keep a message field and its submit group on separate full rows with `.field--full`. Keep the main action’s wording on submit and let it say that an email opens (“Email the booking”, “Book a table by email”, “Write to the studio”); no helper sentence under it.
- **Where it stands:** on the page ground, a booking or close form too (clean-9c; r25 Osteria f12-13: the booking form
  on a flat olive slab, "dim fields, tiny button, half a screen of dead green"): never on the brand colour or another
  coloured block. A field's edge is `--field-line` (the ground's ink at 36%: 2:1 or more on any ground) and its words
  the ground's ink; on a panel or a dark run its edge and words hold the same [form-slab, field-contrast].
- **Size:** fields 48px with labels at 14px and 16px text (on the phone too, so the browser never
  enlarges the page), tap targets 44px, six fields at most, one column under 640.
- **Labels you can see:** every field has a `<label for>` above it, in words that say what goes in
  ("Arrival", "Guests"). A placeholder is never the label, and an `aria-label` alone is not one
  [field-label].
- **The right field:** `type="email"` with `autocomplete="email"`, `type="tel"` only for a phone
  the brief asks to collect, `autocomplete="name"`, `inputmode="numeric"` for a count, text fields
  for dates on a page not in English. A visitor may paste into any field, and the button stays live
  until it is pressed [form-fields].
- **Errors under their fields:** checked on submit, never while typing. Each field that fails gets
  `aria-invalid="true"` and its reason in the `.field__error` under it, named by
  `aria-describedby`; the reason names the field and what to type ("Write an email address with an
  @"). The first field that failed takes the focus, and the status line says how many there are.
- **One status line:** `<p class="form__status" role="status" data-form-status>` under the button,
  read out as it changes: "Sending" after 300ms, then the confirmation or the failure. A failure
  keeps everything typed.
- **Success only after a real send:** `data-sent` shows only once `data-endpoint` answered. A
  mailto stand-in shows no success line, and no page script writes "Thank you" on submit
  [form-send]. Never a modal.
- **The button names the action:** with `data-endpoint` the button is the main action word for
  word ("Request a table"), and the sent line names what was sent in the button's own words ("Your
  table request is in. We reply within a day."). A mailto stand-in's button says the main action
  by email ("Request a table by email"), with no sent line and no line under the form.

## Access

The page works by keyboard and screen reader as it ships; consistency.mjs FAILs each of these.

- **Every control has a name:** a link, a button, a field, a tab, a toggle; an icon-only button gets
  `aria-label` in the page's language [a11y-name].
- **Pictures:** a content photograph has `alt` saying what it shows; a decorative one `alt=""`;
  a drawn mock `role="img"` with an `aria-label` [img-alt]. Put `role="img"` on the drawing inside a
  box, never on the box itself: the kit puts its pause button in the box, and a control inside a picture
  never reaches a screen reader [img-control].
- **Headings step down one level at a time** in `main` (h1, h2, h3); a footer's column heads are
  `h3` [heading-order].
- **Tab order is the reading order:** no `tabindex` above 0 [tabindex].
- **Focus shows at once:** the kit's ring (`:focus-visible`, 2px in `--action`, 3:1 on the
  ground) never animates; a page that removes it puts a change of the same strength in its place.
  A focused control is never hidden under the fixed header [focus-visible, focus-hidden].
- **The menu button says its state:** `aria-expanded` on `.nav__toggle`, which system.js flips
  [menu-toggle].

## Head

Every page's `<head>` holds, as `starter.html` has it:

- `<title>` "Name: what it is for whom or where" and a `meta description` of one sentence; never
  the same words [page-meta].
- `og:title`, `og:description`, `og:type` and `og:image`, with `twitter:card`
  `summary_large_image`. For a card and favicon from the page identity, run tools/share.mjs with its name, headline and mark. For a still of the page's own hero, copy the hero's tile from
  `shoot.mjs` (`tiles/desktop-sec-01-a.jpg`) beside the page as `share.jpg`, after the last change to the page (the gate FAILs an older one).
- `link rel="icon"`: the client's logo, else the dealt mark as `favicon.svg` (the mark's 24x24 path
  from `system.css` `.mark[data-mark]`, filled with `--p-ink`; for `initial` the letter on a
  rounded square in `--p-ink`).
- `meta name="theme-color"`: the page ground, `--p-bg` as `start.mjs` prints it.
- `link rel="canonical"` only with the client's domain; until then it stays a comment and the
  report lists it [share-meta].
- The one-line screen-height script after the entrance guard: it writes `--vh100` and the
  `vh-800`, `vh-720` and `vh-700` classes, which `system.css` and `layout.css` read in place of
  `svh` and height queries. Chrome and Brave on iOS resize the page while their toolbar hides on a
  scroll; without the script the hero grows and shrinks there. A page that does not start from the
  starter copies the line.

## Motion

Every page moves (house rule 5): the PLAN’s entrance, reveals on the sections that carry a beat (two at least, never one entrance on every block) and one big moment. Buttons, cards, links and pictures answer hover with motion; .98 on press and a visible focus ring. Timing and frame helpers are in `motion.md`.
