---
name: product-availability
description: "Build a stock or capacity display with two product cutouts, a measured progress marker and a switch between the counted amount and the remainder."
---

# Product availability

## Use the working template

Two angles of a product frame its total stock and reserved quantity. The progress marker reads from the same counts as the type. Change the view to see how many are still available.

Tap the figures or press Enter or Space to switch between the counted amount and the remainder. Replace the two cutouts and change the labels to match your inventory.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The sample uses illustrative reservations for a batch of cameras. Set Total and Count from one stock record. Clear Known to leave the count unreported.
- Use transparent product images with similar visual weight. Set each tilt independently. Clear Remaining to make the view read-only.

## What to preserve

The Apple Fitness+ reference pairs two large readings on one closing edge. A pair of cutouts frames opposite corners. The labels sit high beside the digits, leaving space for a short progress track below.

## Implementation

Use one inventory record for the entire component. Put its total on the upper line. The lower line shows either the counted quantity or the total minus that quantity. Drive the marker position and percentage from the displayed lower number divided by the total. Use the same intermediate number for the marker during a view change.

Measure the localized numerals and both possible lower labels before placing the images. Keep a shared right edge for the figures. Give each product view a separate rotated box and account for transparent margins. Keep the proportions of the image. Hold the placement steady when switching views.

## Brand and content controls

Set `total` and `count` to nonnegative whole numbers. Set `product` to the item being counted. Choose `label` and `remaining` as a complementary pair. Use `view` to open on Count or Remaining. Clear `remaining` for a read-only display.

Set `known` to false for an unreported quantity. A missing quantity appears as a dash. Zero is a measured number. A zero denominator hides the percentage. An amount above the total retains its actual percentage and fills the track to its end. The remainder switch is unavailable for those records.

Use `firstImage` and `secondImage` for different angles of the same subject. Transparent PNG or WebP cutouts give the type room to breathe. Tune both tilts, image size and shadow after replacing the artwork. Set the number face, caption face, weight, locale and colors independently. Keep the accent legible against the paper. Set `duration` to zero for a still layout with immediate view changes.

## Example adaptation

A studio is shipping 175 of 250 audio mixers. Use Mixers for the product, Shipped for the first label and In stock for the other. The switch should change 175 and 70% to 75 and 30%. Use two views of that mixer.

## Acceptance check

Compare zero, partial and full inventory against the stock record. Recheck the percentage after switching with a tap, Enter or Space. Verify an unreported count, a zero total and long localized numbers. Check the focus outline and test the layout at phone width with the replacement images.

## Reference

[Apple Fitness+](https://www.apple.com/apple-fitness-plus/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
