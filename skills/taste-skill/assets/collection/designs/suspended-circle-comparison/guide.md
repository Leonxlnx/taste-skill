---
name: suspended-circle-comparison
description: "Build an independent data using suspended circle comparison. Space anchors at a fixed pitch."
---

# Suspended circle comparison

## Use the working template

Suspended circles share a centerline. Colored overlaps identify neighboring proportions. Fine leader lines connect the chart to a shared baseline of values.

Supply arbitrary positive measures, labels, units and inks. Adjust overlap or the entry duration. Tap the plot to replay.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Areas are proportional to the measures. Percentages are printed as supplied. Keep the unit empty for raw totals.

## What to preserve

Four circles settle along a common horizontal centerline. The two large circles overlap with a darker intersection. A thin vertical stem runs from the center of each circle down to its color-matched percentage and category.

## Implementation

Space anchors at a fixed pitch. Compute radii from the square root of the values for area encoding. Set the largest radius to a little over half a pitch so neighboring leaders can overlap slightly. Composite the discs with multiply blending on a light field. Draw small center points and reveal stems downward after the discs settle, aligning label baselines below the largest allowed disc.

## Brand and content controls

Configure comparison values, categories, scale, overlap allowance, inks and label precision. Keep numeric labels independent of bubble size.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Show a festival’s audience mix across four ticket categories with ink blue, saffron, teal and red circles.

## Acceptance check

Check that zero values have labels without false area. Prevent disks from crossing another anchor and offer a static labeled chart when motion is reduced.

## Reference

[Google](https://blog.google/company-news/outreach-and-initiatives/google-news-initiative/using-data-gif-maker-compare-data-and-tell-stories/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
