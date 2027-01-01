---
name: a-stream-of-stipples-rolling-into-a-vortex
description: "Build an independent artwork using a stream of stipples rolling into a vortex. Define an inlet curve and a vortex center with a small protected hollow."
---

# A stream of stipples rolling into a vortex

## Use the working template

Warm chalk flecks climb out of a loose wake and wind around an open eye. The seed fixes every strand and its gaps. Travelling bands of light reveal the direction of the curl.

Move the eye with the pointer or arrow keys. Change the inlet level, width, coil count, direction, density, fleck shape, paper and two ink colors.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Place the eye in the upper outer third. Allow room for the first two turns before moving the inlet. Turn Reverse on to roll the same wake under the opposite lip.
- At small widths increase the pitch or reduce Strands if the points merge into a continuous band. Eye sets the protected opening inside the coil.
- The moving light follows equal steps of path length. Set Speed to zero for a repeatable, still ink study and change Seed for a different dispersal.

## What to preserve

A fine trail of broken, bright fragments comes from the lower left. It bends into a compact whirl near the upper right, where the strokes follow several tight concentric turns. Much of the dark space around it remains empty.

## Implementation

Define an inlet curve and a vortex center with a small protected hollow. Advect short particle runs down the inlet, blending the field into circular tangents and an inward radial component as it approaches the center. Reduce step length near the eye. Draw short broken dashes or small custom stamps aligned with each tangent. Keep density lower on the approach and use a deterministic sample pattern so a still export looks deliberate. Limit brightness by accumulated coverage.

## Brand and content controls

Expose the inlet, eye position and size, handedness, turns, trail width, spacing, ink, density curve, seed and optional playback progress.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Build a wind map graphic from small ink flecks, with the input following the direction of local prevailing winds.

## Acceptance check

Check reversed flow, small sizes and a wide aspect ratio. Keep the eye open and preserve distinct streaks. For a real flow map, distinguish measured data from illustrative paths.

## Reference

[Dragonfly Redux](https://dragonfly2.studiofreight.dev/) · [Awwwards](https://www.awwwards.com/sites/dragonfly-redux) · Site of the Day · Jul 22, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
