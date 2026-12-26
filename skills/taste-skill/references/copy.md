# Copy

Write like a good copywriter for this one client: few words, each line with one clear idea and a
rhythm you can hear, in words a stranger understands in five seconds. Every sentence is one the owner
would say out loud to a customer. Learn how the studied sites write, never take their words.

The deeper guides: `copy-voice.md` (filling the notes, the device budget, the read-aloud), `copy-registers.md`
(the twelve voices), `copy-moves.md` (the 14 hero forms and the move for each part of the page),
`copy-tells.md` (what gives model copy away, and the fix).

## Write like a copywriter

- **A headline is 2 to 7 words with one clear idea:** a benefit (what the visitor gets), a fact with a
  turn (a true detail set so it lands), or a promise. It has rhythm: read it aloud, and it should sound
  like something a person says, not a catalogue entry. Two lines at most.
- **Never a label for the section.** "Our rooms", "The menu", "December in the hall", "The 1890s post
  house" name a drawer, not an idea. The nav and the section's id carry the label; the heading carries
  the point. A practical section (prices, hours, a form, questions) may lead with the plain thing the
  visitor scans for, with a fact in it: "Rooms from 140 € a night", "Open from 18:00, Tuesday to
  Saturday".
- **The lead says what it means for the visitor,** one sentence, 18 words at most. It adds what the
  headline leaves out (the category, the place, the mechanism), never restates it.
- **A section holds 40 words at most beside its heading.** Cut repeated claims first, then let a
  picture, a price or the product's own screen say the rest. A card is one line of 18 words at most.
- **Neighbouring headings never repeat a noun.** "Sixteen rooms panelled in pine" then "Rooms for
  families" reads as a list; find the second idea. Two headings never share a key phrase anywhere.
- **Specific nouns and verbs over adjectives.** "Rolled by hand at four" beats "delicious fresh pasta".
  One adjective a line at most, and never a virtue word about the client (honest, calm, quiet, simply).
- **Mix the shapes.** A short claim, a number, a question in the FAQ, one odd line in the register:
  a page whose headings share one shape reads as a form.
- **The test:** could a competitor put this heading on their page unchanged? Then it says nothing yet.
  Would the owner say it to a customer at the door? If not, rewrite it.

Five lines from round 20, flat and rewritten (same facts, nothing invented):

| Flat (a label or a list) | With voice | Why |
| --- | --- | --- |
| Sixteen rooms panelled in pine | Sixteen rooms. All of them pine. | the fact with a turn: the count, then the surprise |
| Half board from the valley | Two meals a day, all from the valley | what the guest gets, said the way a host says it |
| The 1890s post house | Guests have stopped here since the 1890s | a label becomes a fact with a story in it |
| Plates, bowls and cups for your table | Set a whole table in one order | the benefit, not the inventory |
| December in the hall | Five nights out in December | a promise with its number, not a drawer name |

## The hero

1. **The hero, its h1 and lead together, tells a stranger in five seconds what is sold and where or
   for whom.** The h1 takes one of the 14 hero forms of `copy-moves.md`, chosen on purpose and written
   on the voice card, 2 to 7 words; the category and the place or buyer go in the lead when the h1
   leaves them out. For a game: its name, genre and release date or status from the brief. A bare
   category label as the h1 ("Yoga studio in Brooklyn") is what this replaces: copy-lint WARNs it unless
   the voice card chose that form (9 or 12). A headline is a message, a claim or a sentence, never a list of names:
   not the doors as the h1 ("Waldviertel Graz Linz", r25 Feld; "Library Kindergarten Music school", r24), not the
   rooms, places or dishes in a row; the doors hero sets them as links under its headline, and its lead names the
   client and what it does ("Ofenhaus, a wood-oven bakery in Freiburg"). copy-headline FAILs an h1 of two links or
   more and an h1 of names alone (every word capitalised, not the client's name), whatever the lead says (clean-9c).
2. **The first screen holds one hard fact:** a number, a place, a price or a date; the brief's, else an
   assumed one marked `data-assumed` (opening hours or the district).
3. **At most 32 words** with the headline, the lead and the terms. A place's lead is the fact and
   today's hours, 80 characters at most ("Sourdough, rye and cardamom buns from 7:30, Tuesday to
   Sunday."); a hotel's the rooms and the town.
4. **One brand line a page at most:** the page's one figure of speech, pun or mantra, with a fact in
   the line under it; it may be the h1 when the voice card's hero form is one (6, 13).

## Buttons and actions

- **A verb plus what the visitor gets,** 1 to 5 words: book, buy, order, pre-order, reserve, try,
  start, get, download, compare, see, watch, read, find, join, subscribe, sign up, contact, configure,
  add, send, email, request. A bare noun only where the link opens that thing. Never "Learn more",
  "Read more", "Discover", "Explore", "More" or "Click here".
- **Few actions, one wording each:** at most 2 in the hero (one on a place), 10 different labels a
  page. The main action names the transaction (Book a room, Order a cake, Start a free trial; on a
  place the brief's order or booking, else Get directions) and reads the same in the nav, hero, phone
  bar and form. One screen shows it twice at most (a third copy FAILs [action-repeat]). The headings
  around a button never borrow its words.
- **The close's heading says something new:** the hero's promise with one fact the page earned, the
  admission turned into a reason ("Closed Mondays. Every other day the oven is lit by six."), a time or
  a price, a low-pressure exit, or a bookend (the hero's words or object back, with the fact the page
  earned). Never the heading or button of the section above it [copy-close-repeat], never only its own
  button as a heading [copy-close-ask].
- **Links** go where their label says (`#rooms` or a page that exists); never "here", never two labels
  for one target. Sign-up, starting free, opening an app, downloads, store purchases and booking
  through a named service are link buttons: the supplied address, or a reserved one such as
  `https://app.brand.example/signup` with `data-needs="sign-up address"`, listed first under "Client
  must supply". (A service the ask names to avoid, "book direct instead of through booking.com", is a
  send.)
- **Forms** for an enquiry, slot booking, pre-order, demo request or newsletter. A demo, call or
  consultation is an enquiry (name, work email, company, an optional message) unless the brief has
  visitors pick a time. With a receiving address the submit is the main action word for word; with
  none the form's action stays `mailto:` and the button says the main action and that an email opens:
  "Book a table by email", "Email the order" (a contact form: "Write to the studio"). No line under it.
  A label says what goes in ("Arrival", "Guests"); an error names the field and what to type ("Write the
  day you want to come"); the sent line names what was sent in the button's words ("Your table request
  is in. We reply within a day."). The rest: `system.md`, Forms. Newsletter: once, in or just above the
  footer, an email field only, never in a modal.

## The copy notes

Before the page, write `.taste-skill/copy.md` beside `index.html`: copy this block, fill every line
from the brief, then write the page from the draft. A fact the page needs and the brief leaves out is
assumed and written under `Assumed:` (Facts, below); proof the brief lacks goes to the last list,
never onto the page. copy-lint checks that the voice card's fields hold a value.

```markdown
# Copy notes: <brand>

## Fact sheet
What it is: <one plain sentence, no adjective>
Category: <the plain words for what is sold, as passed to --category>
For whom: <the best-fit buyer>  Not for: <who should look elsewhere>
Instead today: <what they do now: a spreadsheet, the big rival, the bakery across town, nothing>
True difference: <what is true here and not elsewhere, and its proof from the brief>
Numbers: <each figure the brief gives, with where it came from; none invented>
People: <names and roles the brief gives, or none>
Odd true details: <history, an object, a ritual, a house word, the awkward bit, from the brief>
Offer: <price, trial, booking terms, the one action>
Products: <plain nouns for what is sold and shown>
Assumed: <working facts the brief leaves out, their values and where each is marked data-assumed>

Asks:
- <ask> -> #<id> : <outcome>

## Six questions, answered from the brief
1. Who switched to them from what, and why? <answer, or: not in the brief>
2. The one number they would bet the business on? <answer>
3. The objection buyers raise most? <answer>
4. What are they bad at, or not for? <answer>
5. A strange true detail of how they work? <answer>
6. Three real customer messages? <quotes from the brief, or: not in the brief>

## Story
Shape: <id from library/stories.json, and why the brief fits it>
Thread: <the one record, object, person or time that travels; its name and numbers>
Turn: #<the section where something changes> | <its kind> | <what changes> | axis: <from> → <to> (after the plan: its move line's axis, each end the brief's or marked Assumed)
Bookend: <what the close brings back from the hero, and what it adds>
Short: <include only when quoting the brief’s request for a small page>
Spine:
- H1: <hero line> | beat: <id> | section: #<the hero section's id, or main's>
- <h2 of section 2> | beat: <dealt id> | section: #<id> | joins the previous by: <so / but / then / until / which means>
- ...
- Close: <the close's heading> | beat: <id> | section: #<close-id>

## Voice card
Register: <number and name from copy-registers.md, and why it fits>
Hero form: <number and name from copy-moves.md, and why; not the form of the last page you wrote>
Admission: <the one limit the page says plainly: closed Mondays, iPhone only, no lift>
Enemy: <a habit or a category the page pushes against, never the reader>
Customer words: <the buyer's own phrase, from the brief; else how a buyer of this trade says the problem>
Pairs: <two pairs, such as: exact, not cold; sure, not loud>
Person: <"you" for what the buyer gets, "we" for the work>
Humour: <where it may go (the microcopy), and where never (prices, the hero of a serious purchase)>
House words: <the brief's own nouns, the same word every time>
Never: <three habits this voice avoids>
Five seconds: <what a stranger says after reading only the hero: what is sold, where or for whom>

## Draft
H1: <the hero line in the chosen form, 2 to 7 words>
Lead: <what it means for the visitor, 18 words at most; a place: the fact and today's hours>
Button: <verb and object>
H2: <each section's heading (2 to 7 words, one idea, never a label), then its lines (40 running words at most)>
Body: <...>
H2: <the close: something new, never the ask of the section above>
Button: <the main action, the same words as the hero's>
Error: <a form error in the register>
Sent: <the sent line in the button's words>
Footer: <the facts line>

## Client must supply
- <each fact the client must send or confirm (every assumed one, the street, the photographs, any proof), as [NEED: what]; a [NEED] never reaches the page>
```

Write each ask at its target (`- Book a double room -> #booking : send`): `play` for media, `go` for a
product destination, `send` for a form, `file` for a download, `show` for on-page content ("Tell our
story", "show how it plays" and "meet the bosses" each need a `show` mapped to the section that
answers). Label each draft line with its part (`H1:`, `Lead:`, `Button:`) and lint it:
`node <skill>/scripts/copy-lint.mjs .taste-skill/copy.md`.

## Facts: what may be assumed

- **Prices come only from the brief** (and the fact sheet's sums of its rates); a price is never
  assumed. A shop, menu or price list whose brief gives none still shows each item with its price's
  place, `<span data-price="to-fill">€ –</span>`, each listed under "Client must supply". A guesthouse
  may derive a rate per room from the brief's rate, never under its "from", written in the fact sheet
  on one line (`Rates: from €140 (brief); balcony room €165, family room €230, derived from it`).
- **Assumed working facts** (opening hours, menu items, a district, room or breakfast details) are
  marked `data-assumed` and listed in the notes and the report. Durations, delivery and response times
  and discounts only when the brief gives them.
- **Never held back:** no "Price on request", no "the street address comes with your confirmation
  email", no note about the client, the brief or the build ("client to confirm"), no `[NEED]` on the
  page [copy-withheld, copy-residue]. When the brief itself says its prices are on request, keep its
  words and waive the hit with the brief as the reason.
- **Never assumed: proof and people.** No invented reviews, ratings, quotes, testimonials, customers
  or customer counts, clients, awards, certifications, press lines, named people or portraits, result
  figures ("3x faster"), house numbers, postcodes or real-format phone numbers. Customer logos only
  for real customers the brief names; a real tool keeps its real icon (`icons.md`). Without proof: a
  strip of plain facts, or the product working on the reader's own case, labelled once as an example.
- **No pressure:** no invented urgency or scarcity ("only 3 left", a countdown) unless the brief gives
  the real stock or date; never a legal, medical or financial caveat cut for rhythm.
- **A made-up client** (a demo or test brief): a few odd details may be invented, fewer than feel
  natural, one a little unflattering, each listed as assumed. Still never a figure, a quote, a review,
  a customer or an award.
- **Example data:** one small "Example" in the page's first working window, never on each object.
  Public totals only from confirmed prices.
- **No placeholders:** no brackets, lorem ipsum, "to be added", kit sample text, links to `#`. "Coming
  soon" only for what the brief says is coming.
- **Numbers** sit in sentences with their unit ("4.5 hours a week"), uneven where real. A claim that
  needs a source gets a numbered footnote near the footer.
- **Each fact once:** an opening time, a price or an address has one value and one wording, repeated
  word for word only where it belongs (the hero, the visit panel, the phone sheet, the close, the
  footer).
- **Pictures:** no caption that explains, apologises for or labels a picture; a work, room or product
  may carry one `.fact-line` (name, place, size, year or price, 60 characters at most).
- **Credits:** one line at the end of the footer naming only the sources, as `photos.mjs credits`
  prints it ("Photographs via Unsplash and Wikimedia Commons", 110 characters at most), linking the
  credits list. Respect any attribution required with the image. For real logos check the brand's
  guidelines and keep the notices described in [Icons](icons.md).

## Contacts the brief does not give

What the brief gives is printed exactly. Each kind is separate.

- **Address:** a street and a district only ("Elmgatan, Malmö-Möllevången"), never a house number, a
  postcode or coordinates; one street address a page (the visit block and the footer). No street in the
  brief: the district with "See the area"; only a town: a plausible district marked `data-assumed`.
  Never an invented street, never "the address comes later".
- **Maps:** none loads with the page. Get directions opens
  `https://www.openstreetmap.org/search?query=<street>+<district>`; no street: "See the area" with
  `?query=<district>+<town>`; only a town: no map link at all [map-link]. A drawn map only for a street
  the brief gives; never an iframe.
- **Phone:** none unless the brief gives one (no `tel:`, no Call button); a "Request a call" form may
  stand in.
- **No imprint and no company details** (register number, VAT id, managing director) unless the brief
  gives them. The legal row: the brand, the year, Privacy, Terms, the credits line.
- **Email:** a form, or a button ("Email us") whose `mailto:` is on `.example`; never a printed email
  address, domain or social handle. `.socials` stays empty unless the brief gives the accounts.
- **Names are coined,** not dictionary words, not a business that exists and not one models keep
  coining (Kestrel, Halcyon, Lumen, Nimbus, Fieldnote: `copy-tells.md`; copy-lint FAILs one as the
  page's own name). Search a coined name with its trade and as a domain; if a business of that trade
  or a famous person has it in the first 10 results, coin another. Write each query and result in
  `names.json` beside the page (`"searched": false` with no search tool); a name the brief gives goes
  there as `{"name": "Kestrel", "coined": false, "source": "the brief"}`. Person names only from the
  brief.

## Banned

Labels as headings; metaphors and "where X meets Y" (the one brand line aside); a slogan, greeting or
boast in the hero the voice card did not choose, or one with no fact beside it; questions as headings
outside the FAQ and the close; exclamation marks; all-caps labels; invented capitalised concepts; mood
paragraphs; filler (seamless, effortless, cutting-edge, unlock, elevate, reimagine, game-changing,
powerful, robust, and the rest of `copy-tells.md`); virtue words about the client (honest, calm,
quiet, actually, simply); a sign-off or a pun in the footer; the model's default voice
(`copy-voice.md` section 2).

## copy-lint

`node <skill>/scripts/copy-lint.mjs index.html --kind <kind> --category "<what is sold>"` counts the
countable tells in under a second (no browser); the gate runs it as a static check, its FAILs block.
FAIL: no copy notes or an empty voice card field [copy-notes]; no `## Story` block [copy-story];
residue (a `[NEED]`, a template token, markdown, chatbot lines); a fact held back [copy-withheld]; the
old slop words and stock lines; a close that repeats the section above [copy-close-repeat]; a device
past twice its budget; an h1 or h2 over 11 words; in the draft, a section over 40 running words beside
its heading, a paragraph over 40, a lead over 18, the hero over 32, the page over 650 (800 on
software) [copy-budget]. WARN: an h1 or h2 over 7 words [copy-heading-words]; a category-label h1
[copy-h1-category]; a close heading that only restates its button [copy-close-ask]; two headings that
share three content words, or two neighbouring headings that share a noun [copy-heading-echo]; a spine
out of order [copy-story]; capped words, puffery, a stale year and the rest it can count. The page
itself is measured in the browser with the same budgets (too-much-text). Fix each WARN, or keep it and
say why in the report.
