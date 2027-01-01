---
name: paths-turning-into-a-shared-stem
description: "Build an independent effect using paths turning into a shared stem. Lay out a set of vertical destination lanes around the center."
---

# Paths turning into a shared stem

## Use the working template

Parallel routes share two bend centers and fan into a movable, asymmetric trunk. The leaves travel at a consistent distance per second, including around the turns.

Move in either direction to redirect both banks. Set the cable count on each side, clearance, center split, lead length and signal direction independently.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the first color for inactive wire, then the two signal colors and the bright tip. Turn off glow for a printed schematic.
- Use this between two sources and a summary. Let the endpoints bleed into the edges of the host.

## What to preserve

Fine parallel strokes enter horizontally from both sides. Each takes a broad quarter turn into a vertical bundle. Small traveling points accent the separate routes.

## Implementation

Lay out a set of vertical destination lanes around the center. For each side match one horizontal lane to one destination, using nested quarter circles with a common tangent at each end. Render each route with a consistent stroke and animate a much shorter dash by measured distance. Separate start times so points arrive in sequence.

## Brand and content controls

Expose left and right lane counts independently, stem width, arc radius, spacing, dot speed and route colors. Map each lane to a real endpoint or let the whole drawing act as a decorative divider.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Connect three inspection streams and two packaging streams to the same batch identifier in a bottling line.

## Acceptance check

Try asymmetric inputs and one input on either side. Constrain the radius before paths start crossing and leave a continuous static drawing when motion is off.

## Reference

[Hyperbolic](https://hyperbolic.studiofreight.dev/) · [Awwwards](https://www.awwwards.com/sites/hyperbolic-site) · [Recording](https://www.awwwards.com/inspiration/about-hyperbolic-1) · Site of the Day · May 14, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
