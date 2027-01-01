---
name: liquid-metal-tile-contracting-into-a-bead
description: "Build an independent effect using liquid metal tile contracting into a bead. Create a rounded box with a stable grid of vertices."
---

# Liquid metal tile contracting into a bead

## Use the working template

A rounded silver tablet contracts into a single drop. The silhouette, depth and normals all come from the same analytic superellipsoid. Long photographic reflections bend with that surface as the exponent changes.

Scrub horizontally to change the shape. Move vertically to change the lighting. Choose the surface polish, two fringe colors, aspect ratio, flatness, warp and final size.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Give the first two colors a clear dark to light separation. The other colors are reserved for opposite sides of a reflection.
- Use a low silhouette exponent for a pillow shape or a higher one for a squared product. The software renderer evaluates a simplified reflection field.

## What to preserve

A soft rectangular metallic surface changes shape and shrinks into a polished sphere. Curved highlights show narrow warm and blue fringes where white meets dark steel.

## Implementation

Create a rounded box with a stable grid of vertices. Pull its normalized surface positions toward a sphere while reducing the projected footprint. Recompute normals throughout. Reflect two broad studio strips and a curved dark flag from the same world direction. Separate color channels only along the highest contrast reflections and soften the center of the finish.

## Brand and content controls

Expose initial aspect, terminal radius, corner softness, metal tint, reflection width, timing and optional surface lettering. Fade ink before the curvature makes it unreadable.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Use an enamel sample that resolves into a pearl-sized product swatch, lit by a mint strip against charcoal.

## Acceptance check

Check the half-morphed silhouette for inverted faces, smooth normals and no jumping reflection. Supply both material states as stills.

## Reference

[Adam Perlis](https://adamperlis.com/) · [Awwwards](https://www.awwwards.com/sites/adam-perlis) · [Recording](https://www.awwwards.com/inspiration/terminal-intro-adam-perlis) · Site of the Day · Dec 27, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
