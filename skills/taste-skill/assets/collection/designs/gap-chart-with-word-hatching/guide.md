---
name: gap-chart-with-word-hatching
description: "Build an independent data using gap chart with word hatching. Define one numeric domain for both capacity and demand."
---

# Gap chart with word hatching

## Use the working template

A line of type fills the unused space in a floating power budget. A single interactive caliper reads the positive or negative margin with its time. Crossing the ceiling changes the hatch color and direction.

Replace time samples, demand and capacity independently. Move over the plot, touch it or use the arrow keys. Change the hatch label, pitch and angle.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The chart interpolates between samples with zero endpoint slopes to keep each interval inside its two source values. All calculations use raw samples.

## What to preserve

A fine orange curve encloses three uneven peaks against a straight ceiling. A repeated diagonal word fills the unused area above the curve. A vertical gauge joins a smaller peak to the baseline and a right-angle leader names the measured region.

## Implementation

Define one numeric domain for both capacity and demand. Construct a closed SVG path along the ceiling, then trace demand in reverse to close it. Clip a transparent repeating pattern of small rotated words into that path. Set tile pitch from the measured word width, leaving at least one x-height between rows. Draw both boundaries afterward. Anchor hollow gauge endpoints to the sampled value and baseline. Split the filled region at crossings if demand exceeds capacity.

## Brand and content controls

Parameterize the two series, unit, period, highlighted sample, hatch word and pen color. Supply a separate overflow pattern when needed.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

A venue operator could chart seats against ticket sales and fill spare capacity with the word available in violet.

## Acceptance check

Test a zero gap, an overflow and long translated words. Keep the pattern decorative and provide the gap values in a text summary.

## Reference

[Cloudflare](https://agents.cloudflare.com/) · [Mobbin](https://mobbin.com/sites/sections/028d64ed-9808-4094-b586-31511026ca78)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Nebenzeit · Arbeitsminuten

The space between the total and the curve shows which starting times cost the team minutes outside its working hours.

Each data point represents an actual 15 minute slot, so a day may contain 92 or 100 points. Multiply the meeting length by the number of offices for capacity. Subtract the sum of off-hours for draw. Keep the two units identical.

Choose a longer meeting and inspect the same starting time before and after the change.
