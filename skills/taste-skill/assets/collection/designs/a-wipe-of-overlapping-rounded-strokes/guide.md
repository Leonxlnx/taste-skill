---
name: a-wipe-of-overlapping-rounded-strokes
description: "Build an independent effect using a wipe of overlapping rounded strokes. Define paths crossing the viewport in an oblique direction, with slight bends starting outside the frame."
---

# A wipe of overlapping rounded strokes

## Use the working template

A few overlapping swaths of paint cover a street scene. An image swap happens while the frame is completely occluded. The cutout can be your logo.

Play forward or scrub to either edge. Set paint width, angle, overlap and the stagger between strokes. Drop an alpha mark into the advancing edge.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- For a single-color passage, repeat the same ink across your palette. Use a high-contrast cutout and avoid fine details near the rounded tip.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.
- Use edgeOnly to paint just the cutting edge between photos. Set run in brush widths, place the emblem with accent and leave speed at zero when using image:seek.

## What to preserve

Several thick yellow strokes with thin dark outlines run from the lower left toward the upper right. Their rounded ends arrive at separate distances. A small four-point cutout sits near one advancing tip.

## Implementation

Define paths crossing the viewport in an oblique direction, with slight bends starting outside the frame. Measure the projection of all four corners onto the path axes. Lay enough strokes side by side to cover the perpendicular span, accounting for the round caps and overlap. Animate their lengths from staggered starts. Draw each outline immediately before its fill to preserve the layered boundaries. Hold the full cover for one frame before changing the underlying media. Reverse the order of departure.

## Brand and content controls

Control the number and width of strokes, angle, bend, outline, palette, terminal marks, stagger, travel profile and transition callback.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Switch a skate studio’s two seasonal lookbooks with broad curves based on the paint lines of the featured boards.

## Acceptance check

Scrub through the midpoint at every common aspect ratio. Check all corners for uncovered pixels and offer an immediate change for reduced motion.

## Reference

[Sowieso Wero](https://sowieso.wero-wallet.eu/nl-en/merchant) · [Awwwards](https://www.awwwards.com/sites/sowieso-wero) · Site of the Day · May 29, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### stielgut · Two papers

The sleeve on the bench makes way for a pair of envelopes.

Use photographs with a common gesture. Match the angle of the strokes to the paper fold and set the three inks from the paper samples.

The leading stroke has a cutout of the approved symbol. A full cover hides the change of photographs.

### schnute · Vom Hof zum Kanal

Two places remain recognizable even halfway through the cut. Only the leading edge is painted.

Choose separately cropped photographs and protect both faces. Enable edgeOnly, place the emblem with accent and limit stagger so the strip travels as one edge. The run control is expressed in brush widths.

Set speed to zero and follow off. Send image:seek with a normalized scroll position. Remove the first caption before the trailing picture reaches it. The static version can show the first photograph and caption.
