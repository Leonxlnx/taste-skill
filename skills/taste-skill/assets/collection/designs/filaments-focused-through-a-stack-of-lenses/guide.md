---
name: filaments-focused-through-a-stack-of-lenses
description: "Build an independent artwork using filaments focused through a stack of lenses. Lay out a set of cross sections along one axis."
---

# Filaments focused through a stack of lenses

## Use the working template

Smoked glass cross sections compress paired fans of light. Different coatings alternate down the optical axis. The near and far filaments pass on opposite sides of the lit faces.

Slide sideways to bend the optical axis or move vertically to shift its waist. Adjust section profiles, lens spacing, aperture, filament count, pulse speed and coating colors.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Arrange Lenses from inlet to outlet. Radius is relative to the widest glass, Channel selects a palette swatch from zero and Coating controls the visible wash. A coating of zero keeps only the machined rim.
- Use a smaller radius in the middle to bundle the light. Check the reflected edge against the thread spacing whenever you flatten the disks.
- For a still instrument set Speed to zero and keep a little haze on the travelling points. This preserves the depth cue at small sizes.

## What to preserve

A series of horizontal ellipses narrows toward the middle. Hairline curves enter from either side and pass through that waist. Light rims and translucent faces make the stack readable on black.

## Implementation

Lay out a set of cross sections along one axis. Assign each strand a stable angular coordinate and project a point at that angle on each cross section. Fit continuous splines through the points with relaxed tangents at the open ends. Split every disk into near and far arcs and depth sort the splines at those crossings. Give only a few strands a travelling highlight.

## Brand and content controls

Set lens count, radii, spacings, inclination, strand count, entry profile, glow falloff and tint. Connect cross sections to real stage names if they represent processing steps.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Bring the input voices of an audio mixer together at a narrow compression stage before fanning the channels out to speakers.

## Acceptance check

Move the neck above and below center and check line continuity, overlap and contrast at small sizes. Freeze glints when hidden.

## Reference

[AVATR VISION XPECTRA](https://vision.avatr.com/) · [Awwwards](https://www.awwwards.com/sites/avatr-vision-xpectra) · [Recording](https://www.awwwards.com/inspiration/scrolling-illustration-avatr-vision-xpectra) · Site of the Day · Nov 12, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
