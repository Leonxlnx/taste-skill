---
name: block-field
description: "Generate a sparse square grid with clustered pixel motifs and a clear region for foreground content."
---

# Block grid

Derive each cluster from the client's emblem, map or product geometry. Convert silhouettes into short rows of cells. Use a coherent small family of connected shapes, such as a corner, step and bridge, that is still readable when viewed without a grid.

Rows use up to nine cells and each shape has up to nine rows. Use a slash for each new row. Zero leaves the paper visible. One takes the cluster color. Digits 2–9 call the corresponding palette entry, wrapping around a shorter palette. For example, `002/031/211` preserves the stepped silhouette while picking out two accent cells. Use one cluster on a nine-column grid with a full-width mask to lock the left edge. With a large quiet area the topmost cells may drop out. Check the smallest physical height with the intended heading.

## Construction

Calculate cell pitch from the host width and column count. Use the same pitch on both axes. Align the first and last grid rules to the chosen optical edge. Treat a cluster as an occupied cell mask. Randomize proposed positions with a seeded sequence, reject collisions with the reserved quiet zone and previous masks, and stop after a bounded number of trials. Fade the grid independently from the solid cells. If animated, phase adjacent occupied cells together.

## Adapt to the project

Change the array of shapes, clusters, columns, scale, quiet, seed, speed, paper, rule and colors. Use two or three tint levels of a primary brand color with one accent. Anchor saturation on the occupied cells. The rule should remain weaker than the palest colored block.

## Example

A freight brand can reduce its three terminal symbols to 3 × 3 masks and place four groups on a 26-column grid, keeping the top half vacant for a title. Rotate through three approved seeds instead of making every load different.

## Check

Check that an empty quiet zone stays empty as widths change. Grid strokes should stay sharp at fractional pixel ratios. Clamp crowded inputs and permit fewer clusters when the canvas is too small. Decorative rendering stays clear of pointer events and stops when hidden.

## Reference

Translucent groups of square cells sit on a fine grid with a clear area for copy.

[Mistral AI](https://mistral.ai/) · [Selected source](https://mobbin.com/sites/sections/05c73716-5296-4585-960a-3a33eb9218f7)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Taste · Raster

Set the type into a clear corner as color blocks enter from the bottom. The live tone is the sample chosen in the index.

Choose columns for the cell size, clusters and shapes for placement, and gridOpacity for the underlying rules. Keep the densest shapes away from the adjacent sample name. Reuse the same seed across exports.

Make a simple printed grid recognizable from a small thumbnail through to a full-page surface.
