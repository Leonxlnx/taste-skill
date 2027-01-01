---
name: layout-subtitle-delivery
description: "Build a responsive subtitle reviews and delivery forecast section. Choose a language, inspect each day or compare three possible review speeds through the delivery date."
---

# Subtitle reviews and delivery forecast

One episode moves from picture lock to three language teams. Selecting a subtitle track connects its milestones with daily approvals, running totals and a delivery estimate.

## Start with one shared handoff

Night Ferry is a fictional episode. The editor locks the picture and timings once. Three teams then check translations against the same 1,200 cues. The first figure shows that handoff. The second shows whether the selected team can finish by the deadline at its current pace.

Collect one series of approved items per team. Use short names, a distinct color per track, two brief intake labels and one common target. Record one increment per day, including real zero days. Stop a series at the last observation. Enter review dates as one-based day numbers. The horizontal stagger separates the branches visually. Place the diamonds inside each rail according to its review dates.

## Link the two figures

The selected curve shares a color with its branch and completion percentage. Daily columns and cumulative curves use different vertical scales. They share each day’s horizontal position, and inspecting a day moves a thin cursor along the corresponding branch. Keep the plot quiet at rest so the user can see the relationships before reading the figures.

Progress and Forecast draw from the same counts. Start the projection at the last cumulative total. Average the most recent window of daily increments, multiply by each scenario factor and round to whole items per day. Stop adding when the target is met. The sample French track has 972 approvals after 40 days. Its last seven days average 33 per day, enough to finish the remaining 228 on day 47. At the slower rate of 23 per day, 44 cues remain on day 48.

## Adapt the pair

For a photo archive, branch a shared scan into cataloging, rights checks and image descriptions. Count completed files against the same collection size. Replace the episode line, headings, body templates, units and deadline. Keep the names and factors of up to three scenarios in agreement. Use {window} in the baseline name so shorter histories display the actual sample size.

Use equal columns on a wide screen. Give the diagram its full width and reserve space around the chart. At tablet widths pair each visual with its own caption on the right. Stack the two figures on phones. Recheck the narrowest track with the longest translated label.

## Verify

Preview a branch, leave it and confirm the last selection returns. Tap a different language and inspect a review day. Switch to Forecast, select a pace and change languages. The pace choice should persist. Verify arrow keys, Home, End, Escape, reduced motion and keyboard focus. Forecast needs at least one observation and two future intervals through the deadline for each track.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Linear](https://linear.app/) · [Mobbin](https://mobbin.com/sites/sections/310c96f7-e776-47d5-bcbf-4871dcda726a)

Choose a language, inspect each day or compare three possible review speeds through the delivery date.

Child components used here include `branch-traces`, `historical-series-splitting-into-forecasts`.
