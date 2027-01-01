---
name: voxel-lattice-with-inset-colors
description: "Build an independent artwork using voxel lattice with inset colors. Define a small cubic array of cells, then turn a supplied inner silhouette into occupied coordinates by sampling several depth slices."
---

# Voxel lattice with inset colors

## Use the working template

The exposed center is cut from an editable character matrix. The same projection and lighting are used for the shell, through-running cores and displaced blocks.

Use # for material and dots for air in the mask. Adjust depth, core reach, erosion and distance between layers. Inspect the lattice by dragging across it.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start with a large, simple mark on a 7 to 12 cell grid. Match the row widths. Use a deeper core for strong silhouettes and reduce Open for a more enclosed structure.

## What to preserve

A pale lavender cube is assembled from many little blocks. Teal shapes nest inside the lattice and interrupt the open right side. Spacing between rows lets the background show through, with highlights picking out the upper edges.

## Implementation

Define a small cubic array of cells, then turn a supplied inner silhouette into occupied coordinates by sampling several depth slices. Fill those positions with saturated blocks. Build a sparse pale outer shell around them and leave a few viewing corridors open along the camera direction. Instance bevelled boxes with a narrow gap and vary the extent of connected runs. Light the top and left with broad white sources.

## Brand and content controls

Expose the occupancy map, grid resolution, channel width, core color and camera heading. Recompute holes from projected visibility when the silhouette changes.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

A civic archive shows a turquoise river passing through a lilac model of a city block.

## Acceptance check

At small sizes reduce the grid resolution to preserve visible air between pieces and check that some inner color remains visible through the front face.

## Reference

[Spline](https://viewer.spline.design/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
