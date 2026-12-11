# Architecture

How the page is built along the scroll. The story (`story.md`) says what the sections say and in
which order; the architecture says what the screen does while the visitor moves through them.
Most pages stay a hero and a stack of sections. A page whose content carries it gets one built
scroll experience: a picture that stays while the steps change it, a chapter that runs sideways,
a hero the page walks into.

`start.mjs plan` deals one and prints it under `architecture`: what is pinned, what moves, what
the visitor sees change, what it needs. The same deal alone:

    node scripts/architecture.mjs deal --page <kind> --story <id> --sections <n> --brief "<words>" --seed <n>
    node scripts/architecture.mjs list

Every page of five sections or more gets one of the built architectures: the page is an
experience, not a stack. The deal weighs each by the kind, the story shape, what the brief has in
hand (`--has`: photographs, the product UI, steps, a range, hours, parts, figures, someone who
signs) and the words of the brief it listens for; no one takes more than 30% of a pool of four,
the machine's last deals stand behind, and `--seed` fixes the pick. The classic stack only under
five sections or with `--architecture calm`. A drawing built in steps is never dealt beside
photographs.

With a brief the plan deals the page's move first (the `move` line, `scripts/move-deal.mjs`, story.md
The turn), and only the architectures whose `carries` list in `index.json` names that move are in the
pool: `day-journey` the clock, `held-column` the dial, a choice or the range opened, `sticky-spine`
the trail or a build, `indexed-build` and `built-in-steps` a build, `zoom-through` the push inside,
`sideways-chapter`, `index-first` and `chapter-half` the range opened. The move's fact is a cue for
them, no recency spreads them (the moves differ), and a held one the brief names nothing for leaves
the pool. None left: the classic stack, and the move is the page's own held stage on the turn, built
from a piece of `assets/moves` whose `carries` names it when there is one.

Build it as dealt: its `data-ar-track` stands on its row and the gate looks for it. The `also fit`
line is your informed choice, at plan time only: plan again with `--architecture <id>` (it changes
this line alone; the rest of a kept plan stays) and write the reason into `.taste-skill/copy.md`:

    Swap: <dealt id> to <built id> | <the reason in the content>

Where the brief gives fewer states, items or hours than the architecture needs, find them in the
content (states of the view, crops of the photographs, the hours of the day) before you swap.

## What the studied pages do

Of the well-made pages studied, about four in ten keep one object or scene pinned for half the
page, three in ten have one part that travels sideways, and four in ten ease the wheel. They are
short: about 7.5 screens and under 300 words. Their entrances are small (a fade, or a rise of 10
to 50px; a third have none): the movement that counts is tied to the scroll. And they change
scale hard from section to section: a picture over the whole screen, then a small spread of text,
then one figure as wide as the page.

So: put the motion budget into the one scroll-linked experience, keep entrances small, and count
the held experience inside the page's length, not as extra length on top: its stage holds 2 to 4
screens of scroll with a new beat about every screen (3 or 4 beats), while a single pinned move or scene
holds 1 to 3 (`motion.md`, How long a stage holds). The held picture stands in the grid (a held column of
6 or 7 of the 12 columns, at most 55% of the screen, or the product window at its own width), never edge to
edge for the whole hold: a picture wider than 55% of the screen holds 1.5 screens at most (the zoom's opening,
one photograph a screen behind the backdrop's statements). The deal follows: `pinned-chapter`, whose picture
holds the whole width, is out of the pool (`"pool": false` in the index; `held-column` holds the same states or
items in a column), and `day-journey` keeps the hour's picture in the grid (columns 6 to 12, about 55% of the width), never out to the edge.

## The ten

| id | what the visitor sees | needs |
|---|---|---|
| `classic-stack` | each section answer the one before; the dealt big moment is the one held stage | nothing |
| `pinned-chapter` | out of the deal (its picture holds the whole width): one picture held while three or four captions pass and change it | one thing in three or four states |
| `sticky-spine` | one object stays beside the sections and goes through the client's process | three or four steps, one object that looks different at each |
| `built-in-steps` | the product put together part by part, finished at the price | a product of three or four drawn parts |
| `sideways-chapter` | the work, the range or the rooms pass across, one at a time | three or four items, a wide picture each |
| `zoom-through` | the hero's picture opens to the whole screen and the next section starts inside it | one strong wide photograph, calm lower third |
| `snap-chapters` | one quality of the object per screen, each with its figure | three or four qualities, a picture each |
| `index-first` | the whole range as a large list, then each item opened | three to eight named items |
| `long-read` | the makers' argument in one column, facts in the margin | someone who signs, 250 to 450 words |
| `day-journey` | the day as one held stage: a screen an hour for three or four hours, the hour's picture in the grid changes while it is pinned and the ground warms from morning to evening, a bar keeps the hour | hours or seasons in the brief |
| `held-column` | one picture held in a column at about half the width while three items pass beside it and change it | three items of one kind, a photograph each |
| `indexed-build` | a list of four or five steps, each named in its own words or its hour, lights in turn while one object beside it gains a layer a step | a process that builds one thing, a picture or part at each step |
| `backdrop-statements` | the opening as three or four photographs, one a screen, each under one short statement | three or four photographs of the client's own work or place |
| `chapter-half` | a half panel that takes each chapter's photograph while the words scroll beside it | three or four chapters, a photograph each (or one tone of the palette) |
| `growing-line` | one short line drawn from the hero to the first sentence of the story | a thread the line can be, a first sentence at the top of the next section |

Each has a skeleton in `assets/architecture/<id>.html`; `architecture.css` and `architecture.js`
beside it are the one runtime. `assets/architecture/index.json` holds the fits the deal reads.

## The five moves of the calm sites

Five of them come from the admired calm sites (Whitney, Koto, Tòpas, Attio, Olson Kundig, Mugaritz,
Steirereck). Each has a demo page with real content in `assets/architecture/demo/<id>.html`.

- **`held-column`**: a picture held in seven of the twelve columns (about 50% of the width, at most
  80% of the screen's height) for about 2 screens while three items of about 0.8 screen pass beside it.
- **`indexed-build`**: a section of about 3.5 screens with one held screen: a list of four or
  five steps lit in turn (each named in its own words, its hour or date before it when it has one, never 01, 02), a step every 0.6 screen, and one object at 40 to 50% of the width, a layer a step.
- **`backdrop-statements`**: up to five photographs over the whole screen behind the opening, one a
  screen; one statement of at most three lines at about 48px, bottom left. Nothing holds past a screen.
- **`chapter-half`**: the left half of the screen held for 2 to 3 screens, a photograph a chapter (the
  room, the dish, the glass); a chapter without one takes one tone of the page's palette (the ground's
  deeper step, or the brand colour on a loud page only: a calm page's held stage never stands on a colour, the
  gate's `accent-wide`), the same for every such chapter, never a new hue a chapter. A heading
  crosses the seam only where it holds its contrast on both sides all the way up the screen.
- **`growing-line`**: one short 2px line in the ink, drawn over the first screen of scroll from the hero
  to the first real sentence at the top of the next section, inside the space the two take (never a
  screen of its own); it holds nothing, so the dealt big moment stays the one held stage.

## A skeleton shows the architecture only

`index-first` opens on the list itself, so it is dealt only with a hero that is a list or a page of
type; a page whose hero is a picture, an object or a screen is dealt another architecture.

The track element stands directly in `<main>`. A `<section>` or `<article>` with `data-ar-track` is
the section itself: one heading, its steps as `<article data-ar-step>` inside (the first step carries the section's h2,
every later step an h3 line at the kit's h3 size or larger, as `sticky-spine`, `built-in-steps` and `pinned-chapter` write it). A track that is not a
section (`<div data-ar-track>`: `snap-chapters`, `day-journey`) is a transparent wrapper: its child
`<section>`s are the page's sections, one `h2` each, direct children of the track. Neither the track
nor the wrapper needs `data-scene`; no other wrapper element goes around the sections of the page.
Panels hand over one at a time: a state that is a product window fades out before the next comes in (`architecture.css`,
240ms out, then 240ms in), and the section after the track keeps its top padding, so its window starts 40px or more
below the stage's last panel; two windows, or a window and a photograph, over each other or closer than that at a
resting step FAIL the gate's `picture-overlap` (r26 Tracewell f8: the trail's last window 12px over the span window
of a padless bleed section, "chart over span panel").
Its sections are the stage's steps, one row each in the section plan: the stage's row, then a row a step right after it
whose words name it the stage's (hour two, screen three, chapter four, or a `stage` field). The plan deals those
rows as the stage, never scenes of their own: a quiet scene on the stage's ground with the stage's heading, no picture
role, no `data-bleed`, no library pattern; the gate's `stage-own` WARNs a step with a `data-bleed` or a `data-ground`
of its own (r25 Tracewell: the plan dealt `#queue` a screen and `#path` a bleed on the light ground).
`day-journey` is one held stage: the track is pinned a
screen an hour for three or four hours, the hour's picture (`data-ar-state`) and the ground change while
it is held, and the bar keeps the time (`data-ar-unit` on the track for an axis that is no time of day:
`ms` or `s` for a request, `min`; the hand reads it). Its hours paint no ground of their own over the stage, under a
cut too (scene.css). The stage carries the day's ground: `--ar-day-a`, `-b` and
`-c` on `.ar-day` (the morning, midday and evening grounds of the palette); an hour takes no
`data-ground` of its own over it. The kit holds the hue on the way (clean-8b; r24 Osteria f7: cream to
a dark brown through a dead grey, `#c9c5c1`, the ground mixed with a fifth of the ink): where the
mix is a warm mid-tone it keeps `--ar-day-floor` (.022) of chroma and a hue of 60 to 95 degrees, a
taupe or a sand, never a grey; a grey page stays grey. Never set a grey (the ground mixed with the
ink) as one of the three. The path is a light place page's dusk (clean-9c; r25 Tracewell f8-9: a
request's 2.31 seconds drifted from near-black to an olive-brown before the white pricing): on a dark
stage (its first ground dark, a dark page or the opposite ground of a light one) or a page that is no
place, the ground holds at `--ar-day-a` through the whole hold (`architecture.js` sets `data-ar-hold`;
`data-ar-path="on"` asks for the path), and `ground-grey` FAILs a hold that starts dark and drifts. The hand of the bar clears the hour labels: a label it passes over steps
back. The gate's `ground-grey` FAILs a hold that starts on a warm ground and stands on a neutral grey
mid-tone.

Copy the part that is the architecture: the section with `data-own` and `data-ar-track`, and the
runtime. Everything marked `data-ar-filler` (the stand-in hero, the sections after the
experience) is a placeholder that says what belongs there. Replace each with the dealt hero and
the kit sections the plan deals for those beats (`assets/sections`), built at their own scale.
A page that ships a filler section is a template: a heading, a line and bare ground. Nothing
with `data-ar-filler` ships.

Around the held experience, change scale. After a pinned stage, the next section is small and
quiet, or one figure across the page; never a second row of the same weight. Pick the dealt
sections so that no two neighbours are built from the same module.

## The stage must change, not blink

A pinned picture earns its screens only when it is a different picture at each step. A dot that
moves or a row that lights up is a highlight; the visitor has seen the whole thing after the
first step. Use at least two of these on a `sticky-spine` or `built-in-steps` stage:

- **The camera.** The drawing sits in `.ar-cam`; each step carries `data-ar-view="<x> <y> <zoom>"`
  (the point of the drawing, in percent, that comes to the middle; 1 shows it whole). The steps
  go wide, closer, close. Draw the detail the close view needs: what is a mark from far is a
  label, a reading, a face up close.
- **A second state.** `<figure data-ar-state="<step>">` on top of the drawing takes its place at
  that step: the result, the report, the same thing from another side.
- **Parts.** `class="ar-part" style="--i:<step>"` comes in at its step and stays;
  `class="ar-only" data-at="<step>"` shows at that step only.

On `pinned-chapter` each caption has its own full state. On `zoom-through` the change is the
opening itself.

## One beat at a time

A held stage shows the words of one beat: the step the screen is at. The kit's held stages
(`sticky-spine`, `built-in-steps`, `pinned-chapter`, `held-column`, `day-journey`, `chapter-half`,
`snap-chapters`, the panel at the middle of a `sideways-chapter` row, and the motion kit's
`data-scroll="steps"`) keep the other beats at opacity 0 in the flow, where find and the keys still reach them, and cross in 300ms: the outgoing
beat's words are gone before the incoming beat's appear, so no resting step shows two. Never raise
the waiting beats to keep them in view (r23: Tracewell's next heading stood at .38 under the one the
screen was at; Nordlicht and Feld raised the waiting steps to .62 and .78 and showed two beats at
once). A stage of your own does the same with `.is-on`. The gate's `stage-beats` walks every held
stage a quarter screen a step and FAILs two beats' words at 30% opacity or more at one resting step.

And never none: the next beat's words cross in as the last leave, so no resting step between two
beats shows a picture or a ground alone (clean-8b; r24 Feld f3: chapter-half's panel took the next
photograph beside an empty crimson half, its words gone while the next chapter's were still under the
fold). `chapter-half` holds each chapter's words a third of the way down the screen while it passes
and switches them at the middle of the screen (its `data-ar-lead` moves the panel only);
`backdrop-statements` keeps the next statement at the foot of the screen as its screen comes up. The
gate FAILs a resting step of a hold with no beat's words between two beats (`wordless-screen`).

A beat's words are read across the room: its own line is an `h3` at the kit's beat size
(`--ar-beat`, 24px at least, about 32px at 1440), and the beat that carries the page's peak takes
the statement size (`class="h-statement"`). A body line sits under it, never alone (r23: Feld's
20px captions and Nordlicht's 24px ones beside a picture that filled the stage read as labels to
both critics). `stage-beats` WARNs a beat whose largest line is under 22px at 1440.

## The stage holds still

While a stage is held its picture or window keeps one size and place: the states cross in one
frame of one size, and the camera moves inside that frame (a photograph scales 1.0 to 1.08, a
drawing may go closer; the frame stays). Never a frame that jumps from inset to the screen's edge
between beats, and never a held picture bled off a side for the whole hold: no `data-bleed` on a
held stage (r23 Tracewell: the window ran off the right edge for the whole hold while every other
window of the page stood inset, and both critics saw it jump). `stage-beats` FAILs a held picture
whose box changes width by more than 10% between two resting steps and WARNs one that touches a
side of the screen at every resting step (the half panel and the backdrop, edge to edge by design,
aside).

## Limits

- One built scroll experience per page; every other section is a plain stack. When the picked
  architecture holds the screen it takes the place of the dealt big moment (the plan line says so)
  and shows the story's turn. `index-first` and `long-read` hold nothing: the dealt moment stays.
- The dealt scene still applies where the architecture leaves room: as the stage's drawing, as
  the zoom's picture, or in one filler section. Never two pinned things.
- The page scrolls natively. The runtime reads the position and never takes the keys, the
  history or the browser's find; every word is in the flow. The sideways row is a real scroller,
  so Tab, find and a swipe move it.
- Below 768px and with `prefers-reduced-motion` every architecture is a readable stack in the
  same order: states move into their steps, every part of a drawing is in, the camera is off.
- Text beside or over the stage is never under the body size; a step's sentence is set at the
  lead size, under the step's own line at the beat size (One beat at a time).
- Photographs or drawings, never both on one page: a drawn stage means drawn pictures in the
  filler sections too.

## Smooth wheel

`<html data-ar-smooth>` spreads each wheel step over a few frames, so a scroll-linked scene moves
evenly under a notched mouse wheel. Use it on pages with `pinned-chapter`, `sticky-spine`,
`built-in-steps`, `sideways-chapter` or `zoom-through` (their skeletons carry it); leave it off a
stack. It is off with reduced motion, on touch and coarse pointers, with snap chapters, inside
any scroller of its own and with Ctrl held. Keys, the scrollbar, anchors and find stay the
browser's and end a running ease. Never add a smooth-scroll library beside it.

## The move pieces

A page's move walks one axis taken from the brief, with its readout on screen (the study of 10 Dec: the
best pages held a clock 18:00 to 21:00, a dimmer full to low, milliseconds to the culprit). Where no
architecture carries the dealt move, its piece in `assets/moves` does: a held stage of this kit (a
`data-ar-track` section whose beats are its `data-ar-step`s), so it rides `architecture.js` (one read of the
scroll, the smooth wheel, reduced motion) and adds `moves.css` and `moves.js` after it. `moves.js` never
listens to the scroll: it reads `--ar-x` from the track and writes the readout (`[data-mv-out]`), the piece's
numbers (`--mv-x`, `--mv-p`, `--mv-v` on `.mv__stage`) and the beat's picture (`data-mv-pic`, named by the
beat's `data-mv-shows`).

| piece | carries | what the visitor sees | readout |
|---|---|---|---|
| `level-stage` | dial | one object held; the scroll sets its level, its own light follows, its room softly | the level's word and percent |
| `converter` | converter | the figure counted up and restated in the reader's units (ui: one block a big unit filling, a slider for the reader's rate) | the count, the big units, the rate |
| `race` | race | two times on one clock, the first in taking full ink (ui: each lane a bar to its own length) | both clocks, the difference |
| `years` | years | the year and the count climbing past the dated marks (ui: the marks landing on an axis, the step line growing) | the year, the count, the mark reached |
| `before-after` | before-after, sketch-to-building | one frame in the grid, the new wiped over the old in place | the two states' labels |
| `trail` | trail | one view of the suspects, each lit with its number and cleared; the cause stays lit | the suspect's name and number |
| `route-inset` | route | a stop a beat beside its photograph (ui: a small map, the line drawn stop to stop) | the distance, the stop |

Each has a skeleton (`assets/moves/<id>.html`) and a demo with real content (`demo/<id>.html`);
`assets/moves/index.json` lists what each carries (`carries`), needs and marks. They keep this file's
rules: the heading stays at the top of the words' column, one beat's words at a time a little under it,
the view in 7 of the 12 columns, never to the screen's edge; the markup is the end state (the last beat's
value, picture and readout; a number's `data-final` names it), and below 768px and with reduced motion the
piece is its heading, its view on that end and its beats in order. Every beat moves the readout and a
picture or ground of the view, so the stage changes, never only its words. A level changes the
product's own light (the lamp's beam and pool in its own white, never a coloured glow), its room only
softly; a route's map is the line, its stops and a scale, never a page of map.

**Made pictures meet a bar** (clean-10a; r26 Feld: the "first sketch" was crude rectangles traced from the stand-in
photograph; r26 Nordlicht: the lamp modelled in code "looks like a bent pipe", where r25's modelled lamp scored 7.5).
The sketch-to-building move needs a real drawing: the client's, or a library drawing of the right kind (a measured
elevation or the architect's own sketch of that building, found and credited, as the demo's survey drawing of the
Sweetwater County Jail); the plan takes it with `--has drawing`. A sketch is never traced from a photograph, never
drawn in code over a stand-in: with no drawing in hand the deal takes before-after on two photographs of one
subject (then and now, one framing) or the brief's next fact, and the move line says so. The before-after wipes
only with a pair (clean-11a item 3; r27 Feld wiped between two different brick breweries, "the same tower twice under
stacked Then/Now chips, reads broken"): the client's two frames, or two library frames of the same building (one
source, one landmark name, one viewpoint) that `photos.mjs pair "<the building and its town>"` finds, planned with
`--has pair` (`data-mv-form="pair"`). Without a pair the deal gives its type form (`data-mv-form="type"`,
`demo/before-after-type.html`): one photograph of it now and "Then: a brewhouse." "Now: a music school." as two lines
beside it, no wipe, no label on the photograph; `photos.mjs pair` says when it finds none, and the gate's
`pair-subject` WARNs a wipe whose two frames name different subjects in credits.json. A product modelled in code
(`product-turn`, `exploded-assembly`, a cut-out on the level stage) meets a stated bar before it ships: it reads as
the brief's object at 1440 and 390 (its form, its material, its light), checked in the close look against the kit's
craft pairs (`references/craft.md`); one that does not is replaced by a photographed stand-in of the category, never
shipped as it is.

**Two forms: the brand's own look, not a dashboard** (clean-10a; r26 Kalkhof: the race as two progress bars and
a week of seven "Open" tiles on a farm guesthouse, "dashboard UI on a farm site", "filler"). The race, the
converter, the years and the route each have a type form and a ui form, chosen by `data-mv-form` on the section
and named by the plan's move line. On every page that is not software (a place, a service, a product, a game;
`data-mv-form="type"`, the pieces' default) the readout is type: the figures in the display face at the statement
size (`--mv-big`, 60px at 1440, 32 on a phone, never over the h1), each with its line of words in the text face (`.mv__words`), one
thin rule at most (`.mv__type`), beside the beat's photograph. No bar, block, chip, dot, slider styled as a
control, tile or chart: P04 Boom's route figures ("0h 00m" over "6h 30m", the route named above them), P08 Salt
House's hour stamps over its headings, M06 Cowboy's odometer, calm figures with a line of words. Where the ui form
lets the reader set a rate, the type form lets a beat name another one (`data-mv-rate` on the beat: the line is
restated as the scroll passes it). A software page (`data-mv-form="ui"`) keeps the product's own instrument, the
lanes, the blocks and the slider, the step chart, the map inset, set in the product's window (`.mv__win[data-ui]`), which takes the view's height with its instrument grown into it; the window alone changes about a third of the screen, so a software page adds a picture a beat of its product's screens where it has them (motion-big asks 40%).
Each has both demos: `demo/<id>.html` the type form on a place, a service or a product, `demo/<id>-ui.html` the ui
form on a software page (`index.json` `demoUi`).

## Check

`node tests/architecture.mjs` opens every skeleton: no console error, the keyboard scrolls the
page, reduced motion and 390px give the stack with no sideways overflow, the deal is seeded and
keeps small pages on the stack.
