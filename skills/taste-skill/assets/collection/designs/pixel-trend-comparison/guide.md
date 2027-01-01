---
name: pixel-trend-comparison
description: "Build a continuous stepped trend with comparable periods, direct values, a shared selection and an exportable canvas."
---

# Pixel trend comparison

## Use the working template

A single stepped line carries daily output across four weeks. Each column prints the value for the same selected weekday. A square on the line marks the reading behind each number.

Select a weekday or drag across the line to compare the matching readings. Use the arrow keys to move one position at a time. Home and End reach the first and last readings.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The sample shows illustrative daily solar energy in kilowatt-hours. Replace every period, reading and label in the same order. Keep the sample interval and unit consistent.
- A short series leaves gaps at its end. Use zero for a measured zero. The chart shares one scale across all periods and draws from zero, including for negative readings.
- Set first to the initial one-based position. In a still export it also determines the printed comparison. Change cell size to adjust the amount of stepping.

## What to preserve

The observed dark field carries a continuous stepped silhouette behind a divided grid. A second scale of rules separates the content. Keep a single coordinate system, a limited tonal range and quiet space for the values.

## Implementation

- Place the periods in time order. Assign the same number of equally spaced positions to each. Keep measured zero separate from an absent reading. A missing slot breaks the trace.
- Find the minimum and maximum across all periods. Include zero in the scale. Use the shared zero as the origin of the filled area. Draw a single step path across period boundaries, with a square on each selected reading. Center the real samples in their slots. Subdivide with odd numbers of cells so the central cell lands exactly on the supplied amount. Snap vertical positions to the device pixel.
- Measure the printed names, amounts and units before allocating the plot. Preserve an uninterrupted band of contrast behind them at all widths. Keep the same size for comparable numbers. Move units below the amounts when space runs short.
- Synchronize the printed readings, markers and accessible description from one selected position. Use a single tab stop for the weekday choices. On longer lists use a native picker with previous and next controls. Support pointing, dragging, tapping, arrows, Home and End.
- Draw the entire still on the output canvas, including type, selection and units. Supply the full readings in accessible text. Dispose of input listeners and the canvas when unmounting.

## Brand and content controls

Supply two to four periods in items. Each period contains a short name and a values array. A single period also works. Provide up to 36 labels. If arrays differ in length, a short array leaves blanks at its end. Use null for a missing reading in code. Keep adjacent periods consecutive so the line at each division makes sense. For unrelated quantities use separate charts.

Set the title, unit, precision, one-based first position and control labels. The ceiling sets a lower bound for the top of the scale. Use zero for automatic fitting. Set paper and ink for the type and background. The three colors control the filled area, trace and selection in order. Adjust cell size, horizontal divisions, rule opacity, area strength and stroke weight. Use short period names and units for compact layouts. Large numbers can use compact notation when the full amount would not fit.

## Example adaptation

Compare three consecutive weeks of morning temperatures. Replace the values with daily readings in degrees Celsius, including readings below zero. Supply one label per day and set precision to one decimal place.

## Acceptance check

Compare the four selected readings to the input values. Confirm the active marks meet the line at the same relative day. Try a negative reading, zero, a blank, two periods of different lengths and an empty collection. Export a still and confirm it includes the labels, selected readings and unit.

## Reference

[GitLab](https://about.gitlab.com/de-de/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
