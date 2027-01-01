---
name: marbled-pointer-wake
description: "Build an independent background using marbled pointer wake. Maintain a low-resolution velocity texture and a higher-resolution dye buffer."
---

# Marbled pointer wake

## Use the working template

A ring of ink slides through a navy bath. The changing velocity field pulls pale streaks from its edges. A prepainted current provides a complete frame before any gesture.

Paint with the pointer. The dye keeps circulating after each stroke. Change brush radius, cooling time, swirl strength and edge contrast. Turn drift off for a purely interactive field.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Velocity runs at one quarter of the dye resolution per axis. The quality control sets the short side of the dye buffer.
- To reserve space for a product, position a separate image element above the canvas. This keeps its edges completely sharp.
- Speed zero preserves the initial frame. A manual gesture then deposits one instantly visible stroke.

## What to preserve

A pale lilac trail curls into irregular loops around a sharply rendered feather. The outer contour stays bright while parallel strands inside stretch, ripple and fade into a deep blue field.

## Implementation

Maintain a low-resolution velocity texture and a higher-resolution dye buffer. Splat a thin annular brush along interpolated pointer positions, injecting velocity along the gesture. Advect previous dye backward through the field and add limited vorticity to roll the rim into fine eddies. Dissipate density over time. Map local density gradients to pale outlines and lower densities to translucent violet. Composite the principal object above the flow so it stays crisp.

## Brand and content controls

Expose brush diameter, curl gain, cooling time, ink ramp and a mask for the central asset. Use aspect-correct coordinates to preserve circular strokes.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Draw copper and pearl eddies in navy behind a ceramic maker’s white seal.

## Acceptance check

Check slow circles and abrupt reversals for broken trails. Stop simulation after settling and retain one still curl for motion-sensitive visitors.

## Reference

[The Power of Storytelling](https://storytelling.noomoagency.com/) · [Awwwards](https://www.awwwards.com/sites/the-power-of-storytelling) · [Recording](https://www.awwwards.com/inspiration/mouse-interaction-shader-the-power-of-storytelling) · Site of the Day · Jun 8, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
