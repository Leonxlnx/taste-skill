---
name: halftone-portraits-dissolving-into-square-cells
description: "Build an independent artwork using halftone portraits dissolving into square cells. Remove the backgrounds from supplied portraits or accept transparency."
---

# Halftone portraits dissolving into square cells

## Use the working template

The three portraits share a black photographic ink and an orange-red screen. The lower edges disperse into dots, while square impressions follow the nearest silhouette and occasionally cross the shoulders.

Move a pointer or the arrow keys to fill the nearby screened squares. Change the portrait order, grid, dot pitch, ink, density and the amount of shoulder breakup.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply one to five transparent busts. Clear Profile when replacing a supplied photograph. Eye X and Eye Y refer to the unscaled cutout, measured from its upper left corner. Place the uppermost sitter first.
- Size affects the distance between the crown and eyes. Make each person recognizable at thumbnail scale before increasing Density. Offset X and Y are measured in grid cells.
- Use a saturated second ink with enough contrast on paper. Keep at least six dot intervals inside a screened square and test the result at actual phone size.

## What to preserve

Three isolated heads in grayscale share a field of solid and halftone blue squares. The shoulders break into tiny black dots. Some squares sit in front of the shoulders and others disappear behind the heads.

## Implementation

Remove the backgrounds from supplied portraits or accept transparency. Align crops by eye line and head size, then place the portraits on staggered rows. Fade each lower edge with a thresholded dot screen at a fixed pixel pitch. Populate neighboring cells from the silhouettes, marking occupied eye and mouth regions as protected. Use one bright ink for both solid cells and the larger screened areas.

## Brand and content controls

Support from one to five portraits, eye anchors, grid pitch, fill density, dot frequency, ink, background, portrait order and edge softness.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Group guest choreographers on an ochre checker field, reserving room around each head for hair and headwear.

## Acceptance check

Try wide differences in source crops and skin tones. Ensure the texture retains facial detail and the cell mask never crosses a pair of eyes.

## Reference

[Next.js Conf](https://nextjs.org/conf)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
