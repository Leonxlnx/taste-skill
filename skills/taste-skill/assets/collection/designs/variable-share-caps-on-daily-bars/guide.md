---
name: variable-share-caps-on-daily-bars
description: "Build an independent data using variable share caps on daily bars. Keep a fixed horizontal slot per period and a shared scale for the gross amounts."
---

# Variable share caps on daily bars

## Use the working template

A daily material-intake chart uses striped caps for three recovery assumptions. Known zero remains on its day. An unrecorded amount uses an open baseline circle.

Choose an assumption to recalculate every cap. When periods become crowded, point at a bar, tap it or press Page Up and Page Down to inspect its portion and total. Arrow keys still change the rate.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each rule is a fixed percentage of a known total. The upper reading is the portion. The lower one is the daily total.

## What to preserve

A row of slim green bars shows several days of activity. Each top is picked out by a lightly striped cap and a separate numeric label. One day has no bar and retains its place. A choice in the left column is outlined.

## Implementation

Keep a fixed horizontal slot per period and a shared scale for the gross amounts. For the selected rule, calculate the included portion of each amount. Anchor a clipped pattern to the top of each bar and set its height from the computed portion. Next to it show the quantity represented by the cap. Preserve a clear baseline annotation for known zero values and a separate missing state.

## Brand and content controls

Expose periods, totals, included portions or calculation rules, palette, pattern slope, decimals, units and selection.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Compare daily ticket sales with the portion reserved for community seats under different allocation policies.

## Acceptance check

Check a zero day, full allocation, missing totals, very short bars and values requiring rounding. Match every cap to an accessible table entry.

## Reference

[Stripe Capital](https://stripe.com/de/capital)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
