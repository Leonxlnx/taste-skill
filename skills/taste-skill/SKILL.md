---
name: design-taste-frontend
description: >-
  tasteskill 2.5.5, a frontend design skill. Builds clean, professional websites a good studio
  would sign: one sans family, calm generous spacing, few words with a real voice, the client's
  own thing (its photographs, product, app screen or place) shown at a sensible size in a clear
  grid, one motion idea that tells the story, and fast, smooth pages. Copy comes from a fact
  sheet, the frame is dealt so pages differ, and a finish gate checks the page in a real browser. Sub-skills for
  single jobs (mascot, illustration, logo mark, chart, photos). Use it whenever you build or design
  a landing page, company, product, shop, cafe, restaurant, hotel, studio, SaaS, AI,
  developer-tool or game site, as static HTML/CSS or in React, Next.js, Vue, Svelte, Astro or
  Tailwind, or when a page looks generic, templated or "AI-made".
hooks:
  Stop:
    - hooks:
        - type: command
          command: 'for f in ${CLAUDE_SKILL_DIR:+"$CLAUDE_SKILL_DIR/scripts/gate.mjs"} ${CLAUDE_PLUGIN_ROOT:+"$CLAUDE_PLUGIN_ROOT/scripts/gate.mjs" "$CLAUDE_PLUGIN_ROOT/skills/taste-skill/scripts/gate.mjs"} ${HOME:+"$HOME/.claude/skills/design-taste-frontend/scripts/gate.mjs" "$HOME/.agents/skills/design-taste-frontend/scripts/gate.mjs"} ${CLAUDE_PROJECT_DIR:+"$CLAUDE_PROJECT_DIR/.claude/skills/design-taste-frontend/scripts/gate.mjs" "$CLAUDE_PROJECT_DIR/.agents/skills/design-taste-frontend/scripts/gate.mjs"}; do if [ -f "$f" ]; then exec node "$f" --hook claude; fi; done; for d in .taste-skill */.taste-skill; do if [ -f "$d/build.json" ]; then echo "tasteskill gate: gate.mjs not found (CLAUDE_PLUGIN_ROOT=${CLAUDE_PLUGIN_ROOT-}); the build in $d is not checked" >&2; break; fi; done; exit 0'
          timeout: 600
---

# tasteskill 2.5.5

`<skill>` is this folder. Run its commands from the page's folder (Node 22+, Chrome, Edge or Chromium).

## What good looks like

A clean, professional page about the client's own thing: the visitor sees what is sold within five seconds, reads little, and finds the main action without looking for it. Rich is not loud.

- One sans family, as dealt (a serif only when the client asks for one: `start.mjs plan ... --serif`).
- Calm, generous spacing from the system tokens, one rhythm down the page: the hero, 4 to 6 sections and the close.
- Headlines of 2 to 7 words with a real voice; few words a section; the facts come from the brief.
- Pictures in the grid at steady ratios (`<figure data-ratio="4:5|3:2|16:9">`), edge to edge only in the hero and at most one more section (`data-bleed`).
- One motion idea, where the story turns; everything else a quiet fade.
- Fast and smooth: steady scrolling, no library the plan did not deal.
- No template parts: no cards or chips stuck on photographs, no giant faded wordmark in the footer, no FAQ, pricing or testimonials the brief gives no content for.

The plan deals the frame so two pages never come out alike. Build it as dealt; put your care into the words, the pictures and one signature section a visitor remembers.

## The run

0. **The stack.** An empty folder builds a static page: copy `<skill>/assets` to `assets` (from the installed skill folder) and build `index.html` from `assets/starter.html`. An existing project builds in its own stack with the starter's markup and classes and the kit in its public folder; read `frameworks.md` first (Next.js: a static export).

1. **The brief and the kind.** Write down the kind, what is sold, who buys it, the one main action (Book a table, Order a cake, Start a free trial; a place with neither: Get directions) and the real material (logo, screens, photographs, art, prices, address, hours). List every concrete thing the brief names: each lands on the page. Arm the gate before any page exists:

   ```bash
   node <skill>/scripts/gate.mjs --start index.html --kind <kind> --category "<what is sold>" --primary "<main action>"
   ```

   A framework build names its built page (`--start dist/index.html --root dist`) and rebuilds before every gate run.

   | The client | kind (`--page`) | `data-type`, page-type | site-kind | Leads with |
   |---|---|---|---|---|
   | App, SaaS, AI, developer tool, fintech | software | software | software | its own UI as live HTML, built large |
   | A game | gaming | software | gaming | its world: the client's art, else drawn in one style |
   | Hardware, a device | tech | product | tech | the product whole; no photograph: modelled in 3D |
   | Any other product or brand | product | product | other | the product itself |
   | People are hired: clinic, firm, agency, studio, trade | service | service | other | the work, the process, the price, who does it |
   | People come to it: cafe, restaurant, hotel, shop, gym | place | place | other | the place and what it serves, the visit, the booking |

   A maker that also opens its door is a place. Declare the kind on `<html data-type>`, `<meta name="page-type">` (the same value) and `<meta name="site-kind">`; a place adds `<meta name="page-kind" content="place">`.

2. **The copy notes, before the plan.** Copy the notes block of `references/copy.md` to `.taste-skill/copy.md` and fill it from the brief: the fact sheet (`Assumed:` for each working fact the brief leaves out), `Asks:` one line a request (`- Book a table -> #book : send`; `play`, `go`, `send`, `file` or `show`), the voice card, and `## Story` (`story.md`): `Shape:`, `Thread:`, `Turn: #<id> | <kind> | <what changes>` (after the plan add `| axis: <from> → <to>` from its `move` line: the page's one move, from a fact of the brief), `Bookend:` and the spine. The plan reads Shape and Turn.
   Sign-up, app, download, store or a named booking service: a link button (no address yet: `https://app.brand.example/signup` with `data-needs`). Enquiries, bookings, orders, newsletters: a short form whose button says the main action; no receiving address: an email draft (`action="mailto:..."`, "Book a table by email").

3. **Sections, idea and signature.** Plan the page from its content (`layouts.md` gives your kind's order, `compose.md` the method): the hero, 4 to 6 sections and the close; what the visitor must know before acting gets its own section high up. Save one row a section in `.taste-skill/sections.txt`, the hero first, named by its family (`#top | beat arrival | what is this | the name, the place, the way to book | family hero | width bleed | shows the house in its fields | client brief`), then the sections: `#rooms | beat stage | which room fits us | the three rooms with sizes and prices | thread: one room picked | ground page | family wide-product-view | width wide | shows the room schedule | client brief`. A plan without a `family hero` row is read with the hero added before its first row, and says so.
   Write `.taste-skill/idea.md` (`Kind:`, `Idea:` in one sentence, one line a row: `#<id> | form: <what you build> | motion: <how it moves>`) and run `node <skill>/scripts/idea-check.mjs`. A row it calls generic takes an alternative it prints (`Take: #<id> -> <id>`, or the id in the row), or keeps `Unlike: #<id> | <what makes yours unlike the common form>` in idea.md; at most a third stay generic. Run it after every change to the rows (the gate FAILs idea-missing and idea-generic).
   The signature: one line in copy.md, `Signature: #<id> | <what a visitor remembers> | <how it is made>`, usually the story's turn. Mark that section `data-signature` and `data-own`, and at least one more section of your own design `data-own` (one in all below six sections).

4. **The deal.**

   ```bash
   node <skill>/scripts/start.mjs plan --section-plan .taste-skill/sections.txt --page <kind> --trade <trade> --brief "<client words>" --has <material> --carry <what the notes hold> --action <action> --history .taste-skill/history.json
   ```

   It prints a short PLAN, one line a decision, and writes `.taste-skill/plan.json`, which the gate holds the page to. The same inputs again keep the deal; `--redeal` deals a new one; `--verbose` prints every reason and the alternatives and keeps the deal. Copy the PLAN into a comment at the top of `<body>`. Dealt ids (never a project's words) are kept in `<skill>/.taste-skill/recent.json` so pages differ (`--no-recent`: off).

   | Flag | What to pass |
   |---|---|
   | `--trade` | the trade: cafe, restaurant, hotel, clinic, agency, saas, devtool, game, hardware (or the brief's word) |
   | `--has` | material in hand: `photo`, `pictures:<n>`, `ui`, `views:<n>`, `film`, `object`, `setting`, `logo`, `logos:<n>`, `art`, `route`, `names:<n>` (a named list), `steps`, `questions`, `plans:<n>`, `periods:<n>`, `compare`, `command`, `form` |
   | `--carry` | what the copy notes hold: `words`, `list`, `photos`, `steps`, `figures` (a price alone is no figure) |
   | `--action` | `booking` (with `--booking stay\|table\|class`), `order`, `trial`, `visit`, `contact` (a service's intro call), `link` (a store, download or app: never a form) |
   | `--last-section form` | the page ends with its own form or booking panel (a close row after the form's row folds into it: nothing with words after a form but the footer) |
   | `--serif` | only when the client asks for a classic look or its logo is a serif |
   | `--story`, `--architecture`, `--hero <id>` | a story, held stage or hero you chose instead (say why: `Swap:` line for an architecture) |
   | `--motion ask`, `--effect ask` | only when the brief asks for animation, scroll effects or a moving ground |

   `photo` and `pictures:<n>` count verified stand-ins of the right subject on a place or service page, only the client's own photographs (named in `--brief`) on software and tech, and marked stand-ins of the same kind of goods on a product page (`photos.md`). `art` is the client's own artwork in hand, named in the brief, never art you will draw: files the client supplied, never a style the brief names (pixel art, line art). `--carry`: `photos` for photographs that carry the page: the client's own, or the verified stand-ins `--has photo` lists. A place or service without the client's photographs: find stand-ins first (`photos.mjs search`, then `fetch`) and pass their count as `pictures:<n>`; without it the hero is dealt without a photograph (the plan's `hero photo` line).

5. **Copy, then build.** Write every line of the page in copy.md first (`H1:`, `Lead:`, `H2:`, `Button:`, one line a part) and lint it: `node <skill>/scripts/copy-lint.mjs .taste-skill/copy.md`. A brand name it flags goes in `names.json` (`copy.md`).
   Then build `index.html` from `assets/starter.html`: the `<html>` attributes of the plan's attributes line, the metas, the head (`system.md`, Head), the palette and type from the `start.mjs css` command the plan prints (the client's own colours: `start.mjs brand`; a clash with its logo or photographs: `start.mjs swap-palette`). Copy only the hero `<section>` of the dealt `assets/layout/hero-<id>.html`; move the dealt close and footer out of their `<template>`s.
   Order: the big piece (`data-big`), the held stage from the architecture file the plan names (its `data-ar-track`; the skeleton's `data-ar-filler` parts become your content), the signature, then the other sections in order. Each section takes its `data-scene` role, heading class (`h-statement`, `h-quiet`, `h-display`; `scene.md`), ground and builder from its plan line: a kit section (`assets/sections/<id>.html`), a library pattern (`data-pattern="<id>"`, to its printed recipe) or the scene layer. A swap is a line in copy.md: `Pattern: <dealt> -> <other id> | <why>`, or `Swap:` for an architecture re-dealt with `--architecture <id>`.
   Own sections: `<section class="section own" data-own="<what it is>">`, styled in one `<style id="own-css">` with the kit's tokens only; click, tap and keyboard. Show the result of the visitor’s action with `data-m-progress`, `data-m-draw` or `data-m-count` (`motion.md`).
   Photographs through `photos.mjs` (`photos.md`), credited in one footer line from `photos.mjs credits`. Icons last: `node <skill>/scripts/icons.mjs scan index.html --out assets/icons --colour`. A sub-skill the plan's `sub` line names: `subskills/<name>/SKILL.md`.

6. **Check and look.** Only the skill's scripts, one at a time, in the foreground with a 10-minute timeout; `--profile <dir>` is a folder in `.taste-skill` or the OS temp folder.

   ```bash
   node <skill>/scripts/type.mjs check index.html
   node <skill>/scripts/shoot.mjs --url index.html --w 1440 --out shots/1440.png --profile <dir>
   cp shots/tiles/desktop-sec-01-a.jpg share.jpg   # the link card: the hero's tile, copied again after the last change
   node <skill>/scripts/shoot.mjs --url index.html --w 390 --out shots/390.png --profile <dir>
   node <skill>/scripts/gate.mjs index.html
   node <skill>/scripts/inspect.mjs index.html --round --profile <dir>
   ```

   **Look before the gate,** section by section at both widths: does each form fit its content, does every picture show what its heading says, where is the page empty or cramped? Fix that first.
   **The gate** takes 2 to 4 minutes (9.5 at most): wait for its `GATE:` line, never start it twice. Fix each FAIL; fix each WARN or name it in the report. Three gate rounds at most; between them `node <skill>/scripts/consistency.mjs index.html --quick --widths 1440,390` on what you changed. Before the last round run `node <skill>/scripts/perf.mjs index.html --profile <dir>` and shoot 1024 and 768 once. Done at `GATE: PASS` or `GATE: OPEN`.
   **The close look.** When every check passes the gate stops at `polish-missing`. Run `inspect.mjs --round`, open `.taste-skill/inspect/visuals-1440.jpg`, `visuals-390.jpg`, `sections-1440.jpg` and each crop it names beside its pair in `assets/craft/pairs/` (`craft.md`). Then open `strip-1440.jpg`, the whole page scrolled by the wheel with a numbered frame every half screen, and fix every frame that shows two beats at once, a stub of a picture or window from the section before, a picture over another picture, a strip of thumbnails or chips appearing from nowhere, or a headline cut by the screen's edge at rest. Under **Changed** in `.taste-skill/polish.md` write one line per visual you change (its id and what reads cheaper, in numbers) and per strip frame you fix (its number). Two close-look rounds at least; the polish step is never a gate round.
   A FAIL you judge false goes in `.taste-skill/waivers.json` (`gate.md`, Finish a round); `big-missing`, `experience-missing` and the first-screen picture-cover FAIL take no waiver. `GATE: SETUP`: arm the gate (step 1). `GATE: OFF`: an edit after the close needs one more run. When the user says stop or ship: `gate.mjs --done "<what they said>"`. Never edit the kit's files or hide anything from the checks.

7. **Report** the `GATE:` line, waivers, open FAILs, the deal, the signature, the own sections, the polish rounds with their Changed lines and where each ask landed. Start "Client must supply" with the missing addresses and each stand-in picture with its section; then the assumed facts, the form's `.example` address and anything unverified.

## House rules

1. **Short headlines, no labels.** An h1 or h2 is 2 to 7 words, one idea with rhythm (`copy.md`); the h1 two lines at most at every width (a one-line hero template keeps it on one line at 1440: the plan's hero size line gives its characters), an h2 two lines (three at 390). Nothing above a heading: no kicker, tag, number or short line; no monospace or capital labels.
2. **Everything renders, also without script,** at 1440, 1024, 768 and 390: no empty ground, nothing waits hidden, a counter shows its final number.
3. **The hero in one stack:** headline, lead, action and its terms together, 72 to 100svh; the main action early (where the plan's booking line puts it; a shop's order in the first three sections).
4. **Calm, even air.** Spacing from the system tokens (at 1440: 144px above and below a quiet or practical section, 56px from heading block to content; 88px at 390). Equal left and right text edges. Grey hairlines rarely: a table of four columns or more, one divider.
5. **One motion idea that tells the story** (`motion.md`): the held stage where the story turns, every change scrubbed by the scroll. It holds 2 to 4 screens with a new beat about every screen (3 or 4 beats), its picture in the grid (a held column of 6 or 7 of the 12 columns, at most 55% of the screen, or the product window at its own width), never edge to edge for the whole hold (a picture wider than 55% holds 1.5 screens at most); the big moment inside it changes half the screen over 1 to 3 screens of scroll. A pinned move or scene outside a held stage holds 1 to 3 screens (`motion.md`, How long a stage holds). Everything else stays quiet: the hero's dealt entrance, text rising 16px, pictures fading in; no parallax, drift or scale-in on a picture unless the plan deals that move (`data-move`). Reduced motion and touch: nothing pinned, everything in place.
6. **One picture language.** Photographs (the client's, or credited stand-ins of the right subject, rated 8 or more for the hero) or drawings in one style made in code, never both on one page; never a generated image. No caption that explains or labels a picture (a scene's own words over it are type only, `sc-caption`); one `.fact-line` of facts at most (name, place, size, year, price).
7. **Logos in their own colours, icons in one.** A real product's logo from `icons.mjs` with `data-logo`, never a drawn look-alike; every other icon in one colour, from one set, at one stroke width.
8. **Product screens look like the real app** (`mockups.md`): about 45 words on a phone screen, 110 in a window, icons in one colour, a thin frame or none, nothing floating around the device, no glow, one small "Example" on the first window only. At 1440 a hero window at least 880 × 480px, a phone as the view at least 300 × 600px, its screen filled.
9. **Addresses and contacts:** street and district only (no house number, postcode or coordinates), no register or VAT number, no phone in a real format, contacts on `.example`.
10. **Few words, all true.** Hero 32 words (headline, lead, terms), lead 18, card 18, a section 40 running words beside its heading (forms, menus, prices and answers do not count), the page as the plan's words line says (650 at most, software 800). Nothing invented but the plain facts a page needs, each marked `data-assumed`; never reviews, quotes, customers, awards or result figures; a price the brief does not give is `<span data-price="to-fill">€ –</span>` and goes under "Client must supply".

## Where to look

Read a reference when the step needs it, not before. The scripts' sources are not references: every check prints what it measured and how to fix it, and `gate.md` explains each id; read a script only when a message is unclear, and say so in your report.

| When you need | Read |
|---|---|
| headlines, voice, the copy notes, button and form words | `copy.md` (then `copy-voice.md`, `copy-tells.md`) |
| the story: shapes, thread, turn, spine | `story.md` |
| your kind's section order; composing a section from its content | `layouts.md`, `compose.md`, `assets/own` |
| tokens, spacing, type, nav, footer, forms, head tags | `system.md`, `assets/system.css` |
| scene roles, heading classes, grounds, the scrub | `scene.md`, `assets/scene` |
| the held stage the plan's architecture line names | `architecture.md`, `assets/architecture` |
| motion: the quiet fade, the held stage, reduced motion | `motion.md` |
| photographs: search, stand-ins, ratios, credits | `photos.md`, `scripts/photos.mjs` |
| a product screen or app window | `mockups.md`, `craft.md` (Product views) |
| finishing a drawn or built visual, the close look | `craft.md`, `assets/craft/pairs` |
| a made ground the plan's picture or colour line names | `grounds.md`, `scripts/ground.mjs` |
| a drawn picture or map; a 3D piece the plan deals | `drawing.md`; `three.md` |
| the wordmark or a text treatment | `type-elements.md`, `scripts/type.mjs` |
| a lively or loud page (the plan's temper) | `expressive.md` |
| a gate finding, waivers, what the gate leaves to you | `gate.md` |
| speed and smooth scrolling | `perf.md` |
| a kit section by its content | `node <skill>/scripts/library.mjs blocks --type section --q "<words>"`, `assets/sections/manifest.json` |
| a library pattern | `node <skill>/scripts/library.mjs search --family sections --kind <kind> --q "<words>"`, then `show <id>` |
| finished pages, for scale and timing (never their layout or words) | `assets/exemplars` |

## Never

- Purple or violet the page invents, a beige ground under a mustard accent, a neon accent (a glowing mint, lime or magenta) or a cool one beside warm photographs on a calm page, the brand colour under more than one section of it, glowing orbs, shockwave rings, decorative particles, long thin decorative lines.
- 01/02/03 counters, a row of big numbers as filler, check-icon lists, em dashes or stock lines in copy (`copy-tells.md`).
- Rotating words, background loops, a bounce, scroll-jacking (a pin is not), content hidden until a script runs.
- A stand-in photograph of the wrong subject, stock passed off as the client's own, a fake success message.
- Reading text in a pixel, hand or condensed face or in capitals; text on a busy picture without a plate.
- Copying a reference site's code, words, pictures or signature effect.
