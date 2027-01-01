---
name: equal-area-tile-cartogram
description: "Build an independent data using equal-area tile cartogram. Use a reviewed tile layout with one stable integer grid position per region."
---

# Equal-area tile cartogram

## Use the working template

A manually arranged equal-area U.S. grid, including a separate district cell. Position gives a rough geography. Color is the only encoding of magnitude. Unknowns show a diagonal score.

Select a state or traverse the grid by keyboard. Supply new row and column coordinates, labels, values, units and color bounds. The legend and readout share the same scale.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply unique two-letter codes. Use an empty value for unavailable figures. Type numeric values as strings in this example so a missing reading can be entered directly.
- The 51 example locations use simulated counts. Each tile has equal area. The grid preserves broad regions rather than geographic borders.

## What to preserve

Countries appear as individual purple squares. Labels are set within each square. Relative geographic position and open water remain recognizable even though the shapes share a common size.

## Implementation

Use a reviewed tile layout with one stable integer grid position per region. If only geographic centroids are available, propose positions by minimizing distance to the projected centroid while reserving occupied cells, then review important neighbors and islands by hand. Keep each cell equal in size. Map the measured field to a perceptually ordered color ramp with a separate missing-data treatment. Fit full names when space permits, otherwise use unique short codes with an accessible lookup.

## Brand and content controls

Allow a tile map, geography keys, names, unit formatters, value domain, color scheme, null state, gap, focus region, legend and selection callback.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Map a nationwide festival’s venues to state squares, coloring them by the share of free performances and making exact counts available on focus.

## Acceptance check

Validate unique cells and regions, small detached territories and duplicate abbreviations. Distinguish missing measurements from zero and explicitly label the geography as schematic.

## Reference

[Flourish](https://flourish.studio/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
