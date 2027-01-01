---
name: weighted-comparison
description: "Build a physical comparison of two to six categories. Set the weights from real quantities, balance each pivot from the subtotals and let people inspect the parts."
---

# Weighted comparison

## Use the working template

A hanging balance compares two to six parts of a total. Each picture’s area follows its quantity. Every arm hangs from the center of mass of the items below it.

Select an item for its contribution and note. Tap it again or press Escape to return to the total. The arrow keys move between items. Pull a weight with a mouse to set its arm moving.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set the label, unit and precision, then edit the items in display order. Values are nonnegative amounts in one common unit. The example uses grams of fresh fruit.
- Use Short Name if the full label only fits on wide screens. For new photos, try Zoom at 1 and both focus values at 0.5. Switch off Picture for a single item or choose Numbers for the whole set.
- Choose Weight to divide the tree near equal subtotals or Count to keep similar numbers of items together. Matching neighboring group names stay on the same branch where possible. Set Tilt to zero to hold every arm level.

## What to preserve

The observed illustration uses offset loads, visible side faces and hanging cords that stay vertical as a beam tips. Keep the mechanical relationship between the load and its distance from the suspension point. In this interpretation the quantities determine both the size of the weights and the joints of a freely hanging tree.

## Implementation

Mount the component and its stylesheet in a sized parent. A wide region near 3∶2 works for a feature. On a narrow page, start near 390 by 340 pixels. The canvas draws the hardware and photographs. Native buttons carry the visible quantities and names. Capture the full component for screenshots.

Give `items` two to six entries in reading order. In code each `BalanceItem` needs only a `name` and a numeric `value`. All image, appearance and grouping properties are optional. In Studio, duplicate a row to retain its editable fields. Use nonnegative quantities measured in the same unit. The total is their sum. Each circular face has area proportional to its value, so its radius scales with the square root of the value. At every joint with positive combined mass, measure the span between child suspensions and multiply it by the right subtotal divided by the combined subtotal. This gives the distance from the left suspension to the pivot. Each subtree acts at its own pivot.

A zero receives an empty attachment and a selectable label. A pair of empty branches hangs from the midpoint. The all-zero state omits shares. The appearance of the fittings has no bearing on the quantities.

Use `comparisonchange` on the parent to synchronize another view. It bubbles when a selection changes or clears. Its detail object contains `index`, `name`, `value`, `total` and `share`. The index is zero-based. Clearing the selection gives index −1 and returns the total. The share is a ratio from zero to one or null when the total is zero.

```js
function attach(root, options, onChange) {
  const receive = event => onChange(event.detail)
  root.addEventListener('comparisonchange', receive)
  const release = mount(root, options)
  return () => {
    root.removeEventListener('comparisonchange', receive)
    release()
  }
}
```

## Brand and content controls

- Set `label`, `unit`, `locale` and `decimals` for the dataset. The unit is a suffix. Use an empty string for a plain count. The precision setting controls the maximum number of fraction digits on ordinary amounts. Use adequate precision for your measurements. Display rounding does not move the pivots.
- Add `shortName` for narrow captions and `detail` for the text shown on selection. Short names appear only if the full name is too wide. Keep them within five characters for six columns on phones. A long detail remains scrollable.
- Keep related items consecutive and give them the same nonempty `group` to favor cuts between groups. Clear all group names for unconstrained splits. Setting `branching` to `Weight` favors similar subtotals. `Count` favors similar numbers of items. Both settings retain the input order and use the measured loads for every pivot.
- Set `face` to `Pictures` to display supplied images or `Numbers` for numeric faces. Turn off `picture` on a single row to mix the two. A missing image uses the item color. The circular crop uses `focusX` and `focusY` from zero to one. A `zoom` from 1 to 12 selects a smaller part of the source. Start with 1 and center both focus values at 0.5 when replacing the demo fruit.
- Choose `Amounts` or `Shares` for `display`. Numeric faces use the complementary measure when they have room. Narrow faces may show rounded whole percentages or omit the interior number. Tap the label or weight to inspect very small quantities.
- Set `font`, `captionFont`, `weight`, `paper`, `ink`, `hardware`, `cord` and `accent` for the brand. Each row’s color supplies the rim and fallback face. `stroke`, `depth`, `grain` and `seed` affect the material. `scale` adjusts the span within the available width. A `drop` from zero to one lengthens an individual cord.
- Set `tilt` from zero to 14 degrees. Available clearance also limits the angle. Raise `stiffness` for a faster return and `damping` to shorten oscillation. Zero tilt or reduced motion holds the arms level and leaves selection available.

## Example adaptation

For a project recap, compare 32 hours of research, 48 of design, 60 of production, 36 of content work and 24 of testing. Give the first two rows the same group. The resulting 200-hour balance shows production as 30% of the total. Use each detail to explain the work included in that category.

## Acceptance check

Compare a two-item 80–20 split and a larger set with unequal groups. The larger value belongs closer to its pivot. The visible circles in the two-item case should have a diameter ratio of two to one. Pull a weight and confirm that all supporting cords stay vertical. Test one zero and an all-zero set. Check the names and quantities on a small phone. Use Tab, Enter or Space, the horizontal arrow keys, Home, End and Escape. Confirm that selection survives a resize and that an inactive balance settles.

## Reference

[Notion](https://www.notion.com/) · [Mobbin](https://mobbin.com/sites/sections/eec3382d-7cd8-4ed4-859e-667ac316a987)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Fabric quantities

Four fabric samples hang in the same proportions as their area in a 60 m² order.

Use actual lengths or areas with consistent units. Keep the texture visible at phone size and save a short name for the smallest fabric.

Choose adjacent samples with different weaves. Each disc uses the measured quantity to calculate its area.

### Project hours

A 200-hour sample project splits across five kinds of work. Each group has a separate pivot.

Group tasks the same way as the estimate and enter their hours. The percentages follow the total automatically.

Replace the notes with the scope of each task. Compare the longest and shortest labels in the narrow version.
