---
name: a-family-of-miniature-instrument-readouts
description: "Build an independent artwork using a family of miniature instrument readouts. Build a miniature display grammar around an integer pixel grid."
---

# A family of miniature instrument readouts

## Use the working template

Forty miniature weather and survey displays share a two-ink, 30 by 40 pixel grid. The display language includes compass bearings, an aperture dial, split gauges, a tide profile, height maps and illuminated instrument legends.

Point to a face or step through the collection with the arrow keys. Click or press Enter to inspect that display at a larger pixel scale. Use Escape to close. Reorder faces or adjust individual readings, limits and units.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Mode selects a drawing from the 37 supplied instrument templates. Each uses its own reading and range. Enter clock readings as hours and hundredths for minutes, such as 18.05. Historical traces use the shared normalized samples. Mark missing values explicitly. Use short labels of up to six characters for sharp pixel lettering.

## What to preserve

Dozens of tiny rectangular displays share a pitch and a two-tone treatment. Some faces devote the whole area to a meter. Others fit six miniature controls, a tiny filter curve or a row of level marks under a compact black title band.

## Implementation

Build a miniature display grammar around an integer pixel grid. Give each data type a fitting encoding, such as a channel bank of stems, an amplitude trace or a set of bearing ticks. Reuse an inset, a cap height and a maximum stroke weight across the collection. Reserve solid reversal for selected labels and active channels. Render artwork at whole-number multiples of the base resolution. Supply a larger readable view of any face with meaningful values.

## Brand and content controls

Take channel data, short labels, display dimensions, palette, pixel font, instrument type, active selections, gaps and column count.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Create a field weather set with a rain histogram, wind direction fan, pressure trace and daylight scale, all on the same monochrome grid.

## Acceptance check

Inspect at nominal size and at 2×. Check that micro-labels stay separate, extrema are clipped consistently and missing readings remain distinct from zero.

## Reference

[Teenage Engineering TX-6](https://teenage.engineering/products/tx-6)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
