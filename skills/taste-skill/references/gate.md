# The finish gate

Arm the build before writing the page. A framework can name its running local URL or a built HTML file with `--root dist`.

```sh
node <skill>/scripts/gate.mjs --start index.html --kind service --category "interior design" --primary "Book an introduction"
node <skill>/scripts/gate.mjs index.html
```

The gate checks 1440 and 390 px, with a 320 px overflow and controls probe. It runs consistency, layout, copy and motion checks, reads the last performance result, and records the findings in `.taste-skill/gate.json`. A stale performance failure asks for a new measurement.

A run takes 2 to 4 minutes on a CPU Chrome (9.5 at most) and prints a `gate: [<s> s]` line as each check starts and ends, and every 30 seconds while one runs. Run it in the foreground with a 10-minute timeout (Claude Code's Bash tool: `timeout: 600000`), never in the background, and read it to its `GATE:` line. The Stop hook prints only its decision.

Only a local page or dev server is checked, but headless Chrome then loads what that page references: its fonts, its pictures and any script from a CDN (a classic scene loads GSAP from jsDelivr). In Claude Code the gate also runs as the Stop hook when you finish; it does so only in a folder where a build is armed (`--start`, or `start.mjs deal` and `plan`), and anywhere else it starts nothing and writes nothing. The hook always runs the gate from the skill's own folder; no project file names code for it to run.

## What the gate holds

- `deal-drift` reads the 2.5.4 `.taste-skill/plan.json` first and names it with the deal's time and seed. A second `start.mjs plan` with the same inputs keeps that deal; `--redeal` or other inputs replace it, so build the PLAN printed last. Build the dealt frame and mount the listed moments and scene. One moment can be the whole deal. An explicit replacement goes on the moments line as `new-id (re-dealt for old-id)`. Pages with an older plan use their history and plan comment. Compositions are suggestions for content. A different density warns.
- `brief-ask` checks the target in each `- ask -> #id : outcome` line. A legacy `none: reason` line keeps its warning.
- `ask-outcome` passes `works` and `needs-address`. A reserved `.example` destination names its missing address in `data-needs` and under “Client must supply”. A draft or missing material reports `preview: needs …` (WARN). A misleading action reports `pretends` (FAIL). A map search for the supplied district works with an area label. Door directions need the street.
- `footer-thin` warns on a footer heading over fewer than three links. `heading-pair` warns when a section heading sits directly above a second heading-size line.
- Visible build notes fail `builder-words`. Keep a draft form’s action label and put one email handoff sentence below it.
- `section-air` measures content to content. The minimum is 72 px on desktop and 56 px on a phone. `empty-band` catches continuous empty ground over 280 or 200 px respectively, and holes occupying a third of a section. Density scales the pixel limits.
- Composed sections keep the same wrap, overflow, visibility, focus, contrast and reduced-motion checks. `own-count` warns below two composed sections on a page of six sections or more, or one on a shorter page. `still-wrong` reads the page without scripts and checks hidden content and counter targets. `own-timer` catches detectable automatic advances without a pause button.
- A picture may be a photograph, drawing, chart or live interface. Give a picture at most one `.fact-line` of up to 60 characters naming the work, place, size, year or price. Explaining the picture fails.
- A text moment can use a content h2 or closing heading. A peek hero can extend past the fold when its window fills at least 44% of the first screen, never under 300 px (396 px at 1440×900, 338 px at 1024×768), or 300 px on a phone. Keep the next section below the fold and the heading readable.
- `signature-notes` fails while `.taste-skill/copy.md` has no `Signature:` line (the section, what a visitor will remember, how it is made; no `<placeholder>` left); `signature-unmarked` while no section carries `data-signature`.
- The crude kinds of `craft.md` warn at 1440 (`scripts/craft-checks.mjs`): `flat-drawing` (a drawing over 200 px in under eight colours, no gradient, no filter), `no-shadow` (a drawn object standing in its frame with no contact shadow), `one-weight` (over 20 strokes, one width), `small-in-frame` (drawn content under 35% of its frame, the share `view-thin` holds a product view to), `opaque-borders` (opaque grey hairlines in a product view), `no-scale-contrast` (a type-only hero or a statement whose largest text is under four times its smallest) and `use-unstyled` (an svg `<use>` coloured only by a descendant selector). Icons, marks, charts, maps and a drawing marked `data-style="line"` are left alone.
- The owner's rules, measured in the browser (`scripts/rule-checks.mjs`, each FAIL):
  - `heading-lines`: the h1 and every section h2 on 2 lines at most at 1440, 1024 and 768, and 3 at 390, counted from the rendered line boxes. The message names the width, the line count and the words to cut to. A dealt width that forces a third line is the kit's fault: say so in the report. Copy-lint warns on an h1 or h2 over 8 words and fails one over 11 (`copy-heading-words`).
  - `too-much-text`: running words a section 60, a paragraph 40, a lead 22, the hero 32 (headline, lead and terms), the page 650 (800 on software). Product UI in a window, forms, tables, menus and price lists (`[data-list]`, `dl`, `table` and the kit's `.rows`, `.menu-card`, `.hours` and fact rows), FAQ answers (`details`), the footer and legal lines are not running text; mark a list of your own `data-list`. Copy-lint holds the draft in `.taste-skill/copy.md` to the same budgets (`copy-budget`).
  - `cramped`: at 1440 a content section's padding, read from its boxes, is 104px or more top and bottom (64 at 390) unless it carries `.section--compact`; two neighbours on one ground share the air between their contents, twice that. The heading block sits 40px or more above its content (28 at 390), cards in one row stand 20px or more apart, and text keeps 16px from a picture's or a window's edge.
  - `picture-mix`: a page with photographs shows no drawn illustration (an svg over 120 × 120 that is no icon, logo, chart, map, diagram or product window, or anything marked `data-drawn`). Choose one picture language.
  - `motion-missing`, with motion allowed: 3 hero parts or more move in the first 1.5 s; 80% of the content sections reveal as they are scrolled to; two scroll-driven moments or more (a part whose transform follows the scroll there and back, or a held stage whose content changes); every button and card has a hover transition; under reduced motion every part ends visible. It is measured, never read from class names (`references/motion.md`, `assets/sections/`).
- A missing dealt moment fails `deal-drift`. The gate promotes a `photo-repeat` warning to a failure. Broken resources, console errors, clipped content, missing controls and edited kit files still block.

## The polish step

Once every other check passes (not on `--quick`), the gate reads `.taste-skill/polish.md`, which `inspect.mjs --round` writes: `polish-missing` (no round), `polish-once` (one round; no round before the last lists a change under **Changed**; or the page did not change after the round that lists them), `polish-stale` (the page changed after the last round by more than small edits: other sections, or over 5% or 80 of its own lines). It prints what to run and what to open, is never a round, is never waived and never closes the build: `GATE: FAIL 1 (<id>: the polish step, not a round)`. `gate.mjs --fingerprint [page] [--root ..]` prints the page's fingerprint as the next run computes it and writes nothing; `inspect.mjs --round` stores it, and on a page whose fingerprint is the last round's it adds no round and says so.

## Finish a round

Fix the named element and run the gate again. `--quick` checks progress without spending a round. An unchanged page reuses its result. Edits to the copy notes or plan trigger a fresh check. A checker error is reported separately from a page failure.

Waive a false positive in `.taste-skill/waivers.json` with its exact check ID, target from the report and a specific reason. One entry covers every eligible finding matching its check and target. A passing round closes the build. The normal limit is three rounds. At the limit the gate says `GATE: OPEN` and stop fixing; the open findings go in the report. One rule for a closed build (PASS or OPEN): any later edit is checked once by the next run, one round whose verdict is the one to report; it gives no rounds back. Use `--start --new` for a new build and `--done "reason"` to record an intentional stop.
