---
name: annotated-signal-traces
description: "Build an independent data using annotated signal traces. Give all series a common horizontal time domain and reserve a vertical band per series."
---

# Annotated signal traces

## Use the working template

Three synchronized traces give each event a compact name and live reading. The crop fades out horizontally, leaving the center open for sharp peaks.

Choose an annotated event for every series. Moving the pointer aligns all readings. Tap to hold the cursor. Press Escape to return to the original pins.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Samples use an even cadence. Supply comma-separated values per row and a pin from zero to one. Each row has an independent vertical scale.

## What to preserve

Three thin unfilled traces share a horizontal span. The blue trace has broad peaks, the mint trace has sharp spikes and the red trace makes a shallow repeating pattern. Small split labels sit next to individual features. Both ends dissolve into white.

## Implementation

Give all series a common horizontal time domain and reserve a vertical band per series. Preserve abrupt extrema when reducing samples. Use straight joins for spikes and short monotone curves for continuous data. Attach a compact two-part annotation to each chosen sample, separating operation and field with a hairline. Measure each label before choosing its above or below offset. Leave only sparse vertical guides and fade the outer tenth with a shared alpha mask.

## Brand and content controls

Supply timestamps, each series’ units and domain, marked events, annotation vocabulary and ink colors. Keep independent scales explicit in the accessible description.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

An air quality report could line up wind, pollen and particulates over 48 hours and mark two gusts and a rain event.

## Acceptance check

Keep peak timing aligned as the width changes. Move conflicting labels into a keyed caption at small sizes. Provide a table for exact values.

## Reference

[Vercel](https://vercel.com/) · [Mobbin](https://mobbin.com/sites/sections/bee45d3f-2707-4946-9e34-a7e88ad3be44)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
