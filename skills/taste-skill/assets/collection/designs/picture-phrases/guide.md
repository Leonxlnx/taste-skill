---
name: picture-phrases
description: Compose short labels and original square image motifs as one wrapping typographic line. Fits compact ingredient lists, categories and editorial indexes that benefit from distinct art per term.
---

# Compose words and image patches

Start from the customer's own category names and an image library. Identify a visible feature for each word before picking colors. The pulp of a lime can generate translucent facets. A bicycle wheel can generate a different radial print. A woven pattern may want a simple repeat. A portrait should stay whole.

## Establish a common unit

Let one square of artwork have side **H**. Put every label on a field of the same height. A useful starting point for a modern grotesk is a font size of 0.70H, tracking of −0.043em, 0.31H of space on each side and a gap of 0.112H. Measure real text including spacing. Check the cap height against the image rather than adjusting by character count.

Round the longer word fields to a radius of 0.5H. A smaller 0.13H corner on the darkest patch changes the cadence without adding a control. Work with an almost white ground, three pigment colors sampled near the photographs and one deep neutral. Use dark ink on the light colors and pale lettering on the dark patch. Keep the squares directly on the same baseline as the word fields. Avoid shadows, outlines and unrelated symbols.

## Make original image motifs

Choose the crop before scaling the patch. Record the center `(x,y)` as fractions of the original width and height and the crop diameter as a fraction of the shorter dimension. For a nearly circular object, measure the two sides of the rind and take their midpoint. Keep the coordinate system tied to the image when the type wraps.

- A zero-segment tile shows the square crop. One segment clips a disc. For two or more, clip a sector centered on the negative X axis with an angle of `2π/n`, draw the photo into that clip, rotate the coordinate system by the same angle and repeat. This can rebuild a complete motif from one well-lit edge of an object.
- For a lime photographed at the right edge, put the center near `(0.95, 0.59)`, sample about 1.34 times the short image side and repeat the left-facing 60° wedge six times. Check the entire wedge against the photograph boundaries. Empty corners outside the sector are harmless.
- Translate each sector outward by `separation × radius`. Divide its diameter by `1 + separation` before drawing, so the outside contour stays inside the tile. Use a single strong background or four to six alternating checks when they reinforce the silhouette.
- Change one visual variable per tile. A split grapefruit, a pinwheel of lemon slices, a lime rosette and a four-disc orange print give four different readings of the same material. If the customer's image already has a strong pattern, let it do the work.

## Make the wrapping depend on the words

Treat a word and its picture as a unit. Either can come first. In units of H, add the measured text width, twice the padding, the internal gap and one square. Keep the original reading order.

For every feasible row count, find a partition whose longest row is as short as possible. A prefix sum of unit widths plus gaps gives the length of any contiguous run. For each end position try all previous breaks and minimize the larger of the preceding rows' best length and the length of the last run. Backtrack the breaks. Score a layout with `min(availableWidth / longestRun, availableHeight / (rows + gaps))`. The largest score gives the shared H. Recalculate after font load, a resize or an edit. On a narrow phone this often gives one intact pair per row. If one name drives everything below a readable size, use the customer's short label or allow more rows.

## Give the interaction a purpose

For a product index use native links to the real destinations. For a photo study, use one button around each pair. The example uses a circular reveal from the center of the motif to show the original photograph in the same square. Keep the word still. A radius of 72% covers a square's corners. Support Enter, Space and tap, show focus, update the pressed state and disable the transition when reduced motion is requested. Avoid a photo toggle if both states look the same.

For a **textile archive**, set “Indigo” beside a square of dye folds, “Twill” beside a two-by-two repeat of the weave, and “Warp” beside a tightly framed loom. Choose periwinkle, flax and midnight as the type fields. Keep the loom uncropped enough that the threads remain visible. Add a fourth label with a different length. Verify that every square remains attached to its own term and that rows share a single height at 390px and 1120px. Replace the first photo and recheck its crop, every clickable region and the reading order.

## Observation

The [Figma website](https://www.figma.com/) appears in this [captured product section](https://mobbin.com/sites/sections/550d1486-8b08-4b63-9610-db24b90b2530) observed December 28, 2026. Its short product names and graphic squares share a height. The citrus photographs, radial cutting system, automatic wrapping and photo reveal were developed for this example.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Lemon Growth Stages

A grower’s guide follows a lemon shoot from the first leaves to harvest.

Each print picks out a new detail on the shoot. Five leaves form a pinwheel, followed by a white blossom and four green lemons. The dark green label and yellow wedges mark harvest.

Center the first crop just to the right of a leaf so its tip fills one of the five wedges. Keep one blossom inside the next circle and set the fruit tile to two columns. Open each tile to check how the transparent branch sits over the print.

### Underwater Field Guide

Club members open four prints to spot a turtle, kelp and two kinds of jelly.

Each photo comes first so the prints line up when they stack. The turtle and moon jelly each fill a single circle. Six slices of kelp and four pink comb jellies give the other two prints a repeating pattern.

Keep the turtle’s flippers inside the circle and aim the left edge of the kelp crop at a sunlit frond. Set the last tile to two columns with four checks per side. Use short, two-word names and test the stack at 390 pixels.
