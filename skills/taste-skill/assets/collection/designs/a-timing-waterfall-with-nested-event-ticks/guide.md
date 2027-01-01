---
name: a-timing-waterfall-with-nested-event-ticks
description: "Build an independent data using a timing waterfall with nested event ticks. Build an ordered interval tree using explicit parents."
---

# A timing waterfall with nested event ticks

## Use the working template

One request is decomposed into overlapping time spans with internal event ticks. Disjoint sibling operations can share a lane. The selected span is traced to its parent.

Select a bar for its duration, parent, start and relative offset. Edit spans, marks, parent references, grouping and the unit of time.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply each parent before its children, using one-based indexes or zero for no parent. Use absolute times for starts, ends and event ticks.
- Packing keeps sibling lanes together and never merges overlapping intervals. Durations remain independent of displayed row order.

## What to preserve

Short gray bars descend diagonally from a full-width parent interval. Some overlap in time. Tiny colored ticks occur within individual bars, and fine time markings are drawn over the root.

## Implementation

Build an ordered interval tree using explicit parents. Project every start, end and event onto the same horizontal time scale. Give sequential and nested intervals separate lanes and pack independent siblings that do not overlap. Preserve the measured gaps between bars. Pin significant events to their owning interval, drawing a narrow tick in a second ink. On focus expose duration, parent name and relative offset in a persistent readout.

## Brand and content controls

Allow interval data, marked event lists, row grouping, tick format, units, focus, colors and density.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Compare the overlapping stages of a film developing workflow, showing chemical changes as small ticks within each bath.

## Acceptance check

Check a zero-duration event, simultaneous siblings and markers outside their parent span. Give subpixel events a visible hit area without changing the displayed duration.

## Reference

[Vercel Observability](https://vercel.com/products/observability)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
