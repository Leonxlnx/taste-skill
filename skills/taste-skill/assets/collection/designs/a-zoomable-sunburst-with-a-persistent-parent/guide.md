---
name: a-zoomable-sunburst-with-a-persistent-parent
description: "Build an independent data using a zoomable sunburst with a persistent parent. Flatten a supplied tree into a partition with stable paths and summed leaf weights."
---

# A zoomable sunburst with a persistent parent

## Use the working template

A household inventory uses a sunburst to show department, category and object. All sizes are derived from leaf counts. Select a department to fan it around the full circle. The center always leads back up.

Select a ring with a mouse or touch. Arrow keys move among siblings, Enter moves in, and Backspace moves out. Change the tree, visible levels, gap width, colors and easing duration.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each row refers to its parent by a one-based earlier row number. Use parent zero for the top level. Only leaves need positive counts.
- Label visibility follows the actual arc length. Small pieces remain available with pointer focus and keyboard navigation. Up to 480 rows can be supplied.

## What to preserve

A white circular center is surrounded by colored sectors. The next ring subdivides the inner arcs into smaller parts. Fine separators show the lineage and many labels rotate to follow their respective sectors.

## Implementation

Flatten a supplied tree into a partition with stable paths and summed leaf weights. Map the horizontal extent of each partition to angles and its depth to a radial interval. Preserve sibling order. On selection interpolate the angular domain to the chosen branch and move the depth origin inward. Keep a visible parent target in the center. Render a label only when the actual arc length and ring width can contain it. Rotate lower labels to a readable orientation.

## Brand and content controls

Expose hierarchy and value accessors, maximum visible depth, inner radius, gaps, branch palette, parent action, units, root key, label face and transition duration.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Explore a sound archive by collection, recordist and recording. Sector area corresponds to recorded duration within each level.

## Acceptance check

Check a chain of single children, a very wide family, missing values and navigation back to the root. Provide a companion tree with focus restoration.

## Reference

[Observable](https://observablehq.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
