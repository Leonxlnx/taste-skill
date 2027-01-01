---
name: pictogram-comparison
description: "Build a two-category pictogram comparison with exact counts, fractional symbols, swappable artwork and selectable periods."
---

# Pictogram comparison

## Use the working template

Two counts divide a single field of matching symbols. The readouts show exact counts and complementary percentages. A partial symbol divides by the visible area of the image, including holes and transparent edges.

Choose a period with a tap, click or arrow key. Compare the same two categories across periods, replace the image, adjust the number of symbols or supply a single pair of counts.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use opened and closed for the first pair and add up to seven more pairs in comparisons. Set comparisons to an empty list for a single period. The default bike-share records are illustrative.
- Each symbol stands for the same fraction of the total. The first category fills from left to right, then top to bottom. Exact counts remain available even for a share smaller than a screen pixel.
- Use a transparent cutout for a silhouette. Shaded mode preserves detail in photos. Dark ink mode turns dark marks on white into a mask. A missing image falls back to simple circles.
- The example uses a local [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) cycling pictogram under the MIT license. Keep its bundled notice when reusing the artwork.

## What to preserve

The observed survey pairs two kinds of openings with clearly printed percentages. Carry forward the connection between a recognizable, repeated object and a quantitative split. Use a single shared field for both categories so every symbol has the same numerical weight.

## Implementation

- Supply two nonnegative counts for each period. Compute the total and the first share from those counts. Round once, then derive the second displayed percentage as the complement. Use inequality signs when rounding would hide a real minority. With a zero total, show the supplied empty message and leave both shares undefined.
- Size the symbols equally and fill them in reading order. For an uneven cutout, measure the sum of alpha values in each image column. Integrate across the columns until the remaining fraction is reached. Blend only the boundary column. Preserve holes and transparent outer edges.
- Match the first and second palette colors to the numbers and keys. Stripe the second category when another visible distinction is needed. A period change updates the totals and symbol split together. Briefly lift the symbols that changed ownership, keeping their area fixed.
- Use a single keyboard stop for the period selector. Arrow keys, Home and End move the selection. Keep the chosen option in view, announce the new counts and preserve them when reduced motion is enabled.

## Brand and content controls

Set the two category names, period name, unit, symbol caption and empty-state copy. The initial pair uses opened and closed. Additional comparisons each take a name and those same two counts. Use first to choose the starting period, counting from one. Remove the additional periods to present a static comparison. Choose a text face and a caption face with the necessary numerals and symbols.

Use imageStyle set to silhouette for flat transparent artwork, shaded for tinted photographic detail or darkInk to extract a dark drawing from white. Use a cutout with a legible outline at small sizes. Set symbolCount from 1 to 100. Ten, twenty, fifty and one hundred provide particularly simple scales. Gap controls spacing. Precision controls the displayed percentages.

For a 320 by 280 pixel frame use short labels and check the smallest pictogram. Long category names wrap to two lines. Keep complete source counts available in the accessible description. For very small minorities, a subpixel area may be invisible at the final size. Retain the printed counts and inequality signs.

## Example adaptation

Compare the share of seedlings planted with those still in storage. Replace the rider with a licensed seedling cutout, use the same symbol for both groups and supply monthly inventories. Keep the same palette and symbol count across the months.

## Acceptance check

Compare 0 and 100, 1 and 2,001, equal counts and two zeros. Try a strongly asymmetric mask and measure the visible share on either side of the fractional symbol. Check the first and last periods by keyboard and touch, then replace the image with a photograph. With reduced motion enabled, all totals and the selected period should agree on the first frame after the image loads.

## Reference

[Anthropic](https://www.anthropic.com/institute/your-thoughts-on-ai/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
