---
name: paired-photographic-seams-moving-in-opposite-directions
description: "Build an independent gallery using paired photographic seams moving in opposite directions. Fit each image pair to a separate vertical strip."
---

# Paired photographic seams moving in opposite directions

## Use the working template

A paired botanical study combines flower and mushroom details. The second photograph belongs to each record, so both diagonals travel together when the viewer drags.

Drag, tap either corner or use the arrow keys to advance paired photographs. Set the center divider, resting proportions, horizontal and vertical focal points and the lag behind each cut.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use two views at substantially different magnifications. Assign the wider one to backImage and move backX or backY until its contour survives the narrow crop.
- Keep aperture just over one half to compare surfaces equally. Increase it to make the other pair visible as a narrow strip.
- To link two galleries of the same samples, dispatch sample:seek on the mount with detail.index (zero-based). Read sample:change, with detail.index and detail.name, from the mount. Match by ID when your views have different sort orders.
- Set fullBleed to true to keep a complete pair on screen at rest. Dispatch seam:seek with detail.frame between 0 and item count minus 1, including fractions between pairs. A null detail, direct manipulation or a keyboard action releases the external position.
- Set turnPortrait to put the second picture beneath the first on tall surfaces. The seam then travels sideways so the whole subject has space.
- Stitch aligns both panes to one common crop. Use one src per item. The x and y focal point applies to both. At rest the two edges meet precisely, even after the orientation changes. Set the gutter to zero for a continuous picture.
- The optional fastener binds the two images on a colored tape. Set fastener and fullBleed true, gutter to zero, and showType false. Use tapeColor and pullColor as six-digit hex inks. The jaw opens slightly as a new pair travels into place. Set zipOpen between 0 and 1 and teethScale for the size of the metalwork.
- To sync the join to your own progress, dispatch seam:open on the mount with detail.opening between 0 and 1. Send null detail to resume the default. The orientation follows turnPortrait. This adaptation was drawn for the local Bündel handover, it is not an asset from the reference site.

## What to preserve

A close view of an eye fills the upper left and a large leaf fills the lower right. The opposite corners show narrower image fragments. A continuous central join separates the two stacks while their horizontal seams sit at different heights.

## Implementation

Fit each image pair to a separate vertical strip. Set a common divider and give each strip its own aperture height. Animate the two seams in opposition, leaving a minimum preview of the next photograph in each column. Translate the images more slowly than their clipping boundaries. Maintain independent focal coordinates so important details remain visible during movement. Use matched color, scale or texture across the diagonal to make the two highlighted images read as a pair.

## Brand and content controls

Expose image pairs, orientation, column ratio, minimum glimpses, seam offset, direction, focal positions, easing and a static layout.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Pair close studies of sailcloth with the surfaces of the coastline, moving the seam from an eyelet to a similar rock formation.

## Acceptance check

Check tall crops, two entries and many, reverse gestures and failed images. Keep image descriptions in logical pair order.

## Reference

[Springs](https://springs.estate/) · [Awwwards](https://www.awwwards.com/sites/springs) · Site of the Day · Mar 8, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### nachbild · Bildpaare

Two different distances on the same shoreline are indexed together.

Build pairs from the same roll. Place a subject in each half by setting the two independent focus positions.

Use a constant divider to leave the adjacent takes visible. Link the active record to the numbers under both frames.

### Ofen Drei · Crust and crumb

Follow the full loaf and its cut face through the three breads.

Keep each pair in one item. The cut face follows the opposite direction so both views stop beside the same description.

Replace the two photographs together. The wider panel holds a loaf against warm paper. The narrow panel holds a slice against the bakery ink.

### Gegenzug · Zwei G

Find the two faces inside the festival emblem before the same gesture appears on stage.

Use the same original silhouette and opening width as the printed signature. Register one subject per side and let the middle gutter show through.

Two opposite photo stacks move from rehearsal to stage on arrival. Reversing the scroll brings the stage pair home. Keep the end frame on reduced motion.

### Saum · Der feine Rand

Auf der einen Seite steht der Tellerstapel, auf der anderen liegt der Rand der großen Form. Beide Bilder wechseln die Seite.

Wähle die Ausschnitte so, dass die braune Engobe in der Aufsicht und im Profil sichtbar bleibt. Halte die Bildflächen bündig.

Lass die Aufnahmen nur einmal gegeneinander gleiten. Die Bildunterschrift bleibt darunter auf dem Papier stehen.

### Kante · Stoff und Raum

The two photos move in opposite directions from the enlarged weave to the upholstered piece in the room. Three pairs at the same scale change on scroll.

Supply a front and back image for each fabric. Set fullBleed and turnPortrait. Send seam:seek a fractional frame, leaving small pauses on each pair. The seam changes axis on a phone.

The first impression gives both the size of the threads and the size of a seat, curtain or throw.

### Fern · Bergpanorama

Two moving crops cross into the same selected landscape before entering quiet listening.

Set stitch to true and use one source for both faces of each item. Set matching focal points. Set speed to zero to drive via seam:seek with a fractional frame, or allow the standalone edition to run. Use turnPortrait for tall compositions.

Resolve two halves into one continuous view when the visitor reaches the selected photograph.

### Bündel · Bildpaare im Reißverschluss

Pairs from the actual sample project meet behind a drawn zipper. The seams move in opposite directions and return to the selected example pair.

Give items a src, backImage and a focal point for each half. Turn fastener and fullBleed on. Set showType off and gutter to zero. Match tapeColor and pullColor to the brand, choose teethScale and zipOpen, then link seam:open to progress for an external scroll or a single gesture. The page uses a separate zipper.mjs pass so that its opening clears the real action button.

Show the actual photographs and keep the first file action on a solid blue field.

### Stride · Fuß aufs Deck

Two street photographs slide in opposite directions between a full view and a pair of enlarged soles. The same button, pointer drag and keyboard operate the join.

Give each item a src and backImage with independent x, y, backX and backY focal anchors. Render the second pair with impression in action.mjs. Use fullBleed, showType false, gutter, swipe, duration and divider. Drive the entrance through seam:seek. Release it on direct input and synchronize the button through sample:seek and sample:change.

Compare the deck contact in two shoes before choosing a photograph.

### Foldback · Abzug und Endfassung

Look at the entire selected version beside the latest one. A change cuts the prints in opposite directions and leaves the latest monochrome crop on view.

Give each item its earlier src and the same final backImage. Use fullBleed and turnPortrait with equal panes, zoom 1, divider 0.5, showType false, speed 0 and wash 0. Match the host to two complete photographs. Tune gutter and duration. Send sample:seek with the selected index.

Check both whole frames before saving a separate JPEG.

### Tally Radio · Zwei Fenster

Opposing bands of streetlights, a passing train and a moonlit walk join the first track to its reprise.

Use two items with local image pairs and independent focal positions. Set divider .5, parallax .23, wrap false, fullBleed true, turnPortrait false and speed 0. Seek seam:seek with the eased entrance fraction. Keep the final view for reduced motion.

Connect the return of a three-note phrase to the last part of the journey.

### Shoal · Schwimmbewegung

Whole animals move in opposite directions and meet again as close views of the same fringe and the same comb rows.

Supply two items, with src for the moon jelly and backImage for the comb jelly. Derive the close pair from source coordinates in crop. Keep fullBleed on, turnPortrait off, divider at one half and showType off. Use seam:seek for entry and sample:seek for the wide and close choices. Release the scroll position when a visitor uses touch, a key or a button.

Compare the two groups in one view before selecting the right group for a sighting.
