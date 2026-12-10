# Scene

The mechanics of a page built as scenes: the attributes, the classes and what the script writes.
The layer is two files, `assets/scene/scene.css` and `assets/scene/scene.js`, loaded after
`system.css` and the kit's scripts (the starter has both lines). `assets/scene/demo.html` shows
every role and helper on one short page.

## Roles

A section that carries `data-scene="<role>"` is a composed screen. It leaves the section module:
no section padding, no `.wrap`, no 56px h2. Parts inside: `.sc-stage` (the one screen a pinned
scene holds), `.sc-media` (the picture, film, canvas or app view), `.sc-words` (the few words),
`.sc-note` (a small caption placed with `--x` and `--y`).

- `bleed`: the `.sc-media` fills the screen edge to edge; `.sc-words` sit bottom left on a
  scrim (`.sc-words--top`, `.sc-words--end` move them; `--scrim` fades it).
- `display`: one line of type is the picture.
- `object`: the product alone and large; `--obj` sets its width, notes sit beside it.
- `screen`: the app's own view at 70 to 100% of the width (`--screen`), top corners rounded,
  running off the section's lower edge (`data-crop` cuts it at 78% of a screen).
- `split`: picture to the edge on one side (`.sc-flip` swaps), words centred on the other.
- `quiet`: a small spread with generous air; `--quiet` is its measure, `--quiet-at` its place.
- `practical`: forms, prices, FAQ, hours. It keeps the module (`.wrap`, panels, fields) and stands
  on the scene's ground: its own `data-ground`, else the ground the page has there. The ink follows
  the ground; panels, cards and fields are one small step off it (`--surface`, `--card`), set in the
  page's type. No white panel on a cream, dark or brand-colour page: put the form on the colour
  idea's ground at the scene's scale (a `.h-statement` heading). `.ground-inverse` or `.ground-brand`
  on the section keeps that ground.

## Heading roles

One heading size for every section (the kit's h2, quiet and practical scenes too), plus one statement size on the one heading the plan's sections line marks (`(.h-statement)`: two lines at most; every other statement heading at the kit's h2; clean-refs 8: the calm sites set 60 to 100% of their headings at one size, 1.5 to 3.5 times the body). `.h-display` (a display line, one line at 5 to 7vw, default 6vw; line-height .9; one a page at most, where the story turns), `.h-statement` (a calm 3.5 to 5vw, default 4.6vw,
two lines, line-height 1), `.h-quiet` (2 to 3vw). All use the page's display face; the negative
tracking grows with the size and `--h-track` scales it for the face. `--h-size` sets a size for
wide screens (a statement under 3.5vw is lifted to it, one over 5vw held to it; `--h-floor` moves the floor), `--h-size-s`
for phones (defaults: display 11vw and free to take two lines, statement 8.6vw). Put each line of
a statement in its own `<span>`. `.sc-caption` is the small text of a scene. On a photograph a caption is type only: over the picture's own
dark area or a scrim from its edge, or beside the picture on the page ground; never a filled box, border or
radius (the kit's backdrop-statements and place-hero captions do this by default; the gate WARNs `caption-box`).

`.h-quiet` is the only small heading. A plain `h2` in a `bleed`, `display`, `object`, `screen`,
`split` or `practical` scene, a kit section's heading included, reads as a statement (the display
face, statement size, tight leading), whatever the section's own sheet says; headings in cards,
lists, forms, notes and product windows keep theirs, and a quiet scene's plain `h2` keeps the
module size. At most half the scenes take `.h-quiet`: type at scale carries the rest.

## The scrub contract

Every `[data-scrub]` on a scene, or on a part inside one, gets `--p` from 0 to 1. The script
eases it toward the scroll position by about 12% a frame and writes it whenever it changes
while the element is near the screen. It never depends on CSS scroll timelines. Ranges:

- `pin`: the scene becomes a track of one screen plus `data-pin` screens (default 2; count one
  per beat) and its `.sc-stage` holds the screen; `--p` runs over the hold.
- `cover`: from the top entering at the bottom of the screen to the top reaching the top.
  Nothing is pinned.
- `leave`: the scene is held while the next section slides over it; `--p` runs over that one
  screen and a veil darkens the held scene (`--leave-veil`).

CSS does the rest with `calc()` on `--p`. Helpers:

- `.sc-open`: a picture opens from a window to the full screen. The window is four insets
  (`--o-t --o-r --o-b --o-l`), rounded by `--o-round-top` and `--o-round-bottom`; it is open at
  `--o-end` of the range; the picture settles from scale 1.2 around `--o-origin`.
- `.sc-travel`: a line wider than the screen crosses it.
- `.sc-rise`: the lines of a heading (its direct children) rise out of a mask once, on arrival.
- `.sc-depth`: the picture in the frame moves at `--depth` (.88) of the scroll speed, only when the plan's one motion idea is this picture move (mark the frame `data-move`; without it the picture stands still);
  `.sc-fore` is a foreground piece at 1.15.
- `.sc-fill`: a sentence fills in word by word from 25% to full as it crosses the screen
  (inside a pinned scene: over `data-fill="a b"` of the pin).
- `.sc-over`: the scene is a panel with rounded top corners (`--sc-r`) over the end of the scene
  before it; after a `leave` scene it slides over the held screen.
- `.sc-at`, `.sc-out`: words inside a pin that come in at `--at` or are gone by `--out`.

The frame loop writes custom properties only; the sheet moves things with transforms, opacity
and clip-path. Keep a page's own rules to the same.

## The ground

`data-ground="<hex, colour or --token>"` on a scene names its ground. Every section after the hero takes the page
ground unless it names another: a held stage's track or a plain section without `data-scene` or `data-ground` stands on
`--p-bg`, never on the ground of the scene before it (clean-8c; r24 Kalkhof's track went dark). A plain name works too: a
palette role (`surface`, `inverse`, `brand`), a tone the palette defines as `--<name>`, or a grounds-kit
surface (`limewash` paints its flat base). A name the page does not define keeps the page's own
ground, so check the colour on screen. The script mixes the page's
`--ground` between neighbours, from 30% of a screen before a border to 15% after it, so the
colour turns where the story turns, when the two grounds are close (30 or less apart in L*). Two
far grounds never mix (a crossfade from a dark brown to white passes a flat mid-grey): the change
cuts at the section edge, which travels with the scroll, so the new ground wipes in from the
bottom; the scenes on both sides paint their own ground with the ink that reads on it
(`data-sc-cut`, `data-sc-tone`). One main ground and at most one other for whole scenes (the opposite ground, or
the brand colour itself), on one run of neighbouring scenes: never back and forth section by section, and the held
stage keeps one ground through its beats (the plan's grounds line, which names the runs). A short section between two
sections of one ground stands on that ground too (r23 Tracewell: the install strip white between the dark hero and the
dark trace, dark, white, dark); only the held stage keeps an inverse of its own between them, and the footer is apart. A scene without `data-tone`
follows the live ground: the ink changes where the ground reads equally with both inks, so a
light-to-dark mix bottoms out near 4:1 for a few percent of a screen and every settled ground
reads in full. A scene with `data-tone="dark|light"` keeps that ink and so keeps its own ground
(a cut at its edges). A panel that must keep its own ground (`.sc-over`, or `data-own-ground`)
paints it itself. The gate reads the ink on settled grounds and the mix itself (`ground-mix`).
A brand or accent field (`data-ground` naming the accent or `brand`, or `.ground-brand`) that carries
body text keeps its hue and steps in lightness until that text's ink reads 7:1 (`scene.js`, and
`system.js` for a `.ground-brand` box with no scene ground); a field with display type alone keeps
the bright accent. Leave the colour to the kit: no hand-darkened field. On the brand field the
kit's primary fills with the field's ink and the secondary outlines in it, a scene on `data-ground="--p-accent"` too
(never a lighter tint of the field). On a calm page the brand colour is the ground of one muted scene at most (`grounds.md`).

## Phones, reduced motion, no script

Pins and scrubs run at 768px and wider with a fine pointer and no reduced motion
(`html.scn-on`). Everywhere else `--p` is 1: nothing is pinned, every picture is open, every
line is set, a travelling line wraps. Scenes stack in one column, the picture first; set a
phone crop with `--focus-s`. The ground and the filling words keep running on touch; with
reduced motion the words are full. Without the script each scene paints its own ground. Write
the page's own rules the same way: the plain state first, the scrubbed state under `html.scn-on`.

## Beside the architecture and the big piece

The dealt architecture keeps its `data-ar-track` markup and `architecture.js`; put the track
inside a scene or between scenes, and add `data-ar-smooth` to `<html>` for the even wheel. A
track has its own `--ar-p`; do not put `data-scrub` on the same element. The dealt big piece
carries `data-big="<kit id>"` on the scene that holds it: a 3D product in an `object` scene's
`.sc-media`, the app view in a `screen` scene, a photograph in a `bleed`. The big piece reads
the scene's `--p` when it should turn or step with the scroll. A kit scene from `assets/scenes`
mounts on its own element with its own id inside `.sc-media`.

## Three recipes

**The window that opens to the place.** Hero: `bleed`, `data-scrub="pin"`, `data-pin="1.6"`.
The picture is `.sc-media.sc-open` with the insets of a real opening of the client's (a window,
an oven's arch, a doorway). The heading stands beside the window and leaves with `.sc-out`; one
line arrives inside the picture with `.sc-at`. Use the same opening once more mid-page with
`cover`, so it reads as the page's own move.

**The index whose picture follows.** A `display` scene holds the list: each name is a
`.h-display` row at about 7vw. One picture frame is sticky at mid-screen beside the list. A small
page script marks the row nearest the middle of the screen (the pointer and focus override it)
and swaps the frame's picture; on a phone the frame is sticky above the list.

**The day whose ground passes.** Give each scene the `data-ground` of its hour: pale morning,
a warm afternoon, dusk, night. Leave `data-tone` off so the ink follows. Put the practical scene
on paper with `data-own-ground`.
