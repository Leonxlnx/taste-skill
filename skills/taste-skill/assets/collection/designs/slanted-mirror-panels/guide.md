---
name: slanted-mirror-panels
description: "Build an independent effect using slanted mirror panels. Use a transparent front view plus two rear or three-quarter views under the same key light."
---

# Slanted mirror panels

## Use the working template

A studio still of a rangefinder gathers front and rear views in copper mirrors. The top plane and camera reflect at one shared floor line.

Steer the slanted panels horizontally. Vertical movement changes the secondary view. Customize every image, the mirror angles, breakpoints, floor, reflections and light.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use cutouts with a consistent light direction. Keep the hero on a transparent 1.4 to 1 canvas with baseline padding near one seventh of its height.
- The rear images can be larger crops of the main subject. Color tints and glass are laid over them at runtime.

## What to preserve

A single frontal photograph anchors a fragmented room. Tall, uneven mirrors show enlarged rear views at different angles. A second reflection continues below the wheels, meeting the intact subject along a horizontal seam.

## Implementation

Use a transparent front view plus two rear or three-quarter views under the same key light. Split the rear plane into six to ten shared-edge trapezoids. In each alternate face clip a reversed, enlarged view and offset it so a recognizable feature crosses the seam at a new angle. Fill remaining faces with sampled cool gradients. Reflect that plane from its base, then add the intact foreground object and its own slightly compressed floor reflection at the contact line.

## Brand and content controls

Expose face count, seed, tilt range, floor finish and the three image anchors. Keep the brightest color on the intact image.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

A luggage label can stage a vermilion suitcase among muted jade panels that reveal its locks and handle.

## Acceptance check

Resize around the foreground contact point. At phone width retain at least two readable fragments and check every mirror seam at high pixel density.

## Reference

[Porsche](https://www.porsche.com/stories/design/porsche-art-ten-digital-artists-to-watch/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
