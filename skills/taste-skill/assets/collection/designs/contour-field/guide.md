---
name: contour-field
description: "Generate a tinted contour field with smoothly related strokes and a protected foreground region."
---

# Contour field

Choose a surface hue derived from the product and one nearby line tint. Decide which part of the output must remain quiet. Pick how the main curvature should lead toward or away from the product.

## Construction

Compute a common smooth displacement field for a family of curves. Evaluate that field at a regular set of offsets so neighboring lines share a slope and bend. Use a low-frequency component for the large turn and a smaller secondary component to interrupt repetition. Keep neighboring offsets distinct and sample densely enough at sharp bends. Extend each path beyond the edges to avoid visible endpoints. Render the family into one offscreen sheet, composite its opacity once and apply any texture at final resolution.

## Adapt to the project

Set seed, lineWidth, spacing, warp, scale, grain, opacity, paper, ink and speed. Reserve high contrast for the text. If foreground copy becomes hard to read, first lower line opacity or move the strongest bend. Keep the physical thickness of lines consistent between similar artboards.

## Example

For a landscape report, derive pale contour ink from a forest-green photograph and shift the main bend below the title. Start with a low-opacity field and a broad negative space. Hold the seed across all chapter openers.

## Check

Inspect close parallel curves for crossing, clipping and moiré. Verify a wide banner and a vertical mobile crop. Static output should show the same contours at the same seed. Disable drift for reduced motion and skip drawing when offscreen.

## Reference

Low-contrast contours meander behind a sheet of content, varying in width along each curve.

[Claude](https://claude.com/) · [Selected source](https://mobbin.com/sites/sections/23be18aa-c7f2-4b79-b1b2-80339c15c960)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Taste · Kontur

Thin contour drawings in one hue as an alternative to photographic imagery.

Set paper and ink as a pair. Increase spacing on small crops and use lineWidth to keep strokes legible. Change warp and seed to shift individual paths away from copy.

Show an airy option with large spaces between the lines.
