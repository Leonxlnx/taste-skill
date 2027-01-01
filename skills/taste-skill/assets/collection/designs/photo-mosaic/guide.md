---
name: photo-mosaic
description: "Build a responsive title over a photograph. Sample its colors into a soft square mosaic, keep a detail sharp and resolve the tiles into the original crop on activation."
---

# Photo mosaic

## Use the working template

A grid of soft color samples gives way to sharp pieces of one photograph. Activating the mosaic brings the whole picture into focus and closes the seams. The title stays in place.

Tap the image or press Enter or Space to resolve the mosaic into the photograph. Activate again to restore the tiles. Escape returns to the mosaic.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use Focus X and Y to identify the subject in the source. Detail X and Y place the clear tiles. Cover keeps the subject there as far as the crop allows.
- Set the title and font. Auto places the words opposite the clear tiles and moves them above or below the subject on a phone.
- Adjust pitch for the size of the squares and blur for their softer edges. Set reveal to 1 to begin with the complete photograph.

## What to preserve

The iCloud reference has a clear rhythm of soft color patches behind type. Pale seams separate their centers, and the color subsides toward the open edge. Preserve those changes in definition. Let the supplied photograph determine the hues and the sharp detail.

## Implementation

Start with one local photograph or one whose server permits canvas sampling. Give the surface a definite size. Position the subject in a full-resolution crop. Sample that same crop into a smaller raster and average the colors within each square. Keep the pitch equal on both axes as the available width changes. Inset the swatches and soften the plate in two passes. Draw sharp portions of the original crop through the cells near the subject.

Measure each line in the selected font. Check the brightest and darkest color channels in the underlying photo region and the surrounding swatches. Use the smallest safe amount of backing for that line and let it taper toward the picture. The backing follows the open edge and remains in place when the photograph resolves.

Start a wave at the chosen point. Close the gaps and raise the image contribution in each tile. Once the wave finishes, draw the sharp crop directly. Keep the same framing and type metrics in both states. If a viewer reverses the transition, preserve its current progress. Release the mount, decoded image and backing canvases when the surface leaves the page.

## Brand and content controls

1. Replace `image` and give `label` a description of its subject. Choose `cover` for a full crop or `contain` to preserve the entire image. With cover, `focusX` and `focusY` identify a point in the source and `detailX` and `detailY` place it in the frame. All four run from 0 to 1. Increase `zoom` if an edge stops the subject reaching its intended position.
2. Set `title`, font, weight, tracking and `typeScale`. Auto placement chooses the side opposite the detail on a wide frame. On phones it selects the top or bottom. Pick an explicit layout if the image has its own area of negative space. The template supplies one level-two heading. Adjust its level to suit the page.
3. Keep the caption legible over both the soft and sharp states. Choose `ink`, `paper` and a target `contrast` ratio. When the paper cannot provide enough contrast, the backing uses white or black. For an otherwise unattainable target the ink shifts toward the opposite extreme. Check the result using the intended brand colors.
4. Adjust `detailSize` for the sharp region. Set `pitch` for cell size, `gap` for the seams, `radius` for corners and `blur` for the surrounding swatches. The `seed` and `scatter` control which neighboring tiles come into focus. Use `fadeSide` and `fade` to open up an edge.
5. Start with `reveal` at 0 for the mosaic or 1 for the sharp crop. Intermediate values work for stills. Set `duration` in seconds and disable `interactive` for a fixed composition. An empty title leaves the photo free of the backing and heading.

## Example adaptation

For a food photographer’s portfolio, place a sliced grapefruit just right of center. Leave the pulp in focus and let the rind and background dissolve into warm squares. Set Citrus on the left in deep brown. On a narrow screen, move the words above the fruit and keep the slice visible in the clear tiles.

## Acceptance check

Test a portrait and a landscape photo, a longer line and a reversed palette. Confirm the subject stays framed and the cells remain square. Activate by tap, Enter and Space, then reverse during the transition. Verify that Escape restores the mosaic, reduced motion switches immediately, and the title stays readable with no shift in position. Check a static export at its intended dimensions.

## Reference

[Apple iCloud](https://www.apple.com/icloud/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
