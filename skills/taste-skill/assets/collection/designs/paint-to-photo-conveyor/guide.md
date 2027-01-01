---
name: paint-to-photo-conveyor
description: "Build an independent gallery using paint-to-photo conveyor. Use a track with one constant cross dimension."
---

# Paint-to-photo conveyor

## Use the working template

An evergreen brush swath and a contact strip of alpine photographs form one continuous rolling belt. Adjacent capsule widths determine the exact travel period.

Drag the belt to scrub. Tap, Space or Enter pauses and resumes it. Change the painted lead-in, aspect and internal crop of every frame, speed and direction.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- A transparent textureImage replaces the procedural paint. Set lead to zero for an uninterrupted chain of photographs.
- Each width is a multiple of the shared height. Width 1 gives a circle and width 1.65 a landscape capsule.

## What to preserve

A long painted strip shares a baseline with a circular photograph and a rounded sketch. In subsequent frames the paint gives way to a moving, edge-to-edge chain of differently proportioned capsules. The individual windows remain tangent as they travel.

## Implementation

Use a track with one constant cross dimension. Clamp each media aspect ratio to roughly 0.8–1.8 and round both ends to the smaller half dimension. Precompute cumulative widths and drive all offsets from one distance value. Start with a painted continuation that occupies the remaining viewport, shortening it as incoming media takes its place. Recycle fully exited items based on their measured widths.

## Brand and content controls

Supply artwork, mixed-aspect media, object positions, direction, track speed and an optional painted lead-in. Recompute the period after resize while preserving the nearest image anchor.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

A print workshop moves from a marbled ink swatch into process photos of plates, rollers and folded proofs.

## Acceptance check

Check for seams across multiple cycles. Provide pause and manual traversal, with static scroll snapping under reduced motion.

## Reference

[Wise](https://wise.design/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
