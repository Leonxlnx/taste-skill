---
name: linked-pools-of-active-units
description: "Build an independent data using linked pools of active units. Treat every group as a discrete store with a count, maximum and optional outgoing transfers."
---

# Linked pools of active units

## Use the working template

A cluster diagram groups work by queue. The movable light follows the selected outgoing connections. Each pool uses its own symbol and capacity. The light is a route indicator and leaves the reported counts unchanged.

Set marker geometry, labels, capacities, counts, grid width and directed links. Hover a group to focus it, or use the arrow keys.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Links are one-based group indices. Reported counts are bounded to their capacities. Use up to six groups and 150 slots each.

## What to preserve

Three small groups of diamonds, hexagons and squares sit inside connected fields. Each uses its own ink and has both lit and quiet positions. The groups have different capacities.

## Implementation

Treat every group as a discrete store with a count, maximum and optional outgoing transfers. Lay it out on an integer grid using one repeated marker anchored by its optical center. Route elbow connections through reserved space around the fields. For live transfers, mark the outgoing unit in transit before updating the receiving count. Show the real totals in adjacent type.

## Brand and content controls

Take an array of stores with labels, capacity, unit size, marker, hue and active count. Expose directed links, grid width, motion pace and numeric format.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Compare available bicycles, docks being serviced and stations ready to open across three connected routes.

## Acceptance check

Step through an empty source, a full target and simultaneous updates. Keep the sum of idle, moving and received units consistent and offer a table of exact counts.

## Reference

[Modal](https://modal.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
