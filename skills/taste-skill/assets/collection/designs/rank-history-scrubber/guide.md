---
name: rank-history-scrubber
description: "Build an independent data using rank history scrubber. Rank each period with a documented tie rule."
---

# Rank history scrubber

## Use the working template

This annual league chart uses the actual ranking in each month and preserves every series through crossings. The last visible period anchors the labels beside the dots.

Choose Trace for a complete chart with no controls. Use Replay for a visitor exploring results period by period. Equal readings share one rank while retaining separate paths.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose highest or lowest score first. If a sequence ends before the date range, its last reading carries forward.
- Trace keeps every period in the chosen window. Set Window to the sequence length. Drive rank:draw on the mount element with detail {progress:0.65} to advance the line without moving its label. Stroke sets line thickness, Bend sets the tension between data points. The reduced motion view is complete.

## What to preserve

Five colored traces run across equally spaced rank positions. Circular points align under a sparse date axis. Two traces swap places repeatedly while three remain level. Numbered labels sit beside their last points, above a play control and date slider. Pressing play restarts the traces at the left and extends them day by day.

## Implementation

Rank each period with a documented tie rule. Give each category a stable color and map its ordinal position to an equally spaced row. Join consecutive observations with straight segments and draw a slim white casing under paths at crossings. Reserve a column for the last visible rank and name. Bind the last visible period to a native range input and keep a fixed window of prior results.

## Brand and content controls

Expose categories, dates, ranking direction, tie handling, window size and playback speed. Measure labels before choosing tick density.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Track five independent bookstores’ most requested genres across eight Saturdays, using a distinct print ink per genre.

## Acceptance check

Test reordered and missing values. Break lines for unavailable dates and keep keyboard stepping synchronized with the visible end labels.

## Reference

[Google](https://trends.withgoogle.com/trends/us/holiday-trends/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Satzball · Standings

A single pass traces each player’s position across the rounds.

Supply one shared sample per played round after applying your event’s tiebreakers. Set Lowest for rank numbers and choose Trace to omit replay controls. Position the names beside the most recent result.

Use rank:draw with a progress value from zero to one. Keep final names in place as the traces extend. Provide a complete text summary by round.
