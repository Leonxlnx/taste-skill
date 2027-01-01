---
name: edge-lit-relief-behind-a-wordmark
description: "Build an independent artwork using edge-lit relief behind a wordmark. Build an alpha mask of each supplied emblem at two or three times the final pixel density."
---

# Edge-lit relief behind a wordmark

## Use the working template

Six open source tools sit over impressions of their own marks in warm black metal. A broad copper reflection catches only the raised edges and recedes under the lettering.

Sweep the light across the group with a pointer or the arrow keys. Supply a different rear emblem and a front signature for each impression, or leave the name blank for a single lockup.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start with transparent monochrome silhouettes. Each back image is enlarged relative to the longer side, then positioned with the two anchors.
- Adjust the bevel before the contrast. A thin monogram generally needs a wider crop and less bevel than a heavy symbol.
- Use a high contrast ink for the signatures. A complete logo lockup can replace the front image and name together by leaving the name empty.

## What to preserve

Each wordmark sits over a much larger dark version of its pictorial mark. Light picks out just a few sloping edges. The clearest portions of the smaller white signatures remain inside dark pockets.

## Implementation

Build an alpha mask of each supplied emblem at two or three times the final pixel density. Scale it until its most recognizable edge leaves the crop. Blur the mask and take a directional difference to approximate a shallow bevel. Color the positive difference with a quiet blue or brand ink. Cut a broad low-contrast zone for the foreground signature. Keep the smaller mark unfiltered and centered optically.

## Brand and content controls

Support independent back and front artwork, bevel width, light vector, zoom, crop anchor, inks and contrast threshold.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Set a music festival sponsor list against shallow impressions of their original, simplified instrument shapes.

## Acceptance check

Check a thin outlined logo, an asymmetric fill, light mode, and a narrow column. Never fabricate missing secondary marks.

## Reference

[Linear](https://linear.app/) · [Mobbin](https://mobbin.com/sites/sections/d642f3cc-d0d1-4544-a1ad-28933c971840)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
