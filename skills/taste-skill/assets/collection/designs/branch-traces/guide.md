---
name: branch-traces
description: Design branching milestone tracks, cumulative line charts or a linked pair using one set of timed project records. Choose this when a fork in a process matters as much as its outcome.
---

# Branches and progress traces

Make the dependency legible first. One quiet incoming track should visibly split into named successors. Adding a chart makes sense when each successor also has an ordered series of observations. Keep both pieces usable in isolation.

## Pick the view from the evidence

Read the project plan, milestone dates and count definitions. Find the event after which several groups can work independently. Name those groups in the customer's language. A sequential chain needs a different topology. Do not diagram a fork unless the work really branches.

- A process overview with no dated evidence needs only the branching section. In the example, use `showBranches: true` and `showPlot: false`.
- A report with comparable interval data can use the plot alone. Set `showBranches: false`, `showPlot: true` and `selected` to the zero-based series that supplies the columns.
- With both, calculate the marks and the traces from the same lane records. Put the fork on the left with roughly 56% of the width. On a tall phone, stack the plot below it.

## Normalize the records

One lane needs a short title, a distinguishable color, a small visual offset, an ordered array of nonnegative increments, and milestone indices counted from one. Normalize dates to uniform buckets before drawing. Use the same time origin and unit across series, and track the distinction between an observed zero and a missing record. Truncate a series after its last known period. Resolve interior gaps from the source or break the path there. The bundled example expects complete increments.

Keep the initial milestones separate from lane measurements. A short pair such as “Edit” and “Lock” identifies a dependency. The horizontal stagger of the successor tracks helps the eye separate them. Use measured durations and a shared origin if the client requires a time-scaled schedule.

## Route the branches

1. Place the input as a dark horizontal bar bleeding out of the left edge, ending near `.34W`. Keep the corner radius under one sixth of its height. Fade the leading edge. Center a rotated square over each incoming stage and put the short stage name directly below.
2. If there are `n` lanes and the midpoint is `Y`, assign lane `i` to `Y + (i - (n-1)/2) × pitch`. Choose pitch from the available height per lane and roughly one sixth of the diagram width. Leave room above each bar for its title. Increase the internal height for a large set so labels retain breathing room.
3. Start each successor at `W × (.516 + .19 × offset)`, with offset between zero and one. For a curve from `(x0,y0)` to `(x1,y1)`, place the two inner cubic controls at `(x0 + .52Δx,y0)` and `(x1 - .52Δx,y1)`. The join is horizontal at both ends, including the straight middle route of an odd-sized set. Recompute the controls every time a track moves.
4. Fade the successor bars toward the right. Give the selected lane a clean colored hairline and a low tint inside. Put milestone diamonds at `6% + 82% × day / horizon` of each bar. Use hollows and one solid terminal mark so selection and order survive grayscale.

## Compute the plot

Define `horizon = max(last observed interval, last milestone, deadline) + tail`. The tail is a display allowance. Leave it empty except for any deadline treatment. Use `X(i) = plotLeft + i × plotWidth / horizon` for every line, event and boundary. Intervals end at integers, so a column for interval `i` is centered at `X(i - .5)`.

For each lane, initialize `S[0] = 0` and accumulate `S[i] = S[i-1] + counts[i-1]`. Scale all cumulative curves against the largest final sum. To avoid a false rise across a pause, use tangent zero when either neighboring increment is zero. Otherwise the harmonic mean `2ab/(a+b)` gives a smooth interior slope. Put cubic controls a third of a bucket inward from each point, moving the ordinate by a third of the local slope. End the curve exactly at the last observation.

Reserve about 18% of the plot height at the baseline for the selected lane's interval columns. Normalize these against the largest single increment across the lanes. The columns and curves use different scales. Reveal both the increment and the running count on inspection. Draw a quiet wash under the active trace, place tiny terminal dots on each line and use the same event diamonds below the chart. Clip fine diagonal hatching to the area beyond a documented deadline. Set the deadline to zero if none exists.

## Color and operation

Sample a charcoal surface and a lighter gray for the bars. Use a single vivid brand tint for the leading route with distinct secondary hues for the remaining series. Aim for recognizable text and a quieter neutral border. Reserve a warm warning hue for the cutoff. Exclude cards, product controls and dashboard labels from this illustration.

Use each lane as a named button. Hover and focus preview its record, activation commits it. Connect the selected route with a short, single pass along the same cubic. Give the plot focusable range semantics with a human-readable current value. Round pointer positions to the nearest observed interval and provide arrows, Home and End. With reduced motion or a hidden page, render the selected state immediately. Cancel pending frames on a new selection and disconnect observation during cleanup.

## Adapt it

For a publishing team, a locked manuscript might split into copy review, illustration checks and layout review. With only a workflow brief, draw the three routes and name their checkpoints. When the client supplies daily page counts, add the plot and label units “pages”. A four-day review of `[4, 0, 3, 5]` must produce `[0, 4, 4, 7, 12]`. Place the review meeting at interval three and the print deadline at five. The trace stops on day four, and the empty day five is not a forecast.

## Acceptance checks

Test one, two, three and five successors. Confirm all lines touch their moving bars at center height. Select a different branch and check that the wash, columns, date guides, readout and route all change together. Test repeated totals, an all-zero array, unequal lengths and a deadline inside the observed data. At 390 px check both separated views as well as the pair. Every cutoff and marker must use the same horizon.

## Reference

The [Linear site](https://linear.app/) and its [captured project-planning section](https://mobbin.com/sites/sections/310c96f7-e776-47d5-bcbf-4871dcda726a) were observed on December 28, 2026. The still shows a fork of milestone bars beside a cumulative plot with a hatched cutoff. The sound departments, shared data model, route selection and chart scrubbing are new. The example counts illustrate the arithmetic and carry no claim about Linear.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Lemon picking forecast

A grower compares daily picking estimates and cumulative crate counts for three lemon varieties.

A field survey and fruit count give all three varieties the same starting point. Select a variety to see its daily forecast in bars and the running total in the matching curve. Diamonds mark ripeness checks.

Enter one crate estimate per day, including zeros for rest days. Number the checks from day one. The example allows 28 days of picking before the packing deadline on day 29. Leave the hatched period empty.

### Live desk inputs

A producer checks two studio mics, a reporter’s line and a promo cart before the show.

The patch and cue checks apply to all four sources. Amber traces the channel selected at the desk. Each diamond marks the minute a source comes on air in a twelve-minute rundown.

Enter seconds on air for each minute. Mark the first minute of each appearance, starting at one. Use the horizontal stagger to separate the connections. Keep channel names under 15 characters for phone screens.

### Pip Harvest · Picking forecast

Meyer, Eureka and Lisbon lead to a daily picking chart with a cumulative line. Choose a cultivar and a day to open the corresponding shift.

Start with variation 1. Bind each lane’s counts to its 28 scheduled allocations and set markers at days 7, 14, 21 and 28. Set stroke 2.65 and size 1.24. Connect onSelect to the cultivar and onInspect to the shift. Preserve the chart’s native keyboard commands.

A high total can hide a closed day. Show that day and its effect on the running count.
