---
name: a-diagonal-pulse-through-a-field-of-needles
description: "Build an independent background using a diagonal pulse through a field of needles. Distribute straight marks on a uniform grid."
---

# A diagonal pulse through a field of needles

## Use the working template

A field of slender blue hatches bends into a compact wave on cool white. A delayed second bend returns the lines to vertical. The low-contrast gap can be positioned under a caption or removed.

Move across the surface to direct a second pulse. Adjust the pitch of the grid, front angle, line profile, color and the protected area.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set `clearWidth` or `clearHeight` to zero for a continuous field. Use the center values to move the clear region.
- Turn off `follow` to render a fixed wave controlled by phase or time.

## What to preserve

Short white strokes align vertically in a rectangular array. A diagonal band of tilted strokes crosses from the bottom left toward the upper right. Their spacing stays regular and contrast falls around the wording.

## Implementation

Distribute straight marks on a uniform grid. Calculate each center’s signed distance from a sloping wavefront and rotate its segment with a smooth compact influence function. Apply a smaller secondary return so the field comes to rest behind the front. Fade marks inside a padded foreground mask independently of rotation. Animate one phase coordinate and skip all hidden cells.

## Brand and content controls

Accept stroke ends, length, row and column pitch, grid alignment, wave angle and width, timing, tint, background, opacity and content bounds.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Pass a wave of short field lines through a monochrome invitation to a magnetic materials exhibition.

## Acceptance check

Verify segment tips stay separate at the largest tilt. Adjust the pitch when resized and preserve the foreground clearance in the still version.

## Reference

[Robinhood](https://robinhood.com/eu/de/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
