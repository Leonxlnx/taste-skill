# Story

A page is a story when its headings, read alone in order, make sense and something from the
hero comes back changed; a list when two neighbours could swap places.

The story is the order of the sections. Headings, pictures and the product's state carry it,
never added sentences: every section keeps its word budget (SKILL.md house rule 10: a lead 18
words, a card 18, a section 40 running words).

For each spine line name the visitor’s question, its worked form and what changes there.
A float leads to a clue, or a delayed call changes three teams’ times. Map every required `beat: <id> | section: #id`. Use `Short:` only to quote a brief asking for a small page.

## The method

1. **Take a shape.** `start.mjs plan` deals one from `library/stories.json`. Take it, or the one the
   table below gives (deal again with `--story <id>`: the story only, every other dealt part is kept), and say why on plan line 3. 
2. **Write the spine first,** under `## Story` in the copy notes (`copy.md`): the h1, then every h2
   in order, each with its beat and the word that joins it to the one before. The draft's `H2:`
   lines are the spine's lines, in the same order.
3. **The join test.** Between two neighbouring headings write one word: *so*, *but*, *then*,
   *until*, *which means*. Where the only honest word is *also* or *and*, the two are a list:
   reorder, merge, or give the second a reason to follow the first.
4. **One thing travels.** The thread is one record, object, person or time in the hero and again,
   with the same identity and a new state, time, amount or place in two later sections or more, each in the state that section
   is about. It comes back in a heading, a picture or a UI state, never in an extra sentence. A picture that comes back shows its subject in a new state.
5. **Name the turn and the bookend:** where something changes, and what the close brings back from
   the hero with the fact the page earned. Both are notes for you; on the page each is a heading or
   a picture, not a paragraph. Write the turn as `Turn: #<id> | <kind> | <what changes>` (The turn, below):
   the page's big moment shows it.

copy-lint FAILs notes without the block, an unknown shape, an empty thread or an unmapped required beat [copy-story]. The
checker WARNs a page that drifts from the planned order [spine-drift], three bare labels in a row
[label-run], a thread that never comes back [thread-lost], a close that answers nothing in the hero
[close-unanswered], grounds that stripe a chaptered page [stripe-grounds], a held stage of the move with no readout on
its beats [held-readout] and hour words on a move whose axis is no time of day [axis-hours]. With a move dealt,
copy-lint FAILs a Turn line without `axis: <from> → <to>` or with an end that is neither the brief's nor marked Assumed.

## The turn

The turn is the section where the client's offer changes something: a cancelled slot filled from the waitlist, a letter
carried round the islands, clay becoming a glazed bowl. The page's one big moment is that turn, shown with the client's
own content, and it is the signature: nothing on the page moves only to be seen, so the variety comes from the stories,
not from the effects.

| Kind | The turn shows | Scenes made for it |
|---|---|---|
| `change` | one thing before and after | `product-plays-its-story`, `film-shrinks-into-the-window`, `scrubbed-transformation-sequence`, `raster-cut` |
| `steps` | a process in order | `window-steps-through-states`, `one-figure-reforms`, `fixed-hero-object` |
| `journey` | a passage through places or a day | `route-journey`, `through-the-openings`, `depth-card-flythrough`, `room-walk-track` |
| `compare` | two or more side by side, or old against new | `instrument-dial-stage` (`twin-image-scanner` besides) |
| `scale` | a detail and the whole | `powers-of-ten-pullback`, `window-names-its-parts`, `twin-image-scanner`, `descend-through-weather` |
| `range` | many items, one opened | `thumbnail-becomes-the-stage`, `sheets-tip-in-and-away`, `window-relay-with-stamps`, `scroll-turned-drum` |
| `claim` | a statement in words | `dot-becomes-the-full-stop`, `light-flood` |

Each shape names its own turn and kinds (`library/stories.json`, `turn`): the turn of `problem-turn`, the next step of
`work-path` and the consequence of a `letter` show a change; the hinge of `two-part-promise`, the difference of a
`sequel` and the pick of `question-first` a comparison; the stage of `day-with-it` a journey; the machine of
`chapters` a scale; the example of `catalogue-argued` a range; the mechanism of `claim-proofs` and the tools of
`reader-rise` steps.

`start.mjs plan` reads the notes' Shape and Turn lines (written before the deal), prints a `turn` line, deals the big
moment by the turn's kind (a scene made for that kind before one that shows it besides; recency only chooses among
equals) and stands it on the turn's row. Where no scene or kit section shows that kind with the brief's material, the
big moment is your own: the turn built as a held stage of about two screens, the client's own object in its states.
Write the Signature line on the turn's section; a signature elsewhere stays small.

### The move: the turn made from a fact of the brief

The pages that score walk one axis taken from the brief with a readout on screen: a clock from 18:00 to 21:00, a
dimmer at full, half and low, milliseconds to the culprit. With `--brief` the plan reads the brief's facts
(`scripts/move-deal.mjs`, `library/moves.json`), deals the move its strongest fact makes and prints the `move` line:
the move, the brief's own words quoted, the axis (each value the brief's, or marked Assumed), the readout and the
beats. The move is what the turn shows; its carrier (an architecture whose `carries` names it, a piece of
`assets/moves`, a scene its fact allows, or your own held stage) holds it on the turn's row. Write the Turn line with
its fact kind and the axis: `Turn: #<id> | <kind> | <what changes> | axis: <from> → <to>`. A Signature line that names
the move's fact (the brewery, the 18:00, the dimmer) keeps the held stage on its own row: a scene dealt by the turn's
kind on another row gives its place, and the page takes no opening onto that row.

| Fact kind | The brief says | Move | Scenes it allows |
|---|---|---|---|
| `time` | "from 18:00", "every afternoon", "breakfast", "a night" | clock | `light-flood` |
| `level` | "dimmable", "four speeds", "reports CO2" | dial | `instrument-dial-stage` |
| `quantity` | a figure with a unit: "50,000 hours", "1,200 square metres" | converter | `instrument-dial-stage`, `powers-of-ten-pullback` |
| `cause` | "shows where a slow request spends its time" | trail | `window-steps-through-states` |
| `conversion` | "former brewery turned music school", "restored", "from the first sketch" | before-after, sketch-to-building | `twin-image-scanner`, `scrubbed-transformation-sequence` |
| `process` | making verbs: "made every afternoon", "thrown and glazed"; a run of steps | build | `scrubbed-transformation-sequence`, `one-figure-reforms`, `fixed-hero-object`, `product-plays-its-story`, `window-steps-through-states` |
| `choice` | "three finishes (raw, black, brass)", a priced list | choice | `instrument-dial-stage`, `window-relay-with-stamps` |
| `comparison` | "an hour south of Stuttgart", "in ten minutes" | race | `instrument-dial-stage`, `twin-image-scanner` |
| `place` | named places, routes, "see the room" | route, push-inside | `route-journey`, `through-the-openings`, `depth-card-flythrough`, `shaped-window-over-fixed-world`, `descend-through-weather`, `room-walk-track` |
| `count` | "eleven wins since 2011", "1890s" | years | `instrument-dial-stage` |

No fact fits: the range opened (an index, one item grown to the stage), the fallback, never the peak. A scene that
carries none of the move's fact is not dealt as the big moment. `day-with-it` walks hours: it is dealt, and taken from
the Shape line, only when the brief gives a time (an hour, a part of the day, a meal, a night); a lamp has no day.

Every other motion says what it shows: the plan prints `shows: <beat>` on the entrance, each move and the big moment.
A move that shows nothing of its row's beat is left out. The thread may be the one object that moves: the slot, the
letter, the bowl, in the hero, at the turn and in the close. The gate WARNs a big moment that names no beat [big-beat]
and a page with two big moments [big-many].

## The brief has: the shape

| The brief has | Shape |
|---|---|
| A pain, a rival or an old way it replaces ("instead of", "no more", "without") | `problem-turn` |
| A product used in a sequence (install, use, result), or a service with a process | `work-path` |
| One object or platform with four to six distinct qualities or areas | `chapters` |
| Something lived through a day, a stay, a session or a working shift | `day-with-it` |
| A promise in two parts, two products or two audiences | `two-part-promise` |
| A small team or owner speaking, or a change of course (launch, sunset, new edition) | `letter` |
| A new version of something that existed | `sequel` |
| Many items to choose from, a body of work, releases | `catalogue-argued` |
| Buyers so different that the page should ask first | `question-first` |
| Makers, merchants or founders who grow with it | `reader-rise` |
| Real figures, standards or named customers to prove a claim | `claim-proofs` |

When two fit, take the one whose thread the brief can supply; without a thread a shape is a list with
a label on it. The order rules stay (visit on screen two, order within three sections).

## The shapes

- **`claim-proofs`:** claim with a fact, the mechanism, proof at two scales, the objection, the ask. Faked: adjectives in cards.
- **`problem-turn`:** the pain in a heading and a picture, the old way pictured, the same object after (its heading answers the one before), the outcome. Faked: a frustration paragraph and a feature grid.
- **`work-path`:** the central view, then each step of the work with the product in that step's state, the result, the price. Faked: features in any order, one screenshot repeated.
- **`chapters`:** contents in the hero, one chapter a section on one scaffold, use before machine, then price and makers. Faked: labels painted on unrelated bands.
- **`day-with-it`:** arrival, each hour or stage with what happens then, the practical part where it falls, the end of the day as the ask. Faked: time words pasted on.
- **`two-part-promise`:** a hero line in two halves, each half kept together, a hinge, where they meet. Faked: the halves interleaved.
- **`letter`:** news, a signed letter of 60 words at most (the makers' past, one limit, a name and role from the brief), the practical part, a sign-off. No person in the brief, no letter.
- **`sequel`:** the object first, the difference with a number, everything changed as one list, the changes close up, specs. Faked: no predecessor named.
- **`catalogue-argued`:** the range in an order that argues, one item opened, the rest with a fact each, why buy here. Faked: a grid in no order.
- **`question-first`:** a question, the reader's pick answered in the same view, the cost, the question turned back. Faked: a picker that changes nothing.
- **`reader-rise`:** the reader named, people like them now, tools that grow with them, the reader's first three steps as the close. Faked: "you" in the hero, a corporate list after.

## Handover devices

- **Two-tone heading:** a claim, then a reason in `.muted`; the h2s alone become an argument.
- **Heading pair:** two neighbouring h2s that answer each other, the second showing the first's object after.
- **Contents and chapter bar:** `contents-row`, `chapter-nav` (four to six chapters).
- **Margin track:** a gutter line with a stop per chapter (`assets/own/margin-track.html`).
- **Ground per chapter:** the plan's `chapters` grounds; never a new ground every section.
- **Recurring object:** at three turns, doing something new each time.
- **Bookend:** the close brings back the hero, changed (step 5): in its headline's words, or as the close's one picture in the grid when the dealt close has a picture slot; never a small chip or card floating beside the words.
- **Question answered:** a heading asks the reader's question; the next section answers.
- **Edge at the turn:** one shaped edge (`data-edge`, lively and loud pages only, `expressive.md`).
- **Footnote marks** (`end-notes`) and **one constant action** (the phone bar).

## Kit parts (`system.md`, Story parts)

- `chapter-nav`: the chapter bar, pinned from the first chapter to the last, the one page-level exception to "nothing sticky outside its section". Its links say the chapters' names as their h2s say them; a section may carry `data-chapter="Name"` when the h2 says more.
- `contents-row`: up to five chapter links under the hero's lead.
- `end-notes`: numbered marks and their notes above the footer, each with a way back.
- `.record`: one look for one named record in every built UI.
- Worked examples: `assets/own/states.html` (one object through several states), `letter.html`, `margin-track.html`.

## Rules that bend for a story

- On a `chapters` page the chapters may share one scaffold when each shows the product in another state.
- The turn may be the page's one standalone statement; then nothing else stands alone.
- Proof without invented customers: the product working on a plausible example of the reader's own case, labelled once as an example.
