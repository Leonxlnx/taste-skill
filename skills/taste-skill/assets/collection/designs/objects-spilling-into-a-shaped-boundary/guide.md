---
name: objects-spilling-into-a-shaped-boundary
description: "Build an independent effect using objects spilling into a shaped boundary. Treat the boundary as the silhouette of a flexible shelf."
---

# Objects spilling into a shaped boundary

## Use the working template

A blue shelf drops around a tall device. A row of small sea creatures settles against its shoulders, colliding with other pieces and the edges of the phone.

Click or press the space bar to release the pieces. Set the screen crop, phone size, shape of the dip, number and size of objects and their bounce.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Case files use a transparent opening. For a different frame, enter its width divided by height as aspect and measure x, y, width and height in fractions of the outer image. Radius uses the full height.
- Use a compact silhouette on each transparent plate. Set Rest to start in the settled state. Keep the hardware narrower than the shoulder span.

## What to preserve

Small objects lie on a white field between two raised green edges. The green boundary dips in the middle to make room for an upright device. Objects on the sides cross that boundary, with their shadows appearing on the green surface.

## Implementation

Treat the boundary as the silhouette of a flexible shelf. Start with a rectangle for the next surface, then subtract an open dip fitted to the measured center piece. Round the transitions with paired curves and use separate contact depths for smaller items. Arrange edge items along the tangent of each shoulder. Clip their soft shadows to the shelf while keeping the items themselves uncut. Tie any settling motion to their distance above the local surface.

## Brand and content controls

Expose the center image, object list, edge colors, valley width and depth, ramp profiles, side density, object scale, contact offsets and settling duration.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Set a seed packet inside a low dip in a garden-green boundary with scattered seeds and labels extending over the shoulders.

## Acceptance check

Check that the shelf joins the next background without a seam. Reduce side items before shrinking the center and respect reduced motion.

## Reference

[Duolingo](https://www.duolingo.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
