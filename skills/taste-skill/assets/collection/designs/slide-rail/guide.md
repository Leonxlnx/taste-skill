---
name: slide-rail
description: "Build a kinetic photographic index with numbered slides that part around the selected image. Use it for collections, catalogs or portfolio previews."
---

# Slide rail

## Use the working template

Numbered mounts part to reveal a single photograph. Its name and credit travel with the image as neighboring slides lift in sequence.

Tap a visible number or photograph, drag through the stack, or use the arrow keys. Home and End reach the outer slides. Escape returns to the starting image.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace the photographs in Items, then edit each name and credit. The frame uses a centered crop unless you set Fit to original.
- Tune the spacing and lift for your collection. The initial position runs from 0 to 1 across the list.
- Use the stamp for a date or revision. Increase Stationary to keep the current slide centered above a comparison.

## What to preserve

The observed diagram sends a gap through a line of upright plates. The nearest plate lifts first, its neighbors follow and the far end stays compact. Keep that sequence recognizable in the index. The selected photograph owns a clear space, with enough of the adjacent pictures and their numbers visible to invite another choice.

## Implementation

- Use the supplied mount in a bounded parent. Start around 2:1 on desktop and near square on phones. A height of 280 pixels gives a compact preview. Larger frames make captions easier to read.
- Turn the fractional selection into a signed distance for every item. Use it to change the projected width, lift and inset independently. The midpoint between adjacent indices is the handoff. Separate the two leading mounts before reversing their depth order.
- Draw the farthest items first. Make the exposed edges follow the same projection as the numbers and the photograph. Hit test the transformed faces in reverse draw order.
- Keep the selected image stationary when idle. At narrow widths, let the banks extend beyond the host while the selection stays near the center. A swipe to the left reveals the next image. With the whole rail in view, dragging to the right advances the selection.
- Keep arrow navigation and the full title, credit, position and image description on one accessible slider. Use the same selected record for the visual and for assistive technology. Skip interpolation with reduced motion.

## Brand and content controls

Fill `items` with 1 to 48 records. Each has a `src`, a short `name`, a `credit` and an `alt` description. Use your own photographs and confirm the credit and description for each replacement. Keep the collection `label` concise. The mount fits two title lines and a single credit. Use `unavailable` to localize the missing-image message.

Set `fit` to `cover` for the centered 3:2 crop or `original` to see the entire image. Use the three colors for mount stock, the active number and the aperture backing. Check the contrast of `ink` against the stock. Choose a main `font` for names and credits and a `captionFont` for the index.

Set `pointerX` to the desired zero-based index divided by one less than the number of items. Use zero for a single image. Adjust `spacing` for the bank width and `clearance` for the extra exposure beside the selection. Tune `angle`, `tilt`, `thickness` and `scale` for the projection. Change `amplitude` and `falloff` for the lift wave. Set `lag` to zero for immediate response.

Listen for the bubbling `slidechange` event on the parent. Read the zero-based `event.detail.index` and a copy of the active record in `event.detail.item`. Use that value to update a linked detail view. Call the returned cleanup function before remounting.

## Example adaptation

Browse a set of mountain photographs. Each mounted image carries its photographer’s name. Selecting the next number raises a new print and leaves the previous one in the stack.

## Acceptance check

Choose both endpoints and reverse direction between adjacent slides. Check projection, label placement and click targets through the handoff. Test a portrait, a long title, one missing photo and a single-item list. On phones, check that a vertical gesture still scrolls the page. Return focus to the rail, press Home, End and Escape, then check reduced motion and disposal.

## Reference

[DeepBook](https://deepbook-v2-wip.webflow.io/) · [Awwwards](https://www.awwwards.com/sites/deepbook) · [Recording](https://www.awwwards.com/inspiration/various-illustration-animations-deepbook) · Site of the Day · Nov 3, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.


## Link a selection to a second view

Dispatch `new CustomEvent("selectversion", {detail: 2})` on the mounting element to choose the third slide. Keep external controls in sync with `slidechange` and its zero-based `detail.index`. Each item can have a short `stamp` in the upper corner. Omit it to use the series label. Set `serialPrefix` to V for version numbers or use an empty string. Set `stationary` near one when another subject stays centered beneath the rail.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Stride · Fünf Dias

Five numbered slides share a keyboard and touch rail. Each choice sets the photograph, attribution and saved JPG.

Supply items with src, name, credit and alt. Start at the saved pointerX. Tune spacing, angle, tilt, amplitude, clearance, stationary, scale and lag. Send selectversion from editorial links and handle slidechange for every input path.

Pick and download one of the credited skate photographs in either format.

### Foldback · Leuchttisch

Move between five dated proof mounts for either rider. The selected print sets the active pair and JPEG.

Set items with src, name, stamp, credit and alt for all five grades. Use fit original, set pointerX from the initial revision, tune scale, spacing, angle, clearance, tilt, amplitude and lag. Set paper and colors to the work surface and proof stock. Link selectversion and slidechange to one selection.

Identify the desired edit by its photograph and save time.
