---
name: radial-profiles
description: "Build small radial profiles with coordinated selection, measured vertices, a common unit and an optional reference series."
---

# Radial profiles

## Use the working template

Compare two daily profiles at the same hour across several locations. Filled marks show the current series and open circles show the reference. All panels use one radial scale from zero.

Choose a time below the charts or point to a spoke. Use the arrow keys to step through the cycle, Home and End to reach its limits, and Page Up or Page Down to reveal more panels.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Provide one label per equally spaced position in the cycle. Each item takes a name and arrays of current values and optional reference values in the same order. Negative or absent readings leave gaps. Zero is measured at the center.
- The outer rail denotes the largest measurement or the supplied ceiling, whichever is greater. Set the ceiling to zero to fit the data. A common unit applies to every panel.
- The example compares illustrative bicycle checkouts per hour on two weekdays. Use one sampling interval across all locations. An optional image appears beside the name when space permits.

## What to preserve

The observed strip uses three aligned wire constructions on a dark field. Small colored nodes distinguish the rails and fine dividers separate the panels. Keep the aligned centers, distinct marker shapes and difference in weight between foreground and background. Tie every vertex to a reading.

## Implementation

- Place the first sample at twelve o’clock. Divide the circle equally among the ordered positions. Use the same angle in every panel. The scale runs from zero at the center to the common ceiling at the perimeter.
- Draw the reference with a dashed line and open markers. Give the primary series a stronger colored outline and filled markers. Use a subtle fill only for complete cycles. Leave breaks around unavailable data, including at the seam.
- Update the active spoke, current value and reference value together across all panels. Keep the common selector and the unit visible when a chart is too small to label every spoke. Use the reference key only if the collection has reference data.
- Support taps, pointer movement and arrow keys. Page Up and Page Down expose additional panels. Provide the full text of every observation, including missing values. Dispose of listeners and backing canvases when unmounting.

## Brand and content controls

Supply up to 12 items and 36 equally spaced labels. For each item set name, values, optional reference, shape and marker. Choose a circular or polygonal scale rail. The marker may be a circle, square, diamond or hexagon. An optional image can identify the location beside its name at larger widths.

The two series share a unit and a scale. Use negative values for missing records. The slot count follows the longest array or the full label list, so an incomplete location keeps its original angles. Short cycles with one or two observations use individual spokes. A lone position shows its scale alongside the markers when space permits. If the unit, labels or interval changes, update the selector’s accessible name too.

Set first to the initial one-based position and columns to the maximum number of panels visible together. Set the palette, text and caption fonts, stroke, marker size, scale and divider contrast. Use concise names at the minimum 320 by 152 pixel size. Dense or long series may scroll horizontally.

## Example adaptation

Compare observed reach against target reach in two orchards. Replace the hour labels with North, East, South and West. Supply distances in meters in that order, put the target distances in reference and change the two legend labels to match.

## Acceptance check

Compare a marker at half scale against a known midpoint. Select an angle in one panel and confirm that all visible values change to that position. Test a zero, an unknown reading, a shorter series, one location without a reference and an empty collection. Verify keyboard and touch access in a narrow frame.

## Reference

[Modal](https://modal.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
