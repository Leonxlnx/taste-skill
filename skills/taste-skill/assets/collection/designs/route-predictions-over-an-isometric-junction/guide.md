---
name: route-predictions-over-an-isometric-junction
description: "Build an independent data using route predictions over an isometric junction. Describe a junction as a small graph in world coordinates."
---

# Route predictions over an isometric junction

## Use the working template

A projected street intersection with multiple candidate paths. A cloud of synthetic scan samples and a daylight planning model share the same coordinates.

Select a turn by tapping the route or using the keyboard. Switch rendering mode. Set lane widths, camera, corners, vehicles, path colors and scan density.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Road edges have coordinates ±lane around each axis. A route starts on the positive y arm. Use left, straight and right as turn values. Empty arms can be removed from exits using W, N and E.
- Vehicles use x, y, height, length and facing. Facing can be x or y. All sample data is illustrative.

## What to preserve

An angled intersection is populated with miniature point clouds, signal lights and outlined objects. A later view superimposes several blue and green possible paths. The view switches to a pale model of the same type of junction with one solid route.

## Implementation

Describe a junction as a small graph in world coordinates. Project the lane edges, route tangents, objects and landmarks with a common isometric transform. Draw candidate movements as rounded offset curves aligned to each entering and exiting lane. Use surface samples for the dark survey view and solid extrusions for the clean model. Interpolate the state of each route independently without moving its local anchor.

## Brand and content controls

Expose network topology, lane widths, camera, sample density, candidate colors, landmarks, active route, stage selection and timings.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Show several possible parcel routes through a sorting depot and resolve to the chosen conveyor path.

## Acceptance check

Check mirrored junctions and reduced node counts. Highlight a decision without confusing a rejected branch with an active one. Supply a textual path summary.

## Reference

[Waymo](https://waymo.com/waymo-driver/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
