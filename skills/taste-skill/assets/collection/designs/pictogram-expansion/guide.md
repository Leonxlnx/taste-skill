---
name: pictogram-expansion
description: "Build an independent artwork using pictogram expansion. Choose a single outline icon from a grid."
---

# Pictogram expansion

## Use the working template

Twelve botanical shapes pair their single-ink contour with a modeled counterpart. The chosen icon moves to an optical center on a shared ray, and the relief arrives on two stacked, matte porcelain tiles.

Select an icon or use the arrow keys to expand it. Supply separate mask and relief artwork per entry, change the layout density and spacing, and balance the contrast of inactive marks.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start from two versions of the same symbol. For the strongest comparison, match the outer bounds even when the light or material treatment changes. Use alpha icons for the small view.

## What to preserve

A quiet field of outline symbols ends with one ink-black picture glyph. A translucent cone fans out from it toward a large, tactile version with raised mountains, a sun and stacked paper corners.

## Implementation

Choose a single outline icon from a grid. Carry its exact landmarks across to a relief at roughly six times the linear scale. Use separate materials for positive and recessed shapes, including one brightly textured foreground piece. Bridge matching top and bottom corners with a very pale trapezoid under both representations. Lower the contrast of neighboring glyphs while preserving consistent stroke weight in the source grid.

## Brand and content controls

Accept a family of paired line and relief assets, selected index, magnification and surface palette. Match silhouettes and camera angle across all pairs.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

For a parks guide, expand a trail marker into an enamel peak, felt trees and a brass compass point.

## Acceptance check

Check center alignment after every selection. On narrow screens reorient the wedge downward. If selectable, label each glyph and support keyboard focus.

## Reference

[Microsoft](https://microsoft.design/articles/embracing-vibrant-universality-in-fluent-illustrations/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
