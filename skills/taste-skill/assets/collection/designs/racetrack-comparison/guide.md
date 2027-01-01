---
name: racetrack-comparison
description: "Build an independent data using racetrack comparison. Construct parallel paths from vertical runs and tangent semicircles."
---

# Racetrack comparison

## Use the working template

A running log takes the two bends onto a pale track. The category labels flip into two columns on small screens. Every marker travels the same path length at full distance.

Set your own comparison scale and series. Tap to replay the run-in. The readouts and the lane tips derive from the same clock.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set the ceiling to at least the longest distance. The chart raises it automatically if needed.
- The gaps between lanes control the marker size. For small spaces, prefer four lanes or fewer.

## What to preserve

Four pale lanes follow two opposing U-turns. Colored traces with small hollow endpoints advance along them while a left-hand column counts up in matching colors. Smaller totals stop on the first straight.

## Implementation

Construct parallel paths from vertical runs and tangent semicircles. Increase the radius of one bend by the lane offset and reduce the other by that same amount so every route has equal length. Map each value to a fraction of a shared maximum. Reveal the colored stroke with a dash offset and place its outlined marker at that exact path distance. Interpolate the displayed total from the same progress value.

## Brand and content controls

Accept named categories, units, scale maximum, lane spacing and reveal time. Increase the bend radius before adding lanes.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Compare orders shipped from four regional bakeries using coral, moss, indigo and mustard tracks across a monthly report.

## Acceptance check

Check that equal values cover equal distances, the smallest bend never collapses and zeros stay at the start. Keep final totals available in plain text.

## Reference

[Google](https://blog.google/company-news/outreach-and-initiatives/google-news-initiative/using-data-gif-maker-compare-data-and-tell-stories/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
