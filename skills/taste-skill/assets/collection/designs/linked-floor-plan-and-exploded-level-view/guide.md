---
name: linked-floor-plan-and-exploded-level-view
description: "Build an independent data using linked floor plan and exploded level view. Store a footprint polygon and room geometry for each level with stable identifiers."
---

# Linked floor plan and exploded level view

## Use the working template

A room finder with a shared floor plan, stacked model and area readout. The active room and corresponding level update in both projections.

Tap a floor in the axonometric view or a room on the plan. Arrow keys move through every room in reading order. Edit levels, arbitrary corner lists, names and measurements.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Enter outline as space-separated x,y pairs in one common coordinate grid. Room areas are formatted input, independent of the drawing scale. Coordinates can be decimal or negative.
- The model reads levels from bottom to top. The flat selection list doubles as the accessible room directory. Use a short label for small rooms.

## What to preserve

A plan highlights adjoining rooms and shows a dark detail panel beside the selected region. Another view separates floors into a pale axonometric stack with one dark level. Both use the same compact labels.

## Implementation

Store a footprint polygon and room geometry for each level with stable identifiers. Fit the top-down plan to its panel with one view transform. Build the stack from simplified footprints by projecting the same coordinates onto two angled axes and adding a vertical offset per level. Keep selection in shared state and put detail copy outside the drawing. Suppress unselected detail before changing projection.

## Brand and content controls

Configure floor identifiers, room names, polygon data, units, status colors, separation, projection angles and linked labels. Provide an accessible text list for every selectable area.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Map floors of a museum and show which wing holds each exhibition, using one cobalt selected floor and translucent adjacent plates.

## Acceptance check

Test irregular footprints, courtyard holes and an unavailable level. Preserve selection during resize and keyboard navigation.

## Reference

[Horizonte Village](https://horizonte-village.com/) · [Awwwards](https://www.awwwards.com/sites/horizonte-village) · [Recording](https://www.awwwards.com/inspiration/objects-horizonte-village) · Site of the Day · Mar 16, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
