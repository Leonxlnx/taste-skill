---
name: an-iridescent-wake-on-brushed-pigment
description: "Build an independent background using an iridescent wake on brushed pigment. Prepare a pigment image and a matched height texture from the same strokes."
---

# An iridescent wake on brushed pigment

## Use the working template

A wash of overlapping blue-violet strokes stays fixed while pearlescent flecks break over its raised bristles. A short afterimage carries the light along the gesture.

Paint across the grain. Vary brush radius, dwell time, the main angle and the amount of specular light on the ridges.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the first four colors for the paint and two more for the reflected lights.
- Disable drift to leave the canvas unlit until a pointer approaches. Set speed to zero to hold a gesture still.

## What to preserve

Large violet brush marks overlap in a consistent diagonal direction. A fine trail catches light across their ridges. Bright spots break into irregular flecks and fade while the underlying paint remains visible.

## Implementation

Prepare a pigment image and a matched height texture from the same strokes. Build a short fading mask from recent pointer samples and vary its width by speed. Read local height differences as surface normals. Add an angle-dependent highlight only where the mask crosses raised paint. Use the original color through the valleys to preserve the brush texture.

## Brand and content controls

Supply pigment and height maps, stroke scale, relief gain, highlight palette, light direction, trail duration, width and a protected text mask.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Light up raised ink on a deep green screen print with a narrow trail of copper and pale gold.

## Acceptance check

Check fast and slow movement at different pixel densities. The rest state must be free of stray light and remain usable as a still background.

## Reference

[The Power of Storytelling](https://storytelling.noomoagency.com/) · [Awwwards](https://www.awwwards.com/sites/the-power-of-storytelling) · [Recording](https://www.awwwards.com/inspiration/hero-shader-animation-the-power-of-storytelling) · Site of the Day · Jun 8, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
