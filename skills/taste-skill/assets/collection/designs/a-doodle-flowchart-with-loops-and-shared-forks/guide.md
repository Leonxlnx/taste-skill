---
name: a-doodle-flowchart-with-loops-and-shared-forks
description: "Trace a directed workflow through illustrated nodes, shared forks and loose pen loops."
---

# A doodle flowchart with loops and shared forks

## Use the working template

A color-blocked planning diagram pairs a looping pen stroke with a shared fork. Shape boundaries determine the connector lengths. Port changes follow the artwork when you move it.

Change every node, role, position, shape, pattern, image and connection. Edit loop size, stroke variation, scale and texture independently.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Built-in shapes are square, diamond, disc and triangle. Use solid, bloom, grid, sketch or bars for the surface, or provide a transparent src. Use from and to as zero-based indexes.
- Direct, loop and fork are separate routing choices. Fork uses the same horizontal stem for destinations on one side. Use loop on an open segment longer than a node.
- The drawing uses symbols. Give each node a name so the accessible description can read its connections. A missing image falls back to the node’s chosen fill.

## What to preserve

An orange square holds a black rosette, a diamond holds a scribble and other nodes use stripes or graph paper. The connecting line turns through a little loop before reaching one square. Several arrows share the beginning of a branch.

## Implementation

Place each shape using x and y fractions of the composition. Set the role with the shape, fill and optional transparent mark. Connect zero-based node indexes and leave enough space for each arrowhead. Reserve loop routing for a long open span. Use fork for related branches on the same side of a source.

## Brand and content controls

Edit node names, shapes, fills, marks and coordinates, then connect them by index. The visible diagram uses symbols. The accessible description uses the names of connected nodes in arrow order.

Keep the directed names accurate after reordering nodes. Edit the arrow indexes at the same time.

## Example adaptation

Map the route from a magazine pitch to publication, marking revisions with an ink swirl and final formats with product samples.

## Acceptance check

Check a cycle and a missing mark. Confirm that the fallback fill appears and that translated node names reach the accessible description. Keep arrowheads clear of the terminal nodes.

## Reference

[Figma FigJam](https://www.figma.com/de-de/figjam/diagramm-erstellen/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
