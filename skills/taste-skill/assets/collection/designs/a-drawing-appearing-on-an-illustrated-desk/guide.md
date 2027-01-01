---
name: a-drawing-appearing-on-an-illustrated-desk
description: "Build an independent effect using a drawing appearing on an illustrated desk. Provide a clean plate of the working area plus an occlusion mask for the hands and tools."
---

# A drawing appearing on an illustrated desk

## Use the working template

A museum drawing appears on a sheet at a sunlit drafting table. The image plane comes from a 3D camera. A separate layer keeps pencil tips, rulers and hands in front of user drawings.

Move across the page or set the drawing speed. Replace the source plate, the drawing and optional foreground cutout independently. The four corners control perspective.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the included Blender scene to render a clean plate and its normalized registration points in clockwise order from top left.
- Use a dark drawing on a pale page. Adjust cutoff until the unmarked paper disappears. Turn off tonal for color illustrations. For overlapping tools, supply a transparent cutout the same size as the plate.

## What to preserve

An almost empty sheet lies under an illustrator's hand. Fine architectural details fill the page while the hand, lamp and blue shadows stay fixed around it. The drawing follows the angle of the paper.

## Implementation

Provide a clean plate of the working area plus an occlusion mask for the hands and tools. Store the sheet's four corners in normalized coordinates. Fit a projective transform from artwork space into that quadrilateral. Reveal additional plotted layers under a feathered moving focus. Reapply the paper grain and shadows above the drawing, then composite the mask last. Use the inverse transform for pointer hit testing.

## Brand and content controls

Replace the illustration, foreground mask, corners, technical layers, paper tint, line weight, reveal direction and progress. Offer a direct show or hide control.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Reveal seam and grain markings under a tailor's ruler on a photograph of a cutting table.

## Acceptance check

Check the projected grid against all four corners after resize. Ensure the replacement lines disappear behind the ruler and reach every edge on touch.

## Reference

[Illoca](https://illoca.unseen.co/) · [Awwwards](https://www.awwwards.com/sites/illoca) · [Recording](https://www.awwwards.com/inspiration/reveal-interaction-illoca) · Site of the Day · Sep 4, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
