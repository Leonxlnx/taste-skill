---
name: flow-ribbons-with-illuminated-junctions
description: "Build an independent data using flow ribbons with illuminated junctions. Reserve a horizontal column for each stage."
---

# Flow ribbons with illuminated junctions

## Use the working template

A water budget moves through branching channels. Each ribbon is sized by flow, and the light at each gate follows the selected path. Topographic lines use a separate cached layer.

Select a link or step with the arrow keys to inspect its flow. Supply stage sizes, node labels and links, then change the bend, gap, grain and illumination. A tall surface reverses the drawing axes.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Count node indexes from zero, across stages in order. Connect each node to a node in a later stage. Up to 44 positive links appear. Missing quantities give the whole diagram equal link widths and hide numerical values.
- The template reserves the greater of the incoming and outgoing totals for each gate. Check that the input and output sums match if conservation is important.

## What to preserve

Broad translucent channels pass behind white vertical junctions and divide into narrower curling branches. Several levels are visible through each other. Fine contour lines continue through the surrounding blue field.

## Implementation

Reserve a horizontal column for each stage. Order incoming and outgoing links within a node to minimize crossings, then lay their widths end to end using a single value scale. Draw paired cubic edges between each pair of ports with horizontal tangents. Use one transparent body color per source and highlight the end faces with short brighter edges. Put any texture on an independent background layer. When inputs have no quantities render an explicitly qualitative flow with equal-width links.

## Brand and content controls

Expose topology, values and unit, stage positions, port thickness, bend, minimum gap, node color, textured backdrop, active path, caption renderer and mobile orientation.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Trace the distribution of a municipal energy supply from three generators to public facilities and homes, highlighting one selected consumer.

## Acceptance check

Verify conservation at balanced junctions and show residuals when counts differ. Check single-branch stages, tiny flows and dense mobile labels against a companion data table.

## Reference

[Cohere Labs](https://cohere.com/research)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
