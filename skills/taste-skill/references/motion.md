# Motion

Every page moves, quiet pages too, and every page has one big moment. Of 93 professional sites studied in December, 52 have a big animation (studios, apps and AI products nearly all; a coffee shop or a food shop seldom), and only 28 have a second scroll moment beyond the header, a marquee or a loop: good sites do one moment fully. Their reveals are small: 800ms, 14px of travel and 78ms apart at the median, and 36 reveal by fades alone. 46 animate text: line masks 14, rotating words 12, counters 10, marquee text 10, letters 8, typed text 6, words lit by the scroll 4. The motion is calm and finished: it shows how the page is built, then one moment is worth remembering.

## The floor: every section

- **Hero entrance.** Dealt from a deck, never chosen: the plan's `entrance` line names one `data-enter` value and the page carries exactly that one (the gate's deal-drift checks it). Of 236 studied heroes 45 have no entrance at all, 59 fade or rise plainly, 39 set their words or letters, 11 open or settle the picture, and 4 raise the headline from line masks, so the line masks are dealt rarely. Every dealt entrance moves the picture or window and the words: the picture settles from 1.05 as it fades in (a product window slides up 40px into place; aperture opens it from its middle, unveil uncovers it from its lower edge), and the headline rises, word by word or line by line. It starts with the picture, takes every visible part of the hero along and is in by about 900ms on the page's curve, never a bounce (the load sequence: picture, headline, the rest in reading order, the last part starting by 300ms); reduced motion, no script and a still show the finished hero. `still` and `fade` are no longer dealt (a 0.5s fade or a hero standing still is not seen): a hero that is a scene keeps `still`, its own load motion being the entrance.
- **A reveal on the sections that carry a beat.** About a third to a half of the content sections, two at least beside the hero's entrance (an entrance, a scroll detail or the big moment counts); the others sit still. The studied pages reveal about a third of their sections; ours revealed all, and one entrance on every block reads as a template: the gate FAILs fewer than two sections that move (motion-missing) and WARNs one entrance on more than 70% of them (motion-same: say why in the report when the page keeps it). The content staggers, pictures take the larger reveal below, and the headings arrive one way a page: the plan's `headings` line deals it (a fade-up of 14px, word by word, a blur that sharpens, line masks, or headings that stand while the content moves), you write it once as `<html data-heading-reveal="…">` and `data-reveal="heading"` on every section heading. Line masks on every heading were on 88% of the built pages and are on 14% of the studied sites; they are dealt to about one page in nine.
- **Pictures appear quietly.** Every picture and product window that reveals fades in with a short rise: opacity 0 to 1 and 14px of travel, 600ms, once, on an ease-out. No clip, no scale, no parallax: a picture never moves on scroll unless the plan's one motion idea is a picture move. motion.js does it: write `data-reveal="up"` on the picture frame or window, or `stagger` on a row of them, and it tells a picture (an img, video, canvas or drawn screen `[data-ui]`, or a block one of them fills) from text; text keeps its own rise (16px). The default needs no attribute (`<html data-picture-reveal="fade">` says the same). The larger reveals stay, by name only: `data-reveal="clip"` or `"scale"`, `data-scroll="parallax"` or `"drift"` and a scene's `.sc-depth` play only on an element marked `data-move` (the plan's dealt move) or inside one; a kit section that still carries them shows its picture with the quiet fade and holds it still. (`<html data-picture-reveal="rise | clip">` keeps the older page-wide reveals for a page that names them.)
- **Hover** on buttons, cards and links, in colour and fill: a button changes its fill, a linked card its border and heading, a text link draws its line, an arrow moves. Of 236 studied sites 135 answer in colour or fill and 24 lift anything, so nothing lifts unless the plan's `hover layer` line deals `<html data-hovers="lift">` (linked cards rise 4px, about one page in five). A button never lifts. A picture grows in its frame only where the picture is the link.
- **Further scroll moves are optional.** The plan offers two or three for its rows; build one where it suits the content, at a range a visitor sees (about 80px of travel or .15 of scale; a picture that scales from .93 does not count): a pinned picture sequence, a horizontal pan, a sticky stack, parallax, a grow, a display line scrub, a split headline gap, a colour wipe or a counter. The big moment comes first and is done fully. Shader and WebGL stay on tech and gaming pages.

One grammar a page: the entrance and every reveal take the one dealt curve and the one heading reveal, every picture the quiet fade, and they share one direction: up, or opened in place by the hero's entrance; nothing enters from the side or spins. They are quiet so the turn is seen.

Reveal timing (the studied sites' median: 800ms, 14px, 78ms apart; the hero entrance 950ms, the middle half 525 to 1950ms): the hero entrance is in by about 900ms; a reveal takes 600 to 900ms on the page's curve (a picture's quiet fade 600ms), stagger 60 to 90ms, travel 16px for text and 14px for a picture, and what arrives on a screen together is at most 240ms apart in all, so nothing waits invisible. The curve is dealt once a page (the plan's `curve` line, `<html data-curve="out | soft | ease">`: `cubic-bezier(.16,1,.3,1)`, `(.22,1,.36,1)` or the plain `(.25,.1,.25,1)`) and the kit sets `--m-out-ease` from it. One move on one element: no `data-reveal` inside a block that itself carries `up` or `stagger` (the travel adds up), and none on an element with a `data-scroll`. Never a bounce. Transform, clip and opacity only. This timing is for reveals. A dealt move keeps the range of its attribute, and the big moment its own.

## The opening: one move on the subject at the top

11 of 14 admired sites move the hero's own picture within the first two screens (median 1.5 screens, 3 to 5 beats); the plan deals an opening on about half the pages (its `opening` line), by the kind and what the client has. A page with an opening keeps at most one held stage after it (2 to 4 screens, as now) and no other pinned piece; a page without one keeps the held stage as its one moment.

- **`shrink-into-intro`** (Vineyard, PDA; place, hotel, studio): the full-screen photograph shrinks to the intro's picture (about half the width) over 1.5 screens, 3 to 5 photographs crossing every 0.3 screen for a place, one for a studio; the intro's words come in beside it once it has landed (0.85).
- **`camera-push`** (Mercury, ERA; software, product, place): the picture goes in about its subject 1 to 1.6-2 over 1.5 screens; the next chapter (the room, the product's view) shows in the subject's own opening (the door, the screen) from 0.45 and that opening grows about its middle until it covers the stage by 0.95; its words come after.
- **`reel-from-words`** (Exo Ape, Rejouice; studio, venue): the work at a quarter size between two words of the headline opens to the whole screen over 1.5 screens; the words part ahead of its edges, never overlapped, and leave at the screen's edges; it plays at that size.
- **`sheet-rises`** (Tengile, Terminal, White Desert; place, hotel, product): the picture holds while the next section rises over it, 1 to 1.6 screens, its top edge straight with a notch, or the subject's own line; a fog of its ground only where that ground is close in tone to the sky.
- **`object-assembles`** (Otto, Rivian; a physical product whose parts the brief names): after the hero, the product's own photograph lies in its parts (the same cut-out picture cut by polygons) and comes together a part a beat, 4 to 6 beats of 0.7 screen with one word a beat; the stage is never bare, and never a drawing beside the photograph.

Lay it on the dealt hero: `data-opening="<id>"` on the hero section, `data-op-next` on the section after it, the marks its skeleton shows (`assets/openings/<id>.html`, a demo beside each in `demo/`); link `openings.css`, load `openings.js` with defer. One scroll listener writes `--op-p`; the hero is held at the top, the first screen reads complete before any scroll, and the hero's words are gone by 0.3 screen, before the picture or an edge reaches them. Under 768px, with reduced motion, without script and in a still the hero and the next section stand as a plain stack, each picture in its place. The hero rule still holds: display sizes only for a name or four words.

## The peak: one big moment a page

Reveals show how a page is built; nobody remembers them. Every page, a quiet one too, has **one big moment: a held or scrubbed stage that changes at least half the screen over 1 to 3 screens of scroll (one screen for a scene of one gesture, 1.5 to 3 for one of steps or chapters: the hold its `meta.json` gives), built from the dealt scene or kit section, finished to the bar of the studied sites.**

- **The story's turn.** The big moment shows the beat where the client's offer changes something (`story.md`, The turn): a cancelled slot filled from the waitlist, a letter carried round the islands, clay becoming a glazed bowl, with the client's own content. It is the signature. Effects that only show themselves are held (`scenes.md`, Held).
- **Dealt, never invented from nothing.** The plan's `big moment` line names it: a scene from `assets/scenes` (`scenes.md`) chosen by what the turn shows, or, where none shows it, a kit section that holds its stage (`sec-pinned-giant-word-sequence`, `sec-pinned-stacking-sheets-safe-area-frames`, `sec-split-title-closing-on-growing-media`), or your own held stage on the turn's row. Copy it and put the page's own words and pictures in.
- **Kept whole.** Its pin, its sizes and its range stay as the file has them. A giant word stays giant; a scene set to one screen passes in under a second of wheel, so the page's one scene may hold up to 3 screens.
- **Type or an object, lit in place.** The peak is a line of type or the object itself (a 96px line, a dish built layer by layer, the product turning); an interface element is never blown up into a slab. Where one part of a window carries the turn (the slow span, the busy hour, the empty slot), light it where it sits: the part in the accent, the rest dimmed, its number beside it, the window at its own size. Every word stays whole at every beat: the gate's `stage-cut` FAILs text cut by its box or the screen's edge inside a held stage (r22 Tracewell: the slow bar swelled into a screen-sized slab and cut "1.62 s" and its SQL at the left).
- **On the turn.** It stands on the row the plan names, the turn's row where it may: a content section with a section before it, never the first section after the hero on a page with three content sections or more, never the close. No pattern or other move is dealt to its row. Build it first, before the other sections after the hero.
- **The signature moves big too.** When the page's signature (`data-signature`, SKILL.md) moves, what moves covers at least a third of the screen's area or height at 1440: a card that travels across the whole window, a picture that opens to the width. A 120px card moving inside a 1280px window is not seen.
- **One.** A second set piece (a moment, on a lively or loud page) stands in another third of the page with a plain section between. Everything else on the page is the floor.
- **Measured.** The gate's `motion-big` walks the page with motion on and FAILs a page with no stage held for a screen of scroll or more while at least 40% of the viewport changes inside it (on the pixels: a sticky picture a fifth of the screen wide does not count). The close look films it: `inspect.mjs` puts six frames across every held stage on `moments-1440.jpg`. Look at the strip before you call the page done.
- **Still correct at rest.** Reduced motion, no script and a still show its finished composition, complete and in reading order.

### How long a stage holds

Two holds, one rule: a held screen always has something new, and the length follows what it holds.

- **A pinned move or scene** (one gesture, one set of steps: the big moment, a dealt pin-sequence or colour-turn move, a kit section that pins) holds 1 to 3 screens of scroll: one screen for one gesture, a screen a step at most.
- **The dealt architecture's held stage** (its `data-ar-track`) and the big piece's track hold 2 to 4 screens, with a new beat (a step, a state, a view: the held picture changes and its words with it) about every screen: 3 or 4 beats. The held picture stands in the grid, a held column of 6 or 7 of the 12 columns (at most 55% of the screen) or the product window at its own width, never edge to edge for the whole hold: a picture wider than 55% holds 1.5 screens at most. The big moment inside it is a stretch of those screens, never extra on top.
- Nothing holds past 4 screens, and no held screen passes without a new beat. One held stage a page: with an architecture that holds, no other move pins.
- The gate's `motion-hold` reads the same (`gate.md`).

The five held moves of the calm sites (`architecture.md`), each with its numbers:

- **held-column**: a picture in 7 of the 12 columns (about 50% wide, at most 80% of the screen's height) held about 2 screens; three items of about 0.8 screen pass beside it, the picture changing with each (a 500ms fade).
- **indexed-build**: one screen held for 2.5 of a 3.5-screen section; a numbered list of four or five steps lights a step every 0.6 screen while the object at 40 to 50% of the width takes a layer (600ms, a 24px rise).
- **backdrop-statements**: up to five photographs over the whole screen behind the opening, one a screen, each fading in over 600ms as its screen arrives; one statement of at most three lines, about 48px, bottom left.
- **chapter-half**: the left half held 2 to 3 screens, a chapter a screen; the panel takes the next chapter's photograph (600ms) a third of a screen before its words arrive; a tone, where a chapter has no photograph, is one tone of the page's palette.
- **growing-line**: one short 2px line drawn by the scroll over the first screen, from the hero to the first real sentence at the top of the next section; it holds nothing and never leaves a screen empty.

## The attributes

Load `assets/motion/motion.css` after the component styles and `motion.js` as a module after `system.js`. Keep the starter's early `m-enter` mark for the hero. The finished sections in `assets/sections/` use all of these; start from one of them.

| Attribute | On | What happens |
|---|---|---|
| `data-enter="rise"` | the `.hero` | The picture settles from 1.05 as it fades in (a product window slides up 40px into place); the headline rises 28px and each block after it 20px, 60ms apart. 1000ms. |
| `data-enter="words"` | the `.hero` | The picture moves as in `rise`; the headline arrives word by word; the lead and actions follow. |
| `data-enter="settle"` | the `.hero`, picture beside the type | The picture (`[data-enter-media]`) settles from 1.06 as it fades in over 1000ms, the largest move; the headline rises under it. |
| `data-enter="aperture"` | the `.hero`, picture beside the type | The picture opens from a rounded window in its middle out past its edges while it settles from 1.05; the headline rises. |
| `data-enter="unveil"` | the `.hero`, with a picture | The picture is uncovered from its lower edge up while it settles from 1.05; the headline rises line by line, 90ms apart. 1000ms. A picture with a shape of its own (an arch, a mask) settles instead. |
| `data-enter="product-at-work"` | a `.hero` with a product window | The window slides up 40px into place as the headline rises, and two to four parts marked `data-enter-step` inside the window land one after another once it stands. |
| `data-enter="stagger"` | the `.hero` | The picture moves as in `rise`; the headline lines rise from masks, 80ms apart, then each block after the h1 (lead, actions, a booking bar, a form). |
| `data-enter="still"`, `"fade"` | the `.hero` | Not dealt. `still`: no entrance, for a hero that is a scene (its load motion is the entrance). `fade`: every part fades in together, 600ms, the picture settling from 1.04, for an older page. |
| `data-enter-whole` | the hero's `h1` | The headline enters as one piece whatever entrance is dealt: `words`, `stagger` and a loud page's `set-type` and `line-blocks` never split it into words or lines; it rises 16px as it fades in, 600ms, and the blocks after it follow. Put it on a name set letter by letter (`data-lettering`, as in wordmark-top and masthead), so the letters stay one moving part. An h1 that holds a picture, an svg or a live word moves whole without it. |
| `data-reveal="heading"` | every section heading | It arrives the way the page says once: `<html data-heading-reveal="fade">` (fades up 14px, the default), `"words"`, `"blur"`, `"lines"` or `"none"` (the heading stands; the content moves). The plan deals the value. |
| `data-reveal="lines"` | a statement, or a heading on a page dealt line masks | Its lines rise from a mask, 90ms apart. |
| `data-reveal="words"` | a heading or statement | Its words arrive one after the other, each fading up a third of its height. |
| `data-reveal="chars"` | one short display line (60 characters at most) | Its letters arrive one after the other. |
| `data-reveal="blur"` | a heading or statement | It sharpens into place from an 8px blur over 700ms; nothing travels. |
| `data-reveal="up"` | one block | It rises 16px as it fades in, 800ms; a picture or product window takes the quiet picture fade instead (14px, 600ms). |
| `data-reveal="stagger"` | a list, grid or row | Its children rise one after another, 75ms apart; a picture among them takes the quiet picture fade. |
| `data-picture-reveal="fade"` (the default), `"rise"`, `"clip"` | `<html>` | How the page's pictures reveal: `fade` (also without the attribute) 14px and opacity, 600ms, once; `rise` (40px settling from .97) and `clip` (uncovered from the lower edge, 1000ms) only on a page that names them. |
| `data-reveal="scale"` | a picture frame marked `data-move` (the plan's one motion idea) | The frame fades in while the picture settles from 1.12 inside it. Without `data-move` the frame takes the quiet picture fade. |
| `data-reveal="clip"` | a picture frame marked `data-move` | A cover in the ground's colour draws up off the picture. Without `data-move` the frame takes the quiet picture fade. |
| `data-reveal="count"` | a figure | A plain figure, never a year or a price (the gate FAILs those as count-text), counts up from 0 once, 1.4s (`data-m-count-ms` sets another duration). Write the final number in the HTML. |
| `data-m-count` | a figure in a `data-own` section | After a click on a control in that section, a plain figure, never a year or a price (the gate FAILs those as count-text), counts up from 0, 400ms. Two attributes, one job each: `data-m-count="1240"` names the final value (optional; the checker reads it, and it must match the number written in the HTML), `data-m-count-ms="900"` how long it counts. |
| `data-scroll="steps"` | a block of `[data-step]` items and one `[data-stage]` | Each step holds its own `[data-step-media]`. On a desktop the pictures move into the sticky stage and change as each step crosses the middle of the screen; the other steps dim. Phones, reduced motion and no script show each step with its own picture. |
| `data-scroll="pan"` | a block holding `[data-pan-stage] > [data-pan-track]` | A row of cards. On a desktop it is pinned and the page scroll moves it sideways; elsewhere it scrolls by touch with snap. |
| `data-scroll="stack"` | a list of `[data-stack-card]` | The cards stick one over the other; the one underneath steps back to .95. |
| `data-scroll="parallax"` | a frame with its own height or aspect-ratio, holding one picture, marked `data-move` (or inside a block that is) | The picture travels `--depth` (96px) more slowly than its frame. Without `data-move` the picture sits centred and still. |
| `data-scroll="grow"` | a full-bleed picture frame | It grows from an inset frame (`--from`, .76) to the full bleed as it reaches the middle. `data-from="deep"` starts at .4. |
| `data-scroll="line"` | a block of two or three `[data-line]` rows at display size | The rows slide past each other, `--travel` (14vw) over one pass of the screen. |
| `data-scroll="gap"` | a display heading: `[data-gap]`, one picture frame, `[data-gap]` | The two halves start together over the small picture and part by `--gap` (30vw) while it grows from .4. |
| `data-scroll="open"` | a full-width picture frame | It opens from an inset, rounded window (18% and 22% in) to the full bleed; the picture settles from 1.2. |
| `data-scroll="wipe"` | a section on its own ground | The section opens over the page as a circle growing from its top edge (`data-wipe="side"`: an edge crossing from the left, `data-wipe="up"`: a straight edge rising from its foot). |
| `data-scroll="sequence"` | a block holding `[data-seq-stage]` with two to six `[data-seq]` frames | The stage is pinned and each frame wipes up over the last, one screen of scroll a frame. |
| `data-scroll="scrub"` | any block | It gets `--m-p` from 0 to 1 as it crosses the screen; write the transform in your CSS. `data-range` picks `cover` (default), `enter`, `exit` or `contain`. |
| `data-scroll="words"` | a statement (or its `[data-words]` child) | Its words light up in reading order as it rises, from 20% to full. |
| `data-scroll="marquee"` | a block holding `[data-marquee-track]` | The row drifts sideways, one screen in 25s (display type over 4vw: 40s; `data-speed` sets px a second by hand) and stops under the pointer. |
| `data-scroll="drift"` | a picture frame with its own height or aspect-ratio, holding one picture, marked `data-move` | The picture moves 5% of its height inside its frame as the frame crosses the screen (scaled 1.06, no edge shows). Without `data-move` it stands still. |
| `data-scroll="settle"` | a display heading | It comes up its last 32px into place while it enters the lower half; it never fades. |
| `data-scroll="draw"` | an inline svg whose strokes to draw carry `pathLength="1"` | The strokes draw as it enters, done at the middle of the screen: a route, a signature, a chart line. |
| `.m-roll` | a button or nav word | Its label rolls up and a copy comes in from below, 400ms (the copy is hidden from screen readers). |
| `.m-fill` | an outlined button or pill | It fills with ink from its lower edge, 300ms, and empties upward; `--fill`, `--fill-ink` set other colours. |
| `.m-nudge` | a text link or card link with an `.m-arrow` | The arrow moves 4px its way. A button's arrow stands. |
| `.m-rows` | a list, table body or index | The row pointed at keeps its ink, the others drop to 45%, 250ms. |
| `data-cursor="View"` | a picture or film frame, on a playful page only | A small label naming the action follows the pointer over the frame; the pointer stays. Touch, keyboard and reduced motion see none. |
| `data-scroll="turn"` | a section on its own ground | It arrives on the page ground (`--turn-bg`, `--turn-ink`) and turns to its own as it reaches the upper half. On a scene with its own ground (`data-scene` with `data-ground`) the scene layer owns the colour: its ground mixes with the scroll and the ink follows it, and the turn steps aside (one owner a section). |
| `.m-zoom` | a picture frame | The picture grows to 1.045 inside its frame on hover of its link (the frame is an `a`, sits in one, or under a `[data-hover]` parent). A picture that links nowhere stays still. |
| `.m-line` | a text link | A line draws under it on hover. |
| `data-hover="lift"` | a card that is no link | It lifts 4px on hover. Linked cards lift only on a page dealt `<html data-hovers="lift">`; buttons never lift. |

How it holds:

- Hidden and moved states exist only under `html.m-live`, which `motion.js` sets when motion runs. Without script, under reduced motion, in print and in the skill's headless shots (`shoot.mjs`, `inspect.mjs`, `consistency.mjs` run Chrome headless, which the runtime reads as a still) every part is in its finished place.
- **Filming motion.** Headless Chrome reads as a still: `motion.js` turns the entrance, the reveals and the counts off when the user agent says HeadlessChrome, so the skill's stills and any plain headless capture show the finished hero, which is right for a still. To see or film the motion (a check, a frame strip, a video), set `<html data-motion="live">` on the copy you film, or give the tab a normal Chrome user agent (CDP `Emulation.setUserAgentOverride` with HeadlessChrome replaced by Chrome) and emulate `prefers-reduced-motion: no-preference`. The gate's `motion-missing` and `motion-big` do the second, so they read the dealt entrance, the reveals and the scene as a visitor sees them; the scenes run either way.
- Scroll progress runs on a CSS view timeline where the browser has one, else on one light rAF loop. Reveals use one IntersectionObserver.
- **A move inside a pinned stage** (a part inside a `[data-ar-track]` or under a sticky box, the part itself sticky included) reads the pass of the track that holds it, not its own, which stands still while the stage is held: `cover` the whole pass, `contain` the hold, `enter` the arrival and the first held screen, `exit` the last held screen and the leaving. Put `data-scroll` on the stage's picture as anywhere else; write no scroll code of your own for it. Where nothing holds the stage (a phone, reduced motion, the stack) the part reads its own pass.
- A block already on the first screen when the script runs stays as it was painted. Never fade content in from 0 with a scroll-driven animation: `words` stops at 20%.

## Moves as code

Mark each dealt move on the element that carries it with `data-move="<move id>"` (the id from `plan.json` `patterns.motion`); the kit sets no mark itself. The gate WARNs `motion-dealt` for a dealt move (the heading move aside) with no mark, unless `.taste-skill/report.md` names it as left out with the reason.

The library's most used moves, each as one attribute at a range a visitor sees. The plan prints the attribute under every dealt move (its `build` line). All of them are on one page: `assets/motion/moves.html`.

| Dealt move (library kind) | Attribute | Range | Phone | Reduced motion, no script, a still |
|---|---|---|---|---|
| text split reveal | `data-reveal="heading"` on the statement and display headings (a third to half of the scenes, two at least; caption-size headings and practical scenes stand still); `words`, `chars`, `blur` or `data-scroll="words"` on one statement | the page's dealt heading reveal | the same | the heading in place |
| display line scrub (text split, scroll scrub) | `data-scroll="line"` with `[data-line]` rows | 14vw of travel a row, opposite ways | the same | the rows in place, unmoved |
| split headline gap (scroll scrub) | `data-scroll="gap"` with two `[data-gap]` and one frame | the halves part by 30vw, the picture grows from .4 | word, picture, word, one under the other, still | word, picture, word in a row |
| media scale | `data-scroll="grow" data-from="deep"` | scale .4 to 1 | the same | full size |
| inset to full bleed (media scale) | `data-scroll="open"` | inset 18% and 22%, radius 32px, to 0; picture 1.2 to 1 | the same | the full bleed |
| colour wipe (colour turn) | `data-scroll="wipe"` on the section | a circle from 0 to past the section's corners | the same | the section on its ground |
| colour turn | `data-scroll="turn"` (on a scene: its `data-ground`, the scene layer turns it) | the ground and ink cross-fade once | the same | the section on its ground |
| pinned picture sequence (pin sequence) | `data-scroll="sequence"` | one screen of scroll a frame, each wiping up 100% | the frames one under the other | the frames one under the other |
| pinned steps (pin sequence) | `data-scroll="steps"` | a sticky stage, a step a screen at most | each step with its picture | each step with its picture |
| horizontal pan | `data-scroll="pan"` | pinned for the width of the track | touch scroll with snap | a row that scrolls by hand |
| parallax | `data-scroll="parallax"` | 96px (`--depth`; 160px on a full bleed) | the same | the picture centred |
| sticky stack | `data-scroll="stack"` | each card sticks, the one under it steps back to .95 | the same | the cards in a column |

A dealt move is built with its attribute at this range. Cutting it to a 16px rise or a scale from .93 is building a reveal in its place: the gate's `motion-missing` no longer counts it.

## Small details

What the studied pages move (A tier, December): entrances stay small (a plain fade on half, a rise of 10 to 50px on a third, 26px at the median; a third have none) and the motion goes into what follows the scroll and the pointer. So a page takes a few small details beside its reveals and its big moment, each chosen by its content: `drift` on one or two large pictures (never with a reveal on the same element), `settle` on one display heading, `draw` where a line carries content (a route, a signature, a chart, never a decorative rule), and on hover `.m-roll` or `.m-fill` on the main actions, `.m-rows` on a list of rows, `.m-zoom` where a picture is the link, `.m-line` on text links, and only on a playful page `data-cursor` over pictures (16% of the studied pages). Measured ranges they keep: hover 0.2 to 0.4s, picture zoom 1.03 to 1.05 over 0.6 to 1s, arrow 3 to 6px, rows 30 to 60%, menus close faster than they open (122 against 148ms), marquees one screen in 20 to 45s. All of them rest in place under reduced motion and without script. motion-lint tells an entrance on linear or the default ease, an entrance over 50px, text held back over 600ms, a hover with no transition, more than eight parts of one section entering each on its own, and nearly every text block revealing on its own. All on one page: `assets/motion/detail.html`.

## Controls and timing

Use `--m-ease: cubic-bezier(.4, 0, .2, 1)` for controls. Hover uses `--m-in` (130ms) and `--m-out` (150ms); press scales to .98 over `--m-press` (100ms). Tabs, accordion answers and menus use `--m-state` (180ms) and close in `--m-close` (120ms); dialogs and sheets `--m-sheet` (280ms). Keyboard focus has a visible ring.

## Show the product working

Give a visitor an action with a visible result. In a section marked `data-own`, a button can show a count of completed steps with `data-m-count` (its final value; the duration is `data-m-count-ms`) or draw a chart path with `data-m-draw`. Write the complete number and path in HTML. For a view the visitor drives with a control, name it: `data-m-progress="#wall-slider"` binds `--p` to a range or number input, a select, or a group of buttons with `data-m-value="0"` to `"1"`. With no script the view stays at `var(--p, 1)`, so draw that as the complete state.

A loop belongs inside the product window or media frame it explains. A loop over five seconds has a pause button inside that frame's corner.

## Never

A bounce or an overshoot, a loop on a background, heading or whole card, a motion that shows no beat of the story (the plan's `shows:`), scroll hijacking, a pin longer than one screen per step, a pinned move or scene over 3 screens or a held architecture stage over 4 (How long a stage holds), motion that hides words a visitor stopped on, a page with no big moment. Choose each motion part by its content in `interactions.md`.
