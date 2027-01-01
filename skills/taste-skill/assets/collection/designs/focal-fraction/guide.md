---
name: focal-fraction
description: Build a photographic fraction or chapter selector where every unit keeps a place around the circle and only the counted units connect to the center.
---

# Radial photo fraction

Use this for one proportion with an intelligible whole, or one current position in a short visual sequence. A viewer should be able to check the number at the center by counting filled endpoints and comparing them with the complete ring.

## Decide what the points mean

Read the brief and inspect the supplied material before choosing the count.

- Is the numerator measured or chosen? For a published statistic, bind the exact numerator and denominator to the data, keep the image fixed and disable selection. If every point represents an ordered chapter, derive the denominator from the chapter list and let the visitor move among them.
- Does the brand have a uniform set of photographs? Give each chapter an image and a short accessible title when it does. For a single image, use the same photograph throughout. Avoid manufacturing extra chapters to make a denser dial.
- Does the palette have a light signal color that survives over the brightest shot? Put that color on the numerator and terminal point. Test an unfilled circle on both the darkest and lightest parts of the chosen crop.

## Construct the drawing

Use a relatively positioned clipping region with an image plane, a single veil, a centered text group and a positioned layer of rays and controls. Keep the labels actual text. All dimensions below are relative to the host.

1. Let `s = min(width, height)`, `R = .39s` and `C = (width/2, height/2)`. Set the initial angle independently of the count. Starting just left of vertical gives the first two points room around twelve o'clock.
2. For each zero-based index `i`, use `a = angle + 2πi / n` in radians. Set `u = (cos a, sin a)`. The center of a point is `C + R u`. Use the same angle for the point and its ray. Never round their positions separately.
3. Compute the neighbor distance as `2R sin(π / max(2,n))`. Keep the visible dot diameter near `.116R`, below 56% of that distance. Use a roughly 1.2 px outline, reducing it when a dot is smaller than 5 px. A touch target can be much larger than its visible dot, up to 44 px when the spacing allows.
4. Reserve a circular opening `G ≈ .36R`. For `i < value`, draw a ray from `C + G u` to `C + (R - d/2)u`. At zero, leave every ring hollow. At full count, every endpoint connects. The last connected point gains a narrow halo. Make both numerator and halo use the signal color.
5. Typeset the numerator at about `.28R`. Lower the denominator toward the baseline at about half that size. Separate them with a thin oblique stroke. Measure the rendered group once the font has loaded and reduce the type until it fits inside `1.59G`. If a photo title makes the center too tall, remove the title visually and retain it in the accessible name.

## Material and motion

Use a full-bleed photograph with a quiet value near the middle. Store its crop as two percentages per image. Zoom about that focal point only when the subject would otherwise intersect the count. Keep the lightest detail of a bright subject just outside the clear center. For deep water, a midnight-blue veil near 30% opacity leaves pale tissue and suspended particles visible. Apply a second, softly masked shade under the fraction when that area is bright. Warm ivory dots and a peach count stay legible together. For a snowy expedition, begin with a broader dark veil or a darker line system and test every endpoint against the actual crop.

Show the complete result on first paint. On selection, grow or withdraw each affected ray from its inner end and fill the corresponding dot as the ray reaches it. Stagger affected indices in travel order over a fraction of a second. Reverse the order when moving back. Crossfade only when the requested photograph has loaded. Ignore any earlier load that arrives late. Leave unrelated marks stationary.

For navigation, use a named radio group with a roving tab stop. Arrow keys move one position, Home and End reach the extremes. Clicking a point should produce the same state as selecting it by keyboard. For a fixed statistic give the group a single accessible image label including the subject and fraction. Keep the whole drawing visible with reduced motion and apply changes immediately. Disconnect size observation and image listeners on removal.

## Change the subject

For a field team's equipment inventory, suppose an actual count finds 7 inspected cameras among 12. In this implementation, use `total: 12`, `value: 7`, one photograph in `items`, `showTitle: false`, `interactive: false` and a descriptive `label`. Use a dark close-up of the lens barrel, start the first point at −75 degrees and borrow a warm signal color from the aperture markings. Moving to eight inspected cameras changes only the value. For a photo essay, omit `total`, supply ordered image records, and let `items.length` determine the point count.

## Review

- Check zero, one, all and a two-digit denominator. The number of solid endpoints must exactly equal the numerator.
- Resize from a wide display to 390 px and verify that the circle stays circular. When neighbors no longer permit unambiguous touch targets, prefer a fixed fraction. Very dense counts call for another representation. This implementation keeps the exact text and omits the ring above 180 points.
- Choose several nonadjacent images quickly. The final crop, title, checked point and fraction must agree. Verify the fixed mode has no focusable points.

## Attribution and scope

The [Walton Family Foundation report](https://opportunity.waltonfamilyfoundation.org/) and its [Awwwards entry](https://www.awwwards.com/sites/where-opportunity-takes-root) (Site of the Day · Nov 28, 2026) were observed on December 28, 2026. A survey result sits over a photograph, with clockwise fills and fine connecting rays. The open center, underwater sequence, selectable positions and image transitions are adaptations. Supply licensed photographs and verified figures for a client project.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Painted Dish Archive

Five of the seven painted dishes in this Met selection have a stonepaste body.

Each point represents one dish. The Met lists stonepaste for objects 444886, 446538, 446657, 452208 and 452297. The two hollow circles represent the glazed earthenware dishes, 444878 and 451065.

Recheck the medium in each record when the selection changes. Set value to the stonepaste count and total to the number of dishes. Keep interaction off for a fixed tally. Center the blue medallion of object 452208 under the numerals and place the hollow circles in the pale glaze above it.

### Traverse Atlas

Survey crews practice identifying eight features to mark on a map.

The eight points borrow the spacing of a compass. A cyan marker shows the crew which photograph they are discussing. The first three frames cover a village, a boardwalk and a hut. The next five move from forest to shoreline.

Set the first point at the top and leave total unset so the count follows the photo list. Give each feature a short field label. Check the phone crop of the hut and keep its roof to the left of the number.

### Painted Dish Archive · Zwei Werkstoffe

Count the stonepaste and earthenware pieces in the seven dishes. The active material filter changes the photograph and the highlighted marks.

Use total for the seven works and value for the current count. Set items with title, src, focusX, focusY and zoom. Set interactive to false and showTitle to true. Use radius, innerGap, dotScale, lineWidth, shade, opacity and centerShade to keep the fraction readable.

Give the material counts a constant denominator while the row below changes.

### Stackprint · Paketgruppen

A fraction compares each group with every declaration. The current line drawing remains visible through the radial marks.

Set total and value from the parsed fields. Feed items the generated crop and adjust opacity, centerShade, radius, dotScale, innerGap, ink and highlight. Use interactive false for the figure and let the four external group buttons choose the field. Bind the adjacent list action to that same key.

Account for repeated package names across groups and open exactly those rows in the package table.

## Additional variant

Let the data set the number of spokes. The center is clear for a photograph, a brand asset or the current value in HTML. Keep an accessible text equivalent beside this decorative graphic. Use a square positioned host and make short labels readable at its smallest size.

```js
import { radialKey } from './designs/focal-fraction/dial.mjs'
const key=radialKey(document.querySelector('.harvest'), {
  labels:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
  center:125, radius:228, ink:'#922108', empty:'#c79263', text:'#243718',
  active:[6,7,8]
})
key.set([4])       // show May when reading the May entry
key.set()          // restore the harvest period
// key.destroy() on unmount
```

Connect it to an existing list or chart. Keep units, labels and full values available even without motion. The example uses calendar months. An inventory count, a release schedule or a taxonomy can drive the same marks.
