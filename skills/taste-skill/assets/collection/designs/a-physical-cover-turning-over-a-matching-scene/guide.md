---
name: a-physical-cover-turning-over-a-matching-scene
description: "Build an independent gallery using a physical cover turning over a matching scene. Construct two thin boards, a folded spine and a recessed block of pages from user artwork and dimensions."
---

# A physical cover turning over a matching scene

## Use the working template

A series of miniature exhibition catalogues photographed against the same works that fill their covers. The page block, cloth spine and printed boards have different dimensions, lighting and textures.

Adjust thickness, trim, aspect ratio, camera pitch and roll. Change the jacket artwork, type, color and background wash.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The scene and cover share one input. Each book also has a back image, title, caption and credit. Disable Show type to use finished jacket art.
- Set spin to zero for a fixed pose. Drag to turn from one volume to the next. Inspect the front, back and page stack by adjusting Angle.
- To link two galleries of the same samples, dispatch sample:seek on the mount with detail.index (zero-based). Read sample:change, with detail.index and detail.name, from the mount. Match by ID when your views have different sort orders.

## What to preserve

The narrow spine of an angled book is visible over a painting. Later samples show a broad cloth back and several front covers. The page block is a third material with its own inset. A different painting fills the field behind each volume.

## Implementation

Construct two thin boards, a folded spine and a recessed block of pages from user artwork and dimensions. Register the spine hinge to the inner edge. Interpolate a single rotation between front, spine and back around the volume’s center of mass. Pair every object with an independently cropped setting and sample its light to tint the page edges. Frame by the bounding sphere of the whole volume.

## Brand and content controls

Expose cover faces, back and spine assets, setting, thickness, hinge rounding, presentation poses, light angle and drag limits.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Present field notebooks over photographs taken along their corresponding walking routes.

## Acceptance check

Confirm front and back orientation and spine reading direction. Include stills and labeled controls for users who choose reduced motion.

## Reference

[Stripe Press](https://stripe.press/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Anschlag exhibition guide

A visitor’s shortlist becomes a set of three catalogue covers.

Each front shows a selected poster. The back previews the following work in the visitor’s own order.

Use a shallow spine for a short guide. Keep the original lettering on the cover and put provenance in the downloadable index.

### Kante · Stoffpaare

Three physical-looking sample books have a furnished room on the front and a companion sample on the back.

Set a distinct front and backImage on each book. Hold a slight angle at rest and use sample:change or sample:seek to connect one spread with one pair.

One choice places both materials beside a room photograph for comparison.

### Goldberg · Notenausgabe

The print preview turns to the first and last pages for the selected piece. The cover and select box stay in sync.

Supply a front and back image in each item. Match aspect to the sheet. Use sample:change to move the print selection and sample:seek when a different movement is picked on the reading desk.

The first and last pages provide a quick check before printing. Every intervening system remains available in the full score.
