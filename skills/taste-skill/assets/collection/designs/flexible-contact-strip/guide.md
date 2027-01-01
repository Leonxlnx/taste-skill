---
name: flexible-contact-strip
description: "Build an independent gallery using flexible contact strip. Build one subdivided horizontal mesh."
---

# Flexible contact strip

## Use the working template

A moving photographic contact strip. The frame boundaries share a warped mesh so a wave travels through adjacent pictures together.

Move the pointer to bend the top and bottom seam. Drag horizontally or use the keyboard to advance slides. Set resting proportions, displacement, spacing and warp radius.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The focus point is independent of the selected image. Use radius to spread its influence across nearby frames.
- Keep spacing at zero for a continuous ribbon. A thin gap makes each cell legible while the mass moves.
- To link two galleries of the same samples, dispatch sample:seek on the mount with detail.index (zero-based). Read sample:change, with detail.index and detail.name, from the mount. Match by ID when your views have different sort orders.

## What to preserve

A narrow band of photographs is pinched at one point and fans open at another as its contents travel horizontally. The image boundaries bend together along the moving seam.

## Implementation

Build one subdivided horizontal mesh. Assign an image span to each cell in a padded texture atlas. Near the pointer add a shallow sine offset to the top edge and its inverse to the bottom. Adjust local horizontal scale with a smooth bell curve. Evaluate shared vertices once per column to avoid cracks. Keep a second copy of the sequence just beyond the frame.

## Brand and content controls

Expose cell aspect, strip height, displacement radius, spacing, scroll speed and per-image focal points. A static strip can serve as the keyboard index.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Use seven process shots from a print shop in a 76 pixel high band that widens around the sheet under inspection.

## Acceptance check

Check adjacent edges at maximum bend, atlas bleed at the wrap and the flat native scrolling fallback for reduced motion.

## Reference

[Mario Roudil](https://marioroudil.com/) · [Awwwards](https://www.awwwards.com/sites/mario-roudil) · [Recording](https://www.awwwards.com/inspiration/loader-mario-roudil) · Site of the Day · Apr 10, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Dessau · Kornhaus

A curved strip moves between the lettering, the winter garden and the dance hall.

Set items with src and name. Choose first, aspect, strip, pinch, radius, stretch, gap and focus to echo the bend without losing the facade. Listen for sample:change and send sample:seek with the selected index.

Keep exterior, lettering and interior in the same gesture and open any selected view with its credit.

### Kante · Stoffverzeichnis

A continuous cloth ribbon carries all six materials through the last page and back into the catalogue.

Mix larger close-ups with the other scans. Use a pinched unbroken strip and connect the current fold to the same selection as the swatch rail.

An image in the endpaper can take the visitor to its named sample without searching the page again.
