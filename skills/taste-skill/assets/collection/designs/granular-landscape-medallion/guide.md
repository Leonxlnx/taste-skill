---
name: granular-landscape-medallion
description: "Build an independent artwork using granular landscape medallion. Begin with a finely subdivided surface."
---

# Granular landscape medallion

## Use the working template

The circle encloses a landscape made from a folded height field. Warped strata define the boundary between two pigments, and the relief is lit from the side with a grain layer in the valleys.

Use the pointer to move the light source. Adjust the pitch of the strata, curl, seam, relief and highlight grain, or regenerate the terrain from another seed.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start with a deep shadow and two related foreground pigments. Increase Curl before turning up the small ridges. With speed at zero, seed controls the exact still.

## What to preserve

A circular window holds a folded landscape of dense grains. Pale gray ridges meet mossy green slopes along a curling seam. Smaller parallel wrinkles follow the curvature of the main fold and disappear into near-black valleys.

## Implementation

Begin with a finely subdivided surface. Warp its coordinates with broad bends before adding layered height noise. Run fine ridges parallel to the contours of the base height and scatter tiny particles over the resulting normals. Color by elevation and slope with a narrow transition between pigment families. Light from a low side angle to reveal even small folds, then mask the projected landscape to a clean disc.

## Brand and content controls

Provide terrain seed, fold frequency, relief depth, grain size, light direction and a palette ramp. Frame a strong change of terrain near the center.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

A ceramic workshop could depict a meeting of rust glaze and bone-white porcelain, with granular charcoal in deep creases.

## Acceptance check

Inspect the boundary at high pixel density and filter small grains before downsampling to prevent sparkling or moiré.

## Reference

[Samsung](https://design.samsung.com/global/contents/micro-led-screen-identity/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
