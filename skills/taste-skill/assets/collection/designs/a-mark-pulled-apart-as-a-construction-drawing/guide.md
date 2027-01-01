---
name: a-mark-pulled-apart-as-a-construction-drawing
description: "Build an independent effect using a mark pulled apart as a construction drawing. Ask for a vector mark divided into meaningful shapes."
---

# A mark pulled apart as a construction drawing

## Use the working template

A typed letter or supplied mark breaks at your chosen registration heights, exposing the same outlines in a displaced construction drawing. Both faces and the bridging wires share the original contours, including counters.

Scrub the separation of the slices. Set each cut height, wire spacing, oblique projection, thickness, legend colors and rule visibility.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each cut uses At between 0 and 1 within the inked height. Put cuts at structural joints such as the crossbar or shoulder. Add cuts for extra parts.
- Set Mode to Text for editable letters. In Image mode choose Alpha for transparent logos, Dark for dark marks on white or Light for reversed marks. Tune the threshold to keep counters open.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.

## What to preserve

A solid letterform aligns with fine drafting lines. The top, middle and bottom separate, exposing an oblique wire construction. The wire version contracts back into a single readable mark.

## Implementation

Ask for a vector mark divided into meaningful shapes. Normalize its view box, preserve counters and record the registration point of every piece. Generate a second offset outline for each piece and connect matching corners to imply depth. Separate the pieces along their actual structural joints. Let construction rules extend to the outer bounds, then retract them as the mark aligns.

## Brand and content controls

Provide paths, grouping, explode vectors, depth, projection angle, rule thickness, annotation positions, paper and ink. Control progress with a bounded timeline independent of page scrolling.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Show a custom bicycle maker's monogram as aligned parts of a frame, then draw the joints into the finished lockup.

## Acceptance check

Compare the assembled state directly with the supplied vector. Preserve negative space at small sizes and leave the complete mark visible with reduced motion.

## Reference

[TELETECH](https://teletech.events/) · [Awwwards](https://www.awwwards.com/sites/teletech) · [Recording](https://www.awwwards.com/inspiration/brand-indent-teletech) · Site of the Day · Nov 15, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
