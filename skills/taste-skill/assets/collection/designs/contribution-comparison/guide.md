---
name: contribution-comparison
description: "Build a contribution comparison with proportional circle areas, aligned slices for the selected category and optional whole-unit marks."
---

# Contribution comparison

## Use the working template

Each circle’s area represents a group total. A named slice carries the same color across groups. Select a contributor to align its slices at twelve o’clock and see its share of each group and the combined total.

Choose a name or tap a slice. Use the arrow keys to compare other contributors. Home returns to the complete breakdown. The counts and percentages stay visible when a slice is too small to tap.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply up to 12 sets of named parts with nonnegative values. The name joins a contributor across groups, regardless of order. Repeat names to combine their values. Omitted names count as zero. A missing or negative reading marks the whole group unknown.
- The total is derived from each set’s parts. A legacy value without a parts list remains an aggregate. No equal parts are inferred from a count alone.
- Marks appear only when every amount divides into whole units at the chosen markValue and the symbols fit. Group areas and slice angles still use the full numbers when marks are hidden.
- The example is an illustrative produce-delivery tally. Replace the groups, names, values, units and palette together for another comparison.

## What to preserve

The observed graphic turns a solid quantity into separate units while its total remains readable. Keep one stable scale for the groups and make individual contributions inspectable. The new comparison uses measured circular slices with a visible baseline and exact labels.

## Implementation

- Accept an array of sets with a name and a list of parts. Each part supplies its own name and value. Build the category order from first appearances. Match repeated names across groups and combine duplicates inside a group.
- Compute each group’s total from its measured parts. Set its circle radius proportional to the square root of that total. Set the angle of a slice proportional to its contribution within that group. Equal quantities then occupy equal geometric areas across the chart.
- Selecting a contributor rotates its slices to a common twelve o’clock start and offsets them slightly. Keep other slices visible in context. Update the combined count, combined share and all group readouts together. Return to the full composition with the first legend option or by selecting the raised slice again.
- Show a dot for each whole multiple of markValue only when the values divide exactly, no group needs more than 180 marks and the frame provides enough space. Hide the mark key whenever the dots are suppressed. Leave the measured sectors and numbers intact.
- Use named keyboard controls for every slice, including those too small to select reliably by touch. Keep a complete text list. On narrow portrait screens arrange the groups in rows with their readouts alongside. Allow longer lists to scroll.

## Brand and content controls

Provide 1–12 sets with up to 20 parts per set. Use consistent names and units across groups. An omitted category contributes zero. Mark an incomplete group with an unavailable or negative reading. Exclude unknown groups from the combined denominator. A known zero total has no defined percentage.

Choose colors in the order categories first appear. Set the all-categories label, overall caption, unit, singular form and accessible labels. Set first to 1 for the complete view or 2 for the first named contributor. Tune the rise, spacing and transition. Use a frame of at least 320 by 280 pixels with concise names. Select precision to preserve meaningful decimals.

## Example adaptation

Compare hours worked in three weeks. Supply entries for planning, assembly and testing. If a team records two assembly sessions in one week, use the same name for both. Select testing to compare its share across every week. For quarter-hour data use a mark value of 0.25 or disable marks.

## Acceptance check

Compare circle areas against known group totals and verify that each group’s angles sum to one revolution. Choose a contributor appearing in a different order in the next group. Check a missing contributor, a known zero, fractional amounts and a very small share. Verify touch and arrow keys, Home and End, scrolling, reduced motion and disposal.

## Reference

[Mercury Treasury](https://mercury.com/treasury)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
