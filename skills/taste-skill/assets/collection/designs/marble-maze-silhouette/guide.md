---
name: marble-maze-silhouette
description: "Build an independent artwork using marble maze silhouette. Sketch an emblem as a set of open Bézier centerlines."
---

# Marble maze silhouette

## Use the working template

A machined pinwheel replaces the brain-shaped maze. An arc-length lookup keeps each bead and its color at the same speed as the path turns sharply.

Change every shared path point, then give individual channels a rotation, direction and start phase. Adjust stroke width and ball size together, or scrub the motion.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Begin with a single channel. Add the other rotations after checking that its inner radius clears half the lane. Set speed to zero to position the beads by hand.

## What to preserve

A brain outline is built from curling white channels with rounded ends. Five glossy beads rest in the channels. Cool pigment pools around each bead and trails back around the nearest bend.

## Implementation

Sketch an emblem as a set of open Bézier centerlines. Offset each side by one half lane width, rounding the caps and keeping inside bends wider than that offset. Shade the channels as shallow concave ceramic troughs, with a bright lip opposite a soft inner shadow. Paint a gradient by distance along each active path and sprinkle sparse blue flecks. Nest spheres at about 74% of lane width, each with a small contact shadow.

## Brand and content controls

Accept paths, end positions, finish, bead colors and tint falloff. Use several short lanes for wide symbols and one long return curve for narrow ones.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Turn a shipping cooperative’s anchor into four ivory routes with copper beads at their destinations.

## Acceptance check

Confirm that each sphere clears both walls, adjacent bends stay distinct and the silhouette reads at thumbnail size.

## Reference

[Microsoft](https://microsoft.design/articles/embracing-vibrant-universality-in-fluent-illustrations/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
