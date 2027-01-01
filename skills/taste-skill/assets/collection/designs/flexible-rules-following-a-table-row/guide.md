---
name: flexible-rules-following-a-table-row
description: "Build an independent effect using flexible rules following a table row. Read the actual boundaries of the table rows."
---

# Flexible rules following a table row

## Use the working template

A film program with flexible rules. Dates, titles, formats and times stay readable as the highlighted strip travels between real table rows.

Focus or hover a screening. Replace the entries, then adjust the ink spread, bend, resting row, text size and timing. A long program scrolls independently.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an accent that keeps small reversed type legible. Set selected to −1 to start with quiet rules and no selection.

## What to preserve

The fine rules between award entries darken in a band around the current row. Lines above and below it bow gently while the columns retain their alignment. The band contracts back to hairlines after it passes.

## Implementation

Read the actual boundaries of the table rows. Draw a separate line layer behind them. For each boundary, map its distance to the pointer onto stroke width and a small signed bend toward the nearest row. Shape the curve with endpoints pinned at the column edges. Use contrast-aware text only on fully covered rows. Account for variable row heights and keep table semantics intact.

## Brand and content controls

Allow any number of rows, ink, resting weight, bend limit, influence radius, travel lag and active-row fill. Include focus and explicit selection as equivalents to hover.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Let a tour calendar flex like a ruled notebook when a date is picked, keeping cities and times fixed in their columns.

## Acceptance check

Test keyboard traversal through wrapped lines and the final row. Cap bending before adjacent rules cross and leave a clear static indication of the active row.

## Reference

[AUGE Experience](https://auge-xp.com/) · [Awwwards](https://www.awwwards.com/sites/auge-experience) · [Recording](https://www.awwwards.com/inspiration/hover-auge-experience) · Site of the Day · Nov 12, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Raycast · Befehlsnamen

Carry a moving selection across four real aliases while the visitor chooses a command. Each edited value also updates the search and printed sheet.

Enter the four command names and their short aliases in rows. Use a short lag and a narrow band. The selected alias should be at least as legible as the title when the band passes over it.

The selection refers to a real shortcut. The full demo lets the reader reassign it, use it in the command palette and print it.

### Tally Radio · Spielplan

An elastic rule follows the selected song across all six station tracks. Each row has a play button and a separate tape action.

Pass the actual clock and six titles through rows. Set inset 0, band .085, spread 1.55, swing .32, lag .086 and hairline 1.4. Move the station buttons into the row header and last cell. Send focus and track changes to the matching row.

Hear any cut at its real time and keep it for the trip without losing the listening position.

### Nebenzeit · Vorschläge

A flexible baseline tracks the alternatives. The selected time and its UTC offset head the list, followed by up to three alternatives.

Pass time, off-hours, zone and action into the four fields. In a narrow view keep the timezone visible for ambiguous local times. In the full planner the matching buttons advance the actual invitation.

Switch to a better time and verify that the chart, every office and the invitation change together.
