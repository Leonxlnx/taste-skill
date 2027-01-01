---
name: free-photo-field-with-anchored-expansion
description: "Build an independent gallery using free photo field with anchored expansion. Store each image as a normalized point, preferred width and aspect."
---

# Free photo field with anchored expansion

## Use the working template

A sparse field of documentary stills. Each picture expands from its own position and returns to the same anchor. Its neighbors stay in place as spatial landmarks.

Select a photograph, then tap it again or press Escape to return. Every position, width, crop and caption is independent. Arrow keys move between pictures.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- X and y describe the center of the thumbnail. Width is relative to the stage. Use gap to inset the large view and fade to decide how much of the field remains visible.
- On small screens, keep adjacent x values at least a thumbnail width apart. Set anchor to 0 for centered expansion.

## What to preserve

Small groups of stills leave irregular gaps in a white field. Focusing one photo lets it grow almost to the bounds of the viewer, with the surrounding images still marking its original position during travel.

## Implementation

Store each image as a normalized point, preferred width and aspect. Fit the full set with one scale, then clamp the active image's destination so its focus point stays near the original anchor. Animate a single uninterrupted media layer from the measured source rectangle to the destination. Retain the source box for the return.

## Brand and content controls

Offer project clusters, size priority, alignment lines, margin, canvas tint and expansion speed. Provide narrow-screen positions for just the primary anchors and derive their neighboring offsets.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Group rehearsal details, light checks and wide documentary frames across a white festival contact sheet.

## Acceptance check

Test the four corners, consecutive selections and a resize while open. Return focus to the activating image when dismissed.

## Reference

[Bitter creek](https://www.bittercreek.studio/) · [Awwwards](https://www.awwwards.com/sites/bitter-creek) · [Recording](https://www.awwwards.com/inspiration/gallery-bittercreek) · Site of the Day · Sep 11, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
