---
name: threaded-paths-through-a-translucent-plate
description: "Build an independent artwork using threaded paths through a translucent plate. Place sockets in a two-dimensional plate layout and compute the minimum edge distance using the largest passing part."
---

# Threaded paths through a translucent plate

## Use the working template

A frosted loom guide holds articulated strands, satin glass weights and flanged spools. The socket rims, colored sleeves and paired edge reflections follow a shared projection as the guide turns.

Tilt and rotate the guide with the pointer or arrow keys. Move any opening, thread it, change its weights or leave it vacant. Set the corner shape, bore, bevel, frost and strand finish.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Socket coordinates run from zero to one across the guide. Thread enables a cord. Upper and Lower count its attached weights. Channel selects the first glass color in a repeating palette.
- Profile accepts Bead, Spool or Disc. A transparent image replaces the weights on its strand. The Custom outline follows the convex hull of the normalized perimeter points.
- Set the bore wider than the cord and leave a band of material around each opening. A crowded socket moves to the nearest free space. Empty holes reveal the thickness and direction of the plate.
- Start with three strands. Keep one near the front rim so the weights are visible on both sides. A higher camera gives the ports more space and a lower camera reveals the polished edge.

## What to preserve

Several slim jointed paths pass through round openings in a tilted, milky plate. The nearest path crosses its edge. Colored shapes stay visible above and below it, with a subtle light rim around each hole.

## Implementation

Place sockets in a two-dimensional plate layout and compute the minimum edge distance using the largest passing part. Cut real apertures with a small interior bevel and give the plate thickness. Fit a separate path through each center, following the plate normal until it clears the far face. Slip a sequence of custom shapes onto each path. Use a studio light that catches both the outer edge and the inner rims. If motion is required, move the paths in local coordinates.

## Brand and content controls

Support custom outlines, layout, socket count and clearance, paths, attachments, colors, surface opacity, refractive blur, direction and elevation.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Pass three woven cords through a translucent loom guide, carrying polished clasps and color-coded thread spools.

## Acceptance check

Use a side view to inspect clearance. Keep the openings visible on light grounds and make the routes discernible without color.

## Reference

[Glyphic Biotechnologies](https://www.glyphic.bio/) · [Awwwards](https://www.awwwards.com/sites/glyphic-biotechnologies) · Site of the Day · Nov 27, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
