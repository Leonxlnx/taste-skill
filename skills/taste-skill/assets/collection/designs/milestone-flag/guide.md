---
name: milestone-flag
description: "Build a selectable milestone chart with an illustrated fabric flag, measured steps and a change calculated from the first period."
---

# Milestone flag

## Use the working template

A single stepped silhouette maps each milestone to a shared baseline. Selecting a step plants a fabric pennant at its measured height. The flag shows the change since the first reading, a value, a label or your own artwork.

Select a period by tapping or clicking its step. Use the arrow keys to compare nearby milestones, or Home and End to jump across the chart.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace the sample subscriber counts with two to eight nonnegative amounts in one unit. Count the flag position from one. Turn off Recorded on a step to mark a missing reading.
- Change compares the selected period with the first period. The flag shows the selected amount when no percentage can be calculated. An uploaded image replaces the lettering on the fabric.
- A short label works best on a narrow flag. Use a transparent image with high contrast against the flag color. Set speed to zero to hold the fabric still.

## What to preserve

The Intercom illustration joins the measured steps in a single contour. A hand-drawn loop leads to the flag. Keep the relationship between the size of the steps, the direction of the arrow and the selected period.

## Implementation

Draw the silhouette as a single path from one shared zero baseline. Use the same linear scale for every reading. Keep the pennant outside that measurement. Attach the pole at the top of the selected plateau. Reserve clearance for the fabric and any taller neighboring steps. Keep the outer hem, seams, eyelets and lettering on the same wave.

Put the readings beneath the baseline whenever an amount would be too tall for its step. Keep the period names in order. Only draw an ascending loop through a nondecreasing run with room above it. Selecting a gap keeps its position and hides the flag. Selecting zero puts the pole on the baseline.

## Brand and content controls

Set `levels` to two through eight objects. Give each a short `name`, a nonnegative numeric `value` and a `recorded` boolean. Set `recorded` to false for missing data. Use `metric` for the measurement name and `prefix`, `unit`, `locale` and `precision` for formatting. Place the chart beside copy that identifies the measurement.

Set `flag` to the opening period, starting at one. Use `measure` to choose between `Change`, `Value` and `Label`. Change divides the difference from the first reading by that reading. It falls back to the selected amount if the first period is missing or zero, or if the first period itself is selected. Set `since` and `changePrecision` for the comparison wording and decimal places. Label uses `banner`. To print a supplied asset on the flag, set `image` to a transparent cutout. Clear it to restore the calculated type.

Choose a contrasting pair for the fabric and its print in `colors`. Change the display and caption fonts individually. Adjust `flagWidth`, `inkWidth`, `loop` and `speed`. Zero removes the arrow or stops the fabric motion for the last two controls. The flag stays still with reduced motion.

## Example adaptation

Show established membership counts at the end of four enrollment periods. Set the first reading to 400 and the last to 540. The last pennant should read +35%. For a launch announcement, switch to Label and use a short release name.

## Acceptance check

Compare every amount with the original data. Move the marker with a tap, drag or arrow keys. Verify the first and last positions, a missing reading, zero, a decline and a replacement image. Keep the flag clear of the steps and use four or fewer periods on a narrow phone when the values or names are lengthy.

## Reference

[Intercom](https://www.intercom.com/) · [Mobbin](https://mobbin.com/sites/sections/cd43b6c3-1461-44cc-afa5-5205ff751a33)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
