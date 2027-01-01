---
name: backup-timeline
description: "Build a scrubber that compares an ordered transfer queue with its destination, using the same scale on both sides."
---

# Backup timeline

## Use the working template

A shared scale pairs each original with its copy. A scrubber fills the destination in queue order while the source stays fixed. The two totals and row values come from the same data.

Drag the timeline, use the arrow keys or play the transfer. With reduced motion, the play control steps to the next completed row.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply one size per item in a common unit. Rows keep their input order. Unknown or negative sizes show a dash and stay outside the total.
- Use progress for the initial percentage and duration for the full preview in seconds. Change the block count to adjust the visual resolution.

## What to preserve

The Raycast reference connects two fine grids of outlined cells to one shared label. The matching profiles make it easy to compare the two ends of a transfer. In this example the label moves between paired rows and the direction stays fixed. Fill marks copied data, outlines mark pending data and dots mark unused space on the shared scale.

## Implementation

Ask for the origin, destination, common unit and ordered list of items. Put each size beside its own name in `items`. For a task queue, use counts of jobs. For storage, convert all sizes into one unit before passing them in. Keep zeroes and leave unknown sizes out of the arithmetic.

Use the largest size to set both grid scales. Compute the copied amount for a row by subtracting the total of earlier rows from the overall copied amount, then clamp the result between zero and that row’s size. Fill pairs of cells from left to right with a partial fill at the leading edge. Derive the timeline divisions from the same cumulative sums.

The sample previews a sequential transfer at a constant rate. It does not read or write files. To present a live transfer, feed it measured values from your application and replace the preview transport with live status.

## Brand and content controls

- Set `source`, `destination`, `unit` and one to twelve records in `items`. Use a smaller unit for very small measurements. Visible numbers round to one or two decimals and compact from 1,000. The row text equivalent keeps two decimals.
- Use `progress` for starting percent and `duration` for seconds from start to finish. Use `blocks` for the maximum number of two-cell columns per row. Narrow screens fit fewer columns to preserve the gaps.
- Pick a source and destination color that contrast with `paper`. Keep `ink` legible and adjust the outline with `stroke` and the cell spacing with `gap`. Set `font` for labels and totals and `captionFont` for the row values.
- Allow about 360 pixels of height at phone width for five rows. Longer queues scroll independently. Keep the two endpoint names short and verify any renamed rows at the narrowest supported width.

## Example adaptation

A video editor previews a 160 GB project backup. At 55% the destination has all 48 GB of footage, all 24 GB of audio and 16 GB of edits. Stills and exports remain in the queue.

## Acceptance check

Compare the start, a row boundary and the end. At 100% both sides must match, even with fractional sizes or repeated names. Try a zero, an unknown size, a large item and a long queue. Test Home, End, arrow keys and a touch drag on the range. Pause and resume. With reduced motion, activation advances one item at a time and resets after completion. Call the returned cleanup function before remounting.

## Reference

[Raycast](https://www.raycast.com/pro)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
