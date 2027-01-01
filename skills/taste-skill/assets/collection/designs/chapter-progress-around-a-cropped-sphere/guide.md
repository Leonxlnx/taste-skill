---
name: chapter-progress-around-a-cropped-sphere
description: "Build an independent data using chapter progress around a cropped sphere. Draw a sparse, tilted latitude and longitude mesh."
---

# Chapter progress around a cropped sphere

## Use the working template

A tilted graticule occupies one edge of the frame. Only the visible half of each meridian is drawn. The outer track uses weighted stops and a separate bead which travels to the next chapter.

Choose a point, tap the corresponding part of the track, or use arrow keys to advance. Set the mesh spacing, sphere size, orbital distance, rotation and the title and relative length of every chapter.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The mesh is decorative and has no geographic coordinates. For a timed sequence, a chapter’s positive weight denotes its share of the track.
- Use speed zero to hold the graticule still while leaving navigation enabled.

## What to preserve

An enlarged wire sphere extends past the left edge. A blue disk on a neighboring arc travels between small white points as the caption and illustration at the right change. Small blue points remain on the meridians.

## Implementation

Draw a sparse, tilted latitude and longitude mesh. Clip back-facing segments and let one side extend outside the viewport. Solve the visible angle interval on a slightly larger concentric circle. Place real chapter stops inside this interval, using equal angles or supplied weights. Drive a separate bead by the selected index or the normalized position between neighboring chapter centers. Keep selection synchronized with readable chapter labels.

## Brand and content controls

Provide chapter keys, optional weights, mesh density, tilt, radius, lit coordinates, marker colors and a compact half-circle mode.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Mark the stages of a battery life-cycle report around a cutaway schematic circle, with one marker for each material.

## Acceptance check

Test direct selection in reverse order, page restoration and uneven chapter lengths. Keep the bead aligned after a resize.

## Reference

[Dovetail](https://dovetail.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
