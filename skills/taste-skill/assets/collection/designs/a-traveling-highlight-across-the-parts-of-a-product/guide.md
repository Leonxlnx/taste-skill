---
name: a-traveling-highlight-across-the-parts-of-a-product
description: "Build an independent effect using a traveling highlight across the parts of a product. Register one base image and a matched set of light passes or masks to the same pixel coordinates."
---

# A traveling highlight across the parts of a product

## Use the working template

Four matched exposures direct the eye to a mechanical control or lens, with a linear-light mix between them. The label moves to the nearest free margin.

Select a labeled part or move across the product. Give each detail a registered light pass, position and short caption. The export includes a script to rerender the passes.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the same framing and exposure for all views. Supply coordinates in the subject plate, excluding the label gutter. The four captions are a separate keyboard-accessible control group.

## What to preserve

The camera stays centered against a dark background. Three views show localized light around the top, lower-left and lower-right lens. The related caption alternates sides to remain clear of the highlighted lens.

## Implementation

Register one base image and a matched set of light passes or masks to the same pixel coordinates. Assign each feature a selection key, a contour and a safe area for its annotation. Keep a little ambient detail in the unselected product. Interpolate the lighting contributions of the outgoing and incoming features in linear light. Choose the caption side from the free space around the active contour, then adjust the label baseline so it stays close to the feature. Provide a direct, focusable list alongside any scroll linkage.

## Brand and content controls

Expose the image, per-feature masks or illuminated photographs, strengths, feature order, active key, label content and side, text style and easing.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Identify the pickups and bridge of an electric instrument using individually photographed pools of light and swappable annotations.

## Acceptance check

Register every lit pass against the base after a resize. Test selecting nonadjacent features, keyboard navigation, reduced motion and a mobile layout with the annotation underneath.

## Reference

[DJI Mavic 4 Pro](https://www.dji.com/de/mavic-4-pro)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
