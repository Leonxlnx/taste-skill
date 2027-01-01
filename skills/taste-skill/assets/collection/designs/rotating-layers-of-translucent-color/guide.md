---
name: rotating-layers-of-translucent-color
description: "Build an independent background using rotating layers of translucent color. Construct a stack of nested rectangles around one offset pivot."
---

# Rotating layers of translucent color

## Use the working template

A stack of thin translucent rectangular vanes wraps around an open center. Overlaps reach a deeper violet while the opposite corner carries a broad wash of pink.

Move the aperture and vary the number, aspect ratio and relative rotation of the plates. Reverse the direction by changing the sign of the step.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.


## What to preserve

A series of overlapping violet and pink rectilinear surfaces surrounds a central opening. Each successive edge turns slightly and the shaded steps are clearest near the inner corners.

## Implementation

Construct a stack of nested rectangles around one offset pivot. Rotate each layer by a constant small angle, shrink it geometrically and use a multiply or screen mix decided by the paper color. Limit overlap by cutting a smaller inset from each plane. Add a broad pool of light below the stack and interpolate the angle slowly with scroll.

## Brand and content controls

Choose layer count, pivot, aperture size, rotation per step and two saturated brand colors with a darker edge color. Keep a separate area of low contrast variation for foreground copy.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

For an architectural lighting collection use midnight blue, cobalt and a thin apricot reflection around 16 rotated panels.

## Acceptance check

Inspect the innermost edge for aliasing at mobile sizes. Check both ends of a scroll for legible copy and keep a fixed midpoint for reduced motion.

## Reference

[Digital Design Days X](https://palermo.ddd.live/) · [Awwwards](https://www.awwwards.com/sites/digital-design-days-x) · [Recording](https://www.awwwards.com/inspiration/home-hero-dddx-palermo) · Site of the Day · Jun 26, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
