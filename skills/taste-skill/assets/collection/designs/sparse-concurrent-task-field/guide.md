---
name: sparse-concurrent-task-field
description: "Build an independent data using sparse concurrent task field. Assign each real job a stable slot from its identifier."
---

# Sparse concurrent task field

## Use the working template

A batch of numbered jobs fits into a single, sparse field. States use fixed positions so the same job keeps its place across updates. Four counts and a detail readout come directly from the assigned slots.

Leave the first state as the default. Assign jobs to other states with lists of one-based job numbers, and edit the name, mark, swatch, spacing and item count. Point at any square or use the keyboard to read its ID.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use permanent numeric slots for the lifetime of the batch. Later states take precedence on repeated numbers. IDs above the job count are ignored.
- Available marks are none, pulse, dot, pause, cross and cut. Use a short label for each state. A large batch needs a wide container.

## What to preserve

Rows of equally sized squares occupy a wide shallow panel. Most are gray, a few are blue and several have a tiny interior mark. Three summary values and a small status key share the bottom edge.

## Implementation

Assign each real job a stable slot from its identifier. Use row-major packing with an explicit row or column cap. Encode active, queued, paused and complete work with distinct fill and center patterns. Repaint only entries whose state changed and compute the totals from the same immutable snapshot. Keep the sparse distribution intact during updates by leaving retired slots reserved until a batch boundary. For very large lists aggregate explicitly and label the unit represented by each square.

## Brand and content controls

Support state definitions, mark shape, job keys, grouping, gaps, count display, palette, selection, update cadence and scale limits.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Track the activity of a render farm and let a viewer inspect a single tile to see the machine and current frame.

## Acceptance check

Test an empty queue, a burst, reconnection and repeated out-of-order events. Reconcile all visible counts and supply an accessible summary independent of color.

## Reference

[Warp](https://www.warp.dev/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
