---
name: metallic-range-glyphs
description: "Build an independent data using metallic range glyphs. Accept a sequence of four-value intervals."
---

# Metallic range glyphs

## Use the working template

A shared temperature range replaces market data. A hard reflection and a slender dark edge describe a rolled body in cool steel. The chosen day takes a copper finish.

Set the outer and inner readings independently for each day, plus units and material. Move over a day, tap it or step through the records with arrow keys.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The body spans start and end. The stem uses the minimum and maximum of all four readings, preserving the visible span even when start equals end.

## What to preserve

A short sequence of reflective upright cylinders carries thin stems above and below. Body lengths and stem lengths vary. A narrow bright reflection repeats toward the same side of each cylinder.

## Implementation

Accept a sequence of four-value intervals. Position every body between its two inner values, using a straight stem for the outer range and a shared quantitative scale. Approximate a rounded material with a sequence of dark and light stops sampled across the diameter, keeping the top and bottom positions exact. Use a fine horizontal lip for a zero-height body and keep a visible whisker for very small ranges.

## Brand and content controls

Offer data, units, ordered labels, fill palette, diameter, stem width, reflection map, focus readout and accessible values.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Compare instrument test batches with polished steel cylinders between their inner quartiles and thin stems showing measured extremes.

## Acceptance check

Reject impossible range ordering. Check negative readings and constant values, and confirm the reflections do not hide endpoints.

## Reference

[Robinhood Gold](https://robinhood.com/us/en/gold/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
