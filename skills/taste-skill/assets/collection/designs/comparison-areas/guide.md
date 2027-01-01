---
name: comparison-areas
description: "Show differences in two-dimensional extent using nested proportional areas with labels and accessible detail."
---

# Nested comparison chart

Use this when values have two comparable positive dimensions such as physical sizes, resolution or geographic extents. Check that the dimensions really nest. An item wider but shorter than its neighbor needs a separate comparison or a different chart.

## Construction

Sort the sample by area and validate that x and y both increase. Set one common scale from available width and height after reserving axes and label space. Anchor the rectangles to a shared corner. Compute every rectangle from the measured data. Put each label inside the free region left by smaller rectangles. Shorten labels or offer focus details when that region gets too thin. Never distort the data to create text space.

## Adapt to the project

Expose caption, xLabel, yLabel, font and a list of name, tag, x, y, detail and fill. Preserve units across all items. Use a mostly monochrome series ordered by value. Choose axis, label and labelText colors at the actual background luminance. Cap corner radius to avoid implying a materially different area.

## Example

For an equipment case guide, compare nested internal dimensions from the actual specification. Show dimensions at rest and reveal examples of supported equipment on focus. Keep the same unit on both axes.

## Check

Validate with a known double-width and double-height rectangle. Its displayed area must quadruple. Inspect the smallest case, large labels and nearly identical dimensions. Expose a text description of every value and support keyboard inspection.

## Reference

Rectangles share a bottom-left corner. Each successive tier is taller and wider, with its label in the exposed area.

[Claude](https://claude.com/) · [Selected source](https://mobbin.com/sites/sections/9a9ef5bc-ad77-4e19-851d-1a84f4c3cb64)
