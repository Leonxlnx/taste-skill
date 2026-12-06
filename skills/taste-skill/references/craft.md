# Craft: from a good idea to a finished picture

An idea is not a picture yet: a pocket microscope as eleven flat shapes or a phone with three rows has the idea and is not finished. This file holds the moves that finish a visual. Each move has a name, an instruction and a number to check. The same names appear under the pairs in `assets/craft/index.html`, where every idea is shown twice, as first built and finished. Read the pair of your kind before you draw.

Your idea stays yours. These moves say how to execute it.

Product views, devices, data pictures, type-led compositions, sections and photographs are the bar on every page. Drawn objects, characters and scenes belong to drawn pages only (a game world, a mascot app, an illustrated brand; `data-drawn`), never on a photographic page or in a photograph's place (house rule 6).

## Drawn objects

Drawn pages only. Pairs: `assets/craft/pairs/camera.html`, `bun.html`, `iso-object.html`, `callout.html`; for drawings in line, `floor-plan.html`, `route-map.html`, `icons.html`.

- **Silhouette first.** Fill the object black. If you cannot tell what it is, fix the outline before anything else. Build it from what it is made of (a shell and a neck, five strands of dough), and let one part break the outline: a plug, a key, a handle.
- **One light, three tones.** Choose one direction, upper left unless the scene says otherwise, and write it in a comment. Every part gets a light, a base and a dark tone in that direction, 8 to 14 lightness points apart. One fill a shape is a diagram.
- **Highlight, core, contact.** A 1 to 1.5 px rim that is white at 40 to 55% on the lit edge and black at 40 to 50% on the far edge. A tight contact shadow (blur 4 to 6 px, 40 to 50%) and a wide ambient one (blur 16 to 24 px, 20 to 30%), both offset away from the light. An object without a contact shadow floats.
- **Gradient along the form.** A gradient follows the surface, never the bounding box. For a tube or strand, stroke one path several times: a wide dark edge, the base, a narrower light crown shifted 5 to 9 px toward the light, a thin broken gloss. For a slab, run the tones across its short side.
- **Material cues.** Matte: a soft ramp and grain at 5 to 8%. Gloss: a hard-edged highlight shape at 40 to 70%. Metal: bands, light and dark stops next to each other with no soft middle. Glass: dark centre, coloured rim, one window-shaped reflection and a small echo opposite. Fabric: a weave of lines at 10% and a soft fold. Paper: a near-white gradient, a hairline edge, a small tight shadow.
- **Detail at three scales.** Large forms you see at 200 px (body, lens). Medium parts at 600 px (plate, slots, name). Small marks only in a close-up (screws, engraving, crumbs, a status light). A drawing with one scale reads as clip art. Cluster the small marks; leave areas empty.
- **Line weight by role.** At most three weights, each with a reason: structure heaviest or filled, parts in the middle, hatching and guides under 1 px. In a set of icons one weight for all: 1.5 to 2 px at 24, round caps and joins, one corner radius.
- **Three faces, three tones.** In an isometric or three-quarter view, one projection for every part and one light: the top is the lightest tone, the side toward the light the base, the side away the dark. A thin light line runs along the front edges of each top. One shadow crosses the ground away from the light and has no end inside the frame.
- **Leaders to the part.** To name parts, run a 1 px line from each part to its name: one bend, a 4 px ring where it meets the part, the names on two straight edges, no line crossing another. One callout takes the focal colour. A table beside a drawing is not a callout.

Clip art is the sum of the misses: one fill a shape, an even outline, no shadow, centred and small. Fix three of the four and it stops.

## Characters and mascots

Drawn pages only. Pair: `assets/craft/pairs/mascot.html`.

- **Shape language.** One base shape, and every part a smaller version of it: a stone has round feet, round hands, oval cheeks, no corners. Make it slightly lopsided; symmetry reads as a logo.
- **A face that reads at 48.** Two eyes, a glint in each, one mouth: five marks, set wide and low. Each eye is at least 6% of the body's width, so it is 3 px at 48. Render the character at 48 and 24 px beside the large one; if the face is gone, enlarge it.
- **Pose from weight.** A pose moves the whole body. Lean 5 to 10 degrees, squash or stretch 5 to 15%, lift it off the ground. The ground shadow follows: smaller and paler in the air, wider when resting. Changing one arm is not a pose.
- **One rig.** Define body, markings, feet and each face once and reuse them. A pose is a transform plus limbs. Limbs separate from the body by tone, a step darker, not by an outline the body does not have.

## Illustrated scenes

Drawn pages only. Pairs: `assets/craft/pairs/quay.html`, `shop-front.html`, `game-hero.html`, `photo-stand-in.html`.

- **Layers with overlap.** Four to six layers, back to front, each partly covering the one behind. The order of drawing is the depth. Something in front must cross the subject: a crane over the cargo, a wall over the waterline.
- **Atmospheric depth.** Far is lighter, greyer and plainer; near is darker and sharper. Step the lightness 8 to 12 points a layer. Add a haze band at 20 to 40% above the horizon.
- **Palette of five.** Take five colours from the page's tokens: a dark, a mid, a light, the accent and one warm or cool counter. Every other tone is a tint or shade of these. Give the counter under 10% of the area.
- **Crop by the frame.** The subject is larger than its frame on at least one side and leaves it. A whole object centred with even margins is a catalogue shot. Put one small figure in for scale.
- **Lettering with depth.** A game's name is drawn, not typed: a face in three tones from light to dark, a line of light along the top of each stroke, a side two units deep, a dark outline, at 35 to 60% of the width. In pixel art everything stays on one grid; nothing is blurred or turned.
- **Stand-in with a subject.** On a drawn page, a room or street the world needs is drawn in two inks of the page with grain. On a photographic page a missing photograph is a library photograph of its subject or a type-led section, never a drawing; the file to shoot goes in the build report. A grey box with a word is not a placeholder.

## Product mockups: the bar

A phone screen or an app window on the page looks like a real, seriously designed product, never a cheap illustration of one. Measured on 246 shipped app screens (168 phone, 78 web):

- **Few words.** A phone screen about 45 words, never over 70; an app window about 110, never over 150 [mockup-words]. Words come as labels, names, numbers and dates; one sentence at most (a subtitle or a helper line). A mockup on a page shows less than the real screen, never more.
- **Icons in one colour.** Outline glyphs from one set at one stroke width, in the ink or a grey; the active tab filled. A second hue only where it means something: a real logo, a status (green done, red declined), a data series. Never a tile per colour [icon-rainbow].
- **The page's serious UI face.** The interface's sans, 3 or 4 sizes (phone: title 20 to 28, body 14 to 15, captions 12 to 13; window: body 13, headers 12), two weights, tabular figures. Never a playful, rounded or display face inside the UI, never mono outside code and IDs, never an eyebrow.
- **One accent or none.** On the primary button, the selected item, a toggle, the chart line. Shadows only on what floats inside the screen (a menu, a sheet, a toast).
- **The screen is the picture.** No frame, or a thin one: the screen with its 40 to 48 radius, a frame of 2.5% of the width at most (6 to 8 px on a 300 px phone) [device-bezel]. No reflections for show, no 3D render of a device or an object that explains nothing.
- **Nothing floats around the device.** No card, chip or note stuck on its edge or hugging it [device-satellites]; an overlay belongs to the screen (a toast, a sheet, a popover), inside its frame. What a satellite card would say goes on the screen or into the page's text.
- **No glow.** No coloured shadow, glow or light behind a window, a phone, a plan or a card: a 1 px ring and a black shadow at most [mockup-glow].
- **A chart or scale reads at a glance.** One series in one hue, six labels or so (never more than twelve), the page's labels 12 px or larger (11 inside a product view), no minor ticks; one headline number above it [diagram-dense]. An info graphic nobody can read is no picture.
- **Real.** True-to-life data (odd cents, times with minutes, ids, an ellipsis), one state (a selected row, a pending chip, a disabled button), one job a screen. Lines only where they carry meaning; 65% of real phone screens have none.

## Product views

Pairs: `assets/craft/pairs/product-window.html`, `phone-app.html`.

- **Whole screen.** Navigation with six or more destinations, a toolbar that says where you are (breadcrumb, switch, search), a main pane and a detail pane. One pane alone is a component.
- **Typical data, few words.** Five to eight rows of data the product would really show: names, paths, times, amounts, states, in two or three kinds, within the word limits of the bar above. Rows 32 to 44 px, text 12 to 14 px in three tones. Add a chart or a summary where the product has one.
- **One selected state.** One row is selected and the detail pane explains it. One item done, one next, the rest open. A screen where every row looks alike shows no moment.
- **One focal colour.** One colour marks what matters (the error, the selection, the next action) and appears five to eight times. Everything else is ink at three or four strengths. Tints for icons stay under 20%.
- **Micro-detail.** Counts, avatars, a keyboard hint, a status dot, a mono id, a bar under a number, a time. Each is under 20 px; a few make the view real, in the one ink and the one accent.
- **Nested radii.** An inner corner is the outer corner minus the gap between them: body 46, frame 6, screen 40.
- **Few lines.** Rows are apart by space or a quiet fill, never a rule under every row. A rule only where it carries meaning: a table header, one divider between panes. A border is the ink at 8 to 16%, 1 px, never an opaque grey. A floating window gets a 1 px ring at 12 to 15%, a tight shadow and a wide one in black (y 30 to 40, blur 60 to 80, 20 to 35%), never a coloured one.
- **Fill the frame.** A product window takes 85 to 100% of its container and may be cut by the section's lower edge. A phone is at least 300 × 600 px at 1440, its screen filled, and 75% of its panel's height. At a third of the frame the view is a thumbnail and its text unreadable.

## Devices

Pairs: `assets/craft/pairs/phone-app.html`, `camera.html`.

- **Device proportions.** A phone is about 1 to 2.1, corner radius 15 to 17% of its width, a frame of 2.5% at most, or none. A laptop screen is 16 to 10 with a base 2 to 3% thick. Take real dimensions when the product has them.
- **Screen first.** The screen sits inside a thin dark frame (or none) with a lighter 1 px inner rim. A status bar or an island makes it a phone, not a rounded rectangle. No sheen or reflection for show, no cards around it.
- **Grounded shadow.** A standing device has a tight shadow where it meets the ground and a wide soft one behind; a lying one a tight and a wide shadow offset the same way. Draw shadows before the object.

## Data pictures

Pair: `assets/craft/pairs/data-picture.html`.

- **Direct labels.** Name each series at its end, in its own colour, with its value. Name rooms on the floor and kilometres on the route. Delete the legend.
- **One emphasised series.** The series the sentence is about is 2.5 to 3 px in the accent with a fill fading to nothing. The others are under 2 px in grey. Equal weights hide the point.
- **Annotate the point.** Put a note with a short leader on the one or two points that carry the finding, and make the end point the largest mark. Set the finding as a headline figure above the chart.

## Type-led compositions

Pair: `assets/craft/pairs/type-hero.html`.

- **Scale contrast.** The largest thing is at least six times the smallest text, and there are three sizes at most. 148 px against 16 px is a composition; 30 against 14 is a caption.
- **Display setting.** Above 80 px: leading 0.88 to 0.96, tracking -0.03 to -0.045em. Set one word apart (italic, or a step in) so the lines make a gesture.
- **One dramatic move.** One thing only: a word printed across an object, a figure cut by the edge, a line that steps in. A second one cancels the first.
- **Optical alignment.** Align what the eye sees: pull a T or a quotation mark out by its overhang, 4 to 10 px at display sizes, so the stem sits on the margin the text shares.

## The section as a picture

Pair: `assets/craft/pairs/section.html`.

- **Focal point.** Decide the one thing the section is about and make it the largest and brightest. Arrange the rest around it. Two equal columns have no focal point.
- **Break the grid.** One element crosses a boundary or is turned 3 to 6 degrees. One. A picture that crosses its neighbour's or a band's edge carries `data-overlap` on itself or its figure. On a quiet page only a picture turns (a drawing, a photograph, a screen); a card or a line of text stays straight there, and the gate fails it (`tilt`).
- **Depth by layering.** Three layers or more: a ground with one light, the main object, something in front that crosses its edge. Nearer things cast a tight and a wide shadow, all in one direction.
- **Negative space as a shape.** Empty space is bounded on three sides by content, so it reads as a field. Space left over beside a small card is not composition.

## Sections built from parts

Pairs: `assets/craft/pairs/dark-hero.html`, `pricing.html`, `quote.html`, `proof-row.html`, `feature-grid.html`.

- **A quiet dark ground.** On a dark ground, keep the ground within five lightness points of black, with at most one step of neutral light and grain at 6%; never a coloured glow behind the product or around a card. The window's top edge is a hairline at 20%; its text is two steps dimmer than the headline; its shadow is black.
- **Plans as objects.** Each plan is a thing: a picture of what it includes, a name, one price at 64 px or more, one action. Draw the differences to one scale, as bars or dots with the value at the end. The recommended plan is larger, darker or raised, and carries the selected mark.
- **Quote with its context.** Set the sentence at 36 to 52 px with a hanging mark, and mark the phrase that carries the claim. Beside it put what the words are about: the person's own picture, screen or result, with a date and one measured figure. Name, trade and place go under it. Never invent the person.
- **Marks in one ink.** In a wall of customers every mark is in the page's ink at 70 to 85% and fits one box, in cells apart by space or on one quiet fill. Two cells go to the figure the names add up to. Fix a drawn wordmark's width with `textLength`. Real customers with permission, or no wall.
- **A picture in every card.** Each feature card shows its own moment of the product on more than half of the card, in one palette and one light. One card is two to four times the others. An icon in a tinted square is not a picture.

## Photographs

Pairs: `assets/craft/pairs/photo-hero.html`, `photo-set.html`, `photo-menu.html`, `photo-product.html`, `photo-project.html`, `photo-portraits.html`, `photo-fact.html`, `photo-grade.html`.

- **One picture carries it.** The lead photograph fills its section edge to edge, or at least 60% of it, and is cut by the frame on two sides or more. A strip under 300 px tall, or a rounded box at 40% of the width beside the text, is a thumbnail. A product stands on its own surface at the section's full height.
- **Crop for the subject.** Name the subject in three words, then set `object-position` (and a scale of 1.2 to 2 where the file allows) so it sits on a third and nothing of it is cut. Never leave the default centre. In a set, the same kind of thing has the same size in every frame.
- **The quiet area.** Type goes where the picture has least detail: sky, a wall, a dark slope, an empty table. Break the lines so they end before the subject. If the crop has no such area, crop again or set the words beside the picture, on a ground of the picture's own darkest or lightest tone.
- **Scrim only where needed.** No flat veil over a photograph. Where small text crosses a bright part, one gradient from 50 to 60% to nothing, 120 to 160 px deep, under that text alone. A label on the picture carries a soft shadow of its own instead.
- **The phone crop.** Use `picture` with a source under 700 px: a frame of 3 to 4 or 4 to 5, the smaller file (the large one at 2x), its own position. Find the quiet areas again; a sentence that sat on the left slope may belong in the sky at 390. The subject must be free of text at both widths.
- **One light across a set.** Put one grade on every photograph of a page (`tools/grade.mjs`; neutral-match or warm-film at 0.5 to 0.85, duotone for people), then set each picture's exposure in stops until whites and darkest tones agree side by side. Give the one that still differs the smallest frame, or drop it.
- **Rhythm of sizes.** Three to six photographs get three sizes, about four, two and one in area, on one grid with one gutter of 12 to 16 px and shared outer lines: one height in several widths, or one large beside two stacked. Equal boxes are for goods to compare, nothing else.
- **Detail beside the whole.** Next to the picture of the room, building or dish, set a second one three to four times closer: a joint, a handle, a crust. Lay it 60 to 120 px across the large picture's edge and mark it `data-overlap` (the gate's `spill` reads an unmarked overlap as a box that ran out of its panel). Under it, the facts as short rows apart by space, not as a sentence.
- **The picture proves a fact.** Put each photograph beside the statement it shows: the road beside the directions, the drink on its row of the menu, the vegetables beside the box's list. Write one or two of the facts onto the thing itself with a ring and a hairline. If the picture could be swapped for another with no change of text, it proves nothing.
- **One series.** People are shown in one frame, one scale (the head, or the working hand, the same width and on one line in each), one ground tone and one grade, with the name on a shared baseline. Circles cropped at the centre of unrelated pictures are not a team. A library face never stands for the client's people; hands at work can, until the portraits arrive.

## A finish checklist

Ask these of every visual in a 2x close-up.

1. Filled black, is it recognisable?
2. Where is the light, and does every part agree?
3. Does each main form have three tones?
4. Is there a contact shadow where it touches the ground?
5. Do gradients follow the form?
6. Can you name the material of each part?
7. Is there detail at three scales, and are there calm areas?
8. How many line weights, and what is each for?
9. Does the subject fill most of its frame, or leave it?
10. Does something overlap something?
11. Is exactly one thing the focal point, and one colour the focal colour?
12. Does a screen have navigation, five to eight rows, one selected state, and few words (45 on a phone, 110 in a window)?
13. Are rows apart by space (a rule only where it carries meaning), every border 1px at 8 to 16% ink, and all radii nested?
14. Is every label on the thing it names?
15. Is the largest size six times the smallest?

## How to look at your own work

1. Render at device pixel ratio 2 and crop each visual to itself (`scripts/inspect.mjs index.html --round`). Judge the crop, not the page.
2. Answer the finish questions for its kind (`references/craft-checklist.json`) and set the crop beside the finished half of its pair at the same size.
3. Write down what reads cheaper, in measurable terms (tones, shadows, size in frame, rows, weights), fix those only and look again. After five rounds, draw less: a smaller idea executed fully beats a large one left crude.
