---
name: voxel-core-with-outward-signal-cones
description: "Build an independent artwork using voxel core with outward signal cones. Sample a supplied silhouette or depth map on a coarse grid."
---

# Voxel core with outward signal cones

## Use the working template

A pixelated ringed planet receives batches from four tools. Editable emitter banks aim at the actual edges of a three-dimensional emblem, so the geometry also works with a different mark.

Change the mark, raster resolution, thickness, number of icons and beam strands. A pointer or the arrow keys tilts the object. Each attachment seeks a new point on its outline.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an isolated silhouette on transparency with square or near-square proportions. If the file has a solid background, set the mask to the ink value and adjust threshold until the counters reopen.
- List the tools clockwise starting from the upper left and keep important marks away from the corners of their squares. The bank relayouts changes at phone widths. Brand imagery needs a clear relationship to the central object.
- Keep enough resolution for the narrowest ring to span two cells. An opaque icon with too much transparent padding should be cropped before use. Reduce tile count to save work on low-powered displays.

## What to preserve

A purple figure made of small lit square cells floats in the middle of four attached app symbols. Fine converging lines run from the outer boxes to patches of cells. Bright pixels follow the upper rim.

## Implementation

Sample a supplied silhouette or depth map on a coarse grid. Use the local height and edge normal to assign a limited sequence of highlight colors. Partition its boundary into as many sectors as there are inputs, then assign each input to a visible patch. Connect a short span of its box to that patch with a translucent tapered polygon and fine boundary rays. Preserve a clear center for the brand motif.

## Brand and content controls

Allow a replaceable mask, cell size, highlight ramps, input names and logos, source count, attachment angles, cone width, labels and pulse direction.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Show four instruments measuring different parts of a pixelated mineral sample for a geology laboratory.

## Acceptance check

Check two to eight inputs. Keep each projection outside the central motif and hide decorative rays before removing a label.

## Reference

[Dovetail](https://dovetail.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
