---
name: metric-sweep
description: Lay out a responsive group of large figures with short explanations and a family of accelerating strokes fitted to the final numeral. Works with mixed units, schedules, capacities and event facts.
---

# Curve through figures

Use this when three to five numbers deserve the same visual weight and the brand can carry an expressive line through them. Keep the numbers as selectable, accessible text. Treat the stroke as an editorial cue. It has no scale. If the task calls for reading values from a curve, use a measured chart with a defined axis.

## Establish the data and hierarchy

Read the supplied facts in order. Decide which labels must stand alone, which figures need a unit and which have a useful breakdown. Preserve decimal separators, currency symbols and leading zeroes in formatted strings. Check the arithmetic before designing the row. When the source does not establish a figure, leave that entry out.

Use the client's narrowest strong display face for the figures. Start with a stroke weight that leaves small counters open at a 50 px cap height. Use the same family for digits and suffixes. A short “h” or “+” can sit at 73% on the same baseline. Reserve a legible medium-weight text face for the caption. Two to six words usually carry more information here than a repeated description of the organization.

## Find a type size that survives edits

1. Measure the drawing surface, including its available height. Set inline padding near 5% of its width. Allocate each figure an equal pitch. Leave about 12% of the pitch free between neighboring text boxes.
2. Start with at most four columns. When the viewport cannot give a column roughly 160 px, increase the row count. Balance the rows so a five-item collection can become three plus two. Keep all item origins aligned to their row's own pitch.
3. Render the values and unit spans at 100 px in the actual display face. For item `i` measure the total text width `mᵢ` and available width `aᵢ`. The common upper bound is the smallest `100 × aᵢ / (mᵢ × widthScale)`. Choose the smaller of this bound and the target derived from the row height. Apply any horizontal compression to the value only.
4. Stack the short caption and its optional explanation in a single grid cell. Keep one invisible so that the taller copy still participates in layout. Measure the maximum caption height per row. Use a gap near 6% of the row height and reduce the common display size if the group exceeds its row.
5. For a single row, place the figures and captions together just below the vertical midpoint. Give the open area above the last number to the rising stroke. In multiple rows, center each group more tightly. Re-measure after font loading, localization and host resizing.

## Fit the curve to the type

Use a canvas below the text. Work in host coordinates with the origin at the upper left. Set `e` to the horizontal fraction at which the curve rises out of the bottom, usually .12 to .22. Let `z` be the final height coordinate, about .055 of the host height. For normalized horizontal position `x` from `e` to 1, use

```text
u = (x - e) / (1 - e)
y = 1 - (1 - z) × u^p
```

Measure the center `(cx, cy)` of the last figure in the top row, including its actual rendered width. Solve for the exponent.

```text
p = log((1 - cy) / (1 - z)) / log((cx - e) / (1 - e))
```

Clamp the logarithm inputs away from zero and one. For a typical row, keep `p` between 1.2 and 6. The optional `bend` multiplier controls how late the turn arrives. Recompute it when text or columns change. A phone layout can retain one continuous line crossing the two rows.

Draw the main stroke about 2.4 px at 1120 px width. Add two or three echoes from the same origin. On each pass, multiply the rise by .85 and give the exponent a small increase so the paths fan out. Keep the first echo near a quarter of the leading stroke's opacity and halve it again on each subsequent pass. Test at actual display size. A soft coral over limestone paper works with very dark green type. For a dark customer palette, reverse the type contrast and reduce the echo opacity before changing line weight.

## Offer details only when they help

A metric with an explanation can be a native toggle. Hover or keyboard focus previews the explanation. A click, tap or Enter pins it, and Escape restores the original caption. Accent the number and a short segment of the existing path. Do not shift the baseline, replace the data or restart a counter on every interaction. Leave simple facts static when they have no breakdown. Use immediate color changes with reduced motion and cancel any active draw loop when the component unmounts.

## Example adaptation

A teaching schedule might specify three workshops, four meetings per workshop, twelve meetings in total and 18 hours of instruction. Use the sequence `3`, `4`, `12`, `18h`. Explain the last number with “Twelve 90-minute meetings”. If a fifth entry is added for capacity, recalculate the shared type size and move the endpoint to the new final figure. The schedule remains understandable with the line hidden.

## Review and reference

Test a one-digit figure beside `1,000+`, a decimal, a long translated label and a two-line explanation. At 390 px, confirm text does not touch neighboring columns. At full width, check the last figure overlaps the leading curve and the trailing curves remain subordinate. When the screen reader announces a metric, its value, unit and caption should all be present.

The [Shopify site](https://www.shopify.com/) and [captured Shopify Plus section](https://mobbin.com/sites/sections/3523b8f5-5edc-48dd-a21d-4b817e46b4b1) were observed on December 28, 2026. Condensed figures, mixed units and several accelerating lines appear in the still. The fitting equation, schedule and interactive explanations are independent additions.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Nordkai · Von Steg zu Steg

The time to arrive at the pier, departure, arrival on the island and return departure follow one line.

Replace each clock value with text of the same kind. Keep the labels short so the order still works in two columns. Choose a quiet curve color that leaves time values legible.

Take all four values from the same itinerary as the journey card. Update when the departure changes. A short descriptive label and HTML times make this readable without pointer interaction.

### Pip Harvest · Daily minimum

A single curve connects the remaining crop, its available shifts and the minimum daily limit. Compare the full month to the tightest stretch of dates.

Bind items to remaining, open and the rounded-up limit. Set columns 3, bend 1.5, stroke 3, widthScale 1 and duration 370. The adjacent 28-day strip contracts to the limiting dates. Leave an explicit dash if the crop has no open shift.

Explain how the last open shifts set the required pace even when the average looks easier.
