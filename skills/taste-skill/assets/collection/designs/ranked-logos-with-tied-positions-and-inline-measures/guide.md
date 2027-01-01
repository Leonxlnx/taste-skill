---
name: ranked-logos-with-tied-positions-and-inline-measures
description: "Build an independent data using ranked logos with tied positions and inline measures. Sort records stably and compute competition ranks from unrounded values using a declared tie rule."
---

# Ranked logos with tied positions and inline measures

## Use the working template

A ranking of sample ballots under one denominator. Compact marks, proportional bars and aligned scores share a strict grid. Exact ties are identified before rounding.

Change the logos and counts, toggle brand names, set the length of the list and choose a tie policy. Tap a row or use arrow keys to give the selected bar an outline.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The fictitious votes are a formatting example. Use a single shared denominator. A percentage scales by 100. Other unit strings display the raw measures.
- Competition assigns 1, 2, 2, 4. Dense assigns 1, 2, 2, 3. Ordinal preserves input order among ties and gives each row a distinct position.

## What to preserve

Each row aligns a compact rank, an organization signature, a short progress bar and a precise percentage. Equal results share the same position, with a tiny equality sign. One row uses a hollow bar against filled peers.

## Implementation

Sort records stably and compute competition ranks from unrounded values using a declared tie rule. Fit each supplied mark into the same optical box. Keep a shared bar origin and use absolute proportions, preserving the unfilled tail. Highlight a chosen entry with a contrasting stroke and a clear text equivalent. Use tabular figures and line up the units.

## Brand and content controls

Expose names, marks, scores, denominator, units, precision, tie policy, selected record, colors, bar geometry and visible rank count.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Compare the share of packaging returned to each participating shop while keeping tied branches side by side in reading order.

## Acceptance check

Verify long names, ties across a cutoff and rounded values that appear equal. Include the real scale and the observation period.

## Reference

[Monzo](https://monzo.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
