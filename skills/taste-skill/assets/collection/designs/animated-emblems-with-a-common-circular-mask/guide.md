---
name: animated-emblems-with-a-common-circular-mask
description: "Build an independent artwork using animated emblems with a common circular mask. Start each emblem on the same circular drawing surface."
---

# Animated emblems with a common circular mask

## Use the working template

A four-part weather alphabet uses one circular boundary and four kinds of negative space. Wind moves through striped cuts, raindrops join, ice crystals turn and a fan of sunlight opens.

Move horizontally or use the arrow keys to advance the cycle. Space pauses motion. Show one disc or the collection, reorder the emblems, edit the connected cells and change the slot counts and bridge widths.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose Collection to arrange all items. Use Wind, Rain, Ice or Sun as each form. A closed path in a 100 by 100 square replaces that construction with an original cutout.
- List the rain cells in disc coordinates from minus one to one. Each link points to a zero-based cell index. A negative link leaves a detached droplet. Keep the radius below half the smallest cell spacing.
- Review the still frame on the smallest use case. Open the bridges or reduce the spoke count until the paper between adjacent holes remains visible.

## What to preserve

Four lime discs hold moving negative shapes. One contains horizontal cuts, another joined cells. The lower pair have polygonal holes and a rising fan of radial slits. All four keep an identical outer silhouette.

## Implementation

Start each emblem on the same circular drawing surface. Translate the concept into one exact construction inside it, such as a striped land mass, a cellular network or the opening angle of a fan. Subtract the cut shapes from the disc. Change a single geometric parameter per emblem, using a common loop duration and distinct phase offsets. Maintain minimum bridges between holes.

## Brand and content controls

Allow a list of symbols, path data, disc diameter, number of spokes, cell connections, palette, timing and rest frame. Separate the symbols from captions so they can be used individually.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Build badges for a weather station that distinguish wind, precipitation, sunlight and pressure with four characteristic cuts.

## Acceptance check

Inspect at small sizes, test each cut pattern on reversed colors and freeze on the most descriptive frame when motion is reduced.

## Reference

[Bright Biotech](https://www.brightbiotech.co.uk/) · [Awwwards](https://www.awwwards.com/sites/bright-biotech) · [Recording](https://www.awwwards.com/inspiration/animated-icons-core-values-bright-biotech) · Site of the Day · Jul 18, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
