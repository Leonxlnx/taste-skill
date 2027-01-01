---
name: a-dry-charcoal-stroke-linking-two-pieces-of-media
description: "Build an independent effect using a dry charcoal stroke linking two pieces of media. Choose attachment points from the actual media boxes."
---

# A dry charcoal stroke linking two pieces of media

## Use the working template

A strip of gritty black willow charcoal crosses two photographs from an evening game. The long fibers leave broken trails at each reversal.

Scrub the stroke with horizontal movement, set the pressure, and edit its centerline point by point. The path remaps to the gap when the prints move.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use several tight turns near the print edges and a long segment across the gap. Keep some exposed paper between the images so that the texture is visible.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.

## What to preserve

A dense black loop begins in the gap between a yellow note and a rust-colored inset, crossing the image edge. A second view places several bristled strokes across the outside corner of a photo.

## Implementation

Choose attachment points from the actual media boxes. Construct an asymmetric, backtracking path between them with alternating long and short turns. Sample multiple brush hairs at coherent offsets from the tangent, varying width and pressure as the tip reverses. Break the outer hairs into short marks and let a few gaps expose the ground. Reveal the stroke by traveled distance, preserving its original texture throughout.

## Brand and content controls

Allow host anchors, hand-drawn path input, number of passes, pressure profile, dry grain, stroke density, ink, overshoot, seed and reveal speed.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Connect a specimen photograph to a field note with a dusty vermilion pencil mark that crosses the paper boundary.

## Acceptance check

Keep the mark out of text and away from interactive targets. Recompute anchors on resize without rerolling the stroke texture.

## Reference

[Ableton Live](https://www.ableton.com/en/live/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Pavé · Begleitwagen

An orange stroke draws from the team presentation to the loaded service car at the start in Compiègne.

Set image and backImage, choose focusX, focusY, rearX and rearY, then fit both prints with aspect, left, right, level and tilt. Plot the connecting points, adjust tip, hairs, pressure and skip. Send image:seek with x and y as the pair enters the viewport.

Link two moments before the first sector across the same sheet of paper.

### Nazaré · Die beiden Strände

A dry stroke curls between the town beach and the exposed northern shore, crossing the gap between two independent prints.

Set image and backImage, focusX and rearX. Match aspect, left, right, level and tilt to the positions of both open buttons. Draw a crest with points. Adjust the edge with tip, hairs, pressure and skip. Send image:seek with x for progress and y for pressure.

Trace the short walk between two markedly different shores without covering either caption.
