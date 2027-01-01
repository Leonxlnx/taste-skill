---
name: wave-fronts-projected-around-a-central-object
description: "Build an independent effect using wave fronts projected around a central object. Mark a set of emitters on a normalized outline and assign each a three-dimensional outward direction."
---

# Wave fronts projected around a central object

## Use the working template

Six separately positioned emitters project fine echo rings out of a folding screen. Each ellipse is drawn in two depth passes with the display inserted between them.

Move the pointer to steer the cones. Edit the number and direction of sources, per-source depth, ring count, reach, color and stroke.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Case files use a transparent opening. For a different frame, enter its width divided by height as aspect and measure x, y, width and height in fractions of the outer image. Radius uses the full height.
- An emitter is placed in normalized device coordinates. Its direction is measured clockwise from the right, and its pitch determines how much of each ring passes in front of the glass.

## What to preserve

Fine elliptical rings form small cones around a front-facing screen. The openings above, at the sides and underneath all point in different directions. Parts of the outlines cross the bezel while the farther arcs disappear behind it.

## Implementation

Mark a set of emitters on a normalized outline and assign each a three-dimensional outward direction. Build a local pair of perpendicular axes for each direction. Sample increasing radii at increasing offsets along that axis, project to ellipses and divide the results into forward and rear arcs using depth. Composite the object between them. Use a short bright stroke on the leading edge and low opacity elsewhere. An optional phase offset can send successive rings out from each point.

## Brand and content controls

Accept the photograph and mask, origin list, emission angles, number of fronts, near and far radii, speed, phase, fine ink colors, perspective and fade.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Show the reach of a set of tabletop conference microphones with separate wave cones tied to their actual pickup directions.

## Acceptance check

Check steep angles, overlapping emitters and resize while paused. Ensure front and back arcs join at the exact same coordinate and that motion is optional.

## Reference

[Apple Studio Display](https://www.apple.com/studio-display/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
