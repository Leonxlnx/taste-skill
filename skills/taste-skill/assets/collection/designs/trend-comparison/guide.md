---
name: trend-comparison
description: "Build an interactive trend comparison with editable data, a shared cursor, two horizontal scales and a resizable range navigator."
---

# Trend comparison

## Use the working template

Compare up to four readings against a shaded volume series. A shared cursor links the full history to the selected interval. The example pairs page views with mobile and desktop load times.

Move across the plot to read a sample. Drag the overview or resize its ends to inspect a different interval. Switch between the sample labels and cumulative volume without losing your place.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Paste comma or tab separated rows without a header. Put the label first, the shaded measurement second and one number per line series after that. Leave a cell empty for a gap.
- The editable example uses simulated traffic in 15 minute intervals. The cumulative axis requires a positive amount in every interval. Clear its label for measurements that cannot be summed.
- Use the arrow keys on the plot or either range handle. Hold Shift with an arrow to move the window. Home and End reach the limits.

## What to preserve

The COROS chart puts an area profile and two thin traces under a single reading cursor. The miniature history keeps peaks and sudden drops visible while readers examine a shorter interval.

## Implementation

Use the first measurement for the shaded area on the left scale. Compare one to four additional measurements in the same unit on the right scale. Match each legend sample to its stroke pattern. Keep both vertical scales stable as the selection changes. Preserve gaps and the extremes in each pixel column of the overview.

Use rows in chronological order. Numeric positions, ISO dates and clock times such as `08:15` use proportional spacing when strictly increasing. Other labels receive even spacing. Use ISO timestamps with offsets for data spanning midnight. The cumulative view plots each row at the running sum of its first measurement. Switching axes keeps the inspected row and both window endpoints.

## Brand and content controls

Set `data` to a string of up to 60,000 rows. Use plain numbers without thousands separators. Set `metric`, `metricUnit` and `metricPrecision` for the shaded series. The names in `series` match the remaining columns in order. Set their shared suffix and decimal places with `unit` and `precision`. Change `locale` for number formatting. Use the first color for the area and the following colors for the lines.

Set `labelAxis` and `totalAxis` to short labels. Use an empty `totalAxis` for a nonadditive measurement. Set `spacing` to `Totals` to open on accumulated volume. Both `first` and `span` are fractions of the record count. The first selects a record and the second sets the visible width. Adjust the two fonts, stroke width, fill and overview height to suit the surrounding page.

## Example adaptation

Compare order completion times in two fulfillment centers with order volume in the background. Set the shaded metric to orders and the comparison names to the two centers. Use hours for both lines. These rows include a missing second reading for one center.

```csv
Mon,310,4.2,3.8
Tue,526,4.5,
Wed,405,3.1,3.4
Thu,641,4.8,4.1
Fri,358,3.5,3.9
```

## Acceptance check

Check the first and last samples with the keyboard. Inspect a gap and a measured zero separately. Drag both ends, then the interior of the overview. Switch horizontal scales and confirm that the same sample stays selected. On a phone, check that the interval and the current value remain legible. Reserve about 350 pixels of height for the three-series example and extra height for longer labels or additional traces.

## Reference

[COROS](https://coros.com/stories/more-than-splits/how-grayson-murphy-mastered-the-trails-to-win-a-world-title)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
