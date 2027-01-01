---
name: overlapping-pictograms-with-a-shared-spectrum
description: "Build an independent artwork using overlapping pictograms with a shared spectrum. Normalize stroke weight and optical height across a supplied pictogram family."
---

# Overlapping pictograms with a shared spectrum

## Use the working template

A shared spectrum travels through two clusters of botanical pictograms. Narrow overlaps mix the inks, while a single diagonal stays neutral.

Move horizontally to shift the spectrum across every silhouette or vertically to move its hot spots. Change the split, reorder the stamps or replace them with transparent artwork.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose transparent symbols of similar visual weight. Keep the main detail of each symbol away from its neighbors.
- Set the split to the number of icons before the slash. Give compact shapes a smaller width and use lift for optical alignment.
- A thicker stroke expands the existing silhouette. For crisp, intricate marks start at zero and use a small overlap.

## What to preserve

A small group of line symbols intersects solid geometric forms on a black field. The tools vary in opacity. Color changes inside the same icon and passes into the next. A white diagonal cut separates the two groups.

## Implementation

Normalize stroke weight and optical height across a supplied pictogram family. Pack the icons tightly by the distance between their visible contours, allowing selected edges to touch. Fill groups with two-dimensional color fields computed in the coordinate system of the whole strip. Apply a local offset to each field and blend only at intersections. Leave one deliberate gap or neutral separator.

## Brand and content controls

Expose custom paths, line widths, overlap pairs, field colors, axis, spacing, separator, opacity and corner treatment.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Connect recording, editing and mixing symbols with a red-to-gold spectrum over a charcoal studio backdrop.

## Acceptance check

Check at small sizes and in grayscale. Preserve a clear identifying feature of each pictogram, removing overlap before reducing line weight.

## Reference

[Google I/O](https://io.google/2026/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
