---
name: etched-photo
description: "Print an uploaded photo or a mark with two inks, light its measured texture and keep space clear for page copy."
---

# Etched photo

## Use the working template

A photograph becomes a two-ink print. A fine texture follows the photographed edges, and changing the light picks out the folds. One side stays clear for page copy.

Drag across the photograph or use the arrow keys to turn the light. Hold Shift for larger steps. Escape restores the original angle.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose a photo with distinct light and shade. Auto measures the corners to decide which end of the tone scale receives ink. Use Mask to print a silhouette.
- Choose where to leave space for copy. Auto reserves the left in wide frames and the top in narrow ones. Full uses the whole frame.
- Choose a paper and a contrasting ink, then set the middle tint. Use relief to balance the raking light and grain for the etched marks.

## What to preserve

The Outsource Consultants reference compresses a photographic facade into a few tones. A strong silhouette and a progression from broad forms to fine details carry the perspective. Keep the fine texture in the middle tones and protect the reflected highlights.

## Implementation

- Choose an image with recognizable folds, edges or side light. Begin upright. Resize the crop within the space left after reserving the copy area. If the image is a mark, trim transparent gutters before sizing.
- Use the measured range of luminance to separate paper, middle tint and ink. Compare fine and broad local slopes to estimate the surface normal. Let a directional light change the ridges while leaving the flat areas level. This is a relief inferred from brightness. It cannot recover unseen geometry.
- Follow the edges with short grain marks at the final render size. Let the thinner deposits run out first at the copy margin. Keep every pixel of the reserved area at the paper color.
- Keep the heading and actions in the page markup above the image. Turn off interaction for a purely decorative background and clear the label. For a meaningful picture, update the label after replacing it. In interactive use, the photo accepts dragging or keyboard adjustments and settles immediately under reduced motion.

## Brand and content controls

Auto fit fills the image area for opaque photos and contains transparent subjects. Cover crops to the available space. Contain starts with the full image. Set focus X and Y to the point to center, then choose zoom and rotation. An opaque photo with a flat background can use Mask to isolate a sharply contrasting mark. For busy scenes or fine cutouts, supply transparency.

Set Copy Space to the side where the page content goes. Reserve is a fraction of that dimension. Automatic placement uses the left when the width exceeds 1.28 times the height, otherwise the top. Feather controls how the ink fades into that margin. Cutouts retain their own edges.

Choose opposite values for paper and ink. Set the tint between them. Switch between Highlights and Shadows if automatic corner sampling puts the wrong end of the image on paper. Lift exposure for dark photos, reduce contrast for softer details and lower relief when the original has pronounced side light.

## Example adaptation

Place a studio name in the pale margin of a rust print of concrete columns. For a textiles collection, use a dark stock, a copper tint and a cream ink with a photograph of satin. Move the light across the fabric to check which folds pick up highlights.

## Acceptance check

Compare the result with the uploaded photo in grayscale. Check the original outline and the narrowest lines at phone size and double density. Confirm that changing the angle lights opposite folds, leaves the reserved space clear and preserves keyboard access to the page content. Verify a replacement upload, a mark and a full-size PNG.

## Reference

[Outsource Consultants, Inc](https://oci.madebybuzzworthy.com/) · [Awwwards](https://www.awwwards.com/sites/outsource-consultants-inc) · Site of the Day · Mar 10, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Copper ribs

A tilted crop enlarges the radiating gills of a mushroom. Moving across the surface changes the grazing light.

On a dark ground, choose a close-up with fine grooves and deep shade. Give the image enough room to bleed beyond the lower corner.

Tilt the photograph toward the far edge. Leave enough plain paper on the near side for the intended text, including on a phone.

### Columns in clay

A sunny facade shows through terracotta ink on cream paper.

Switch the polarity to Shadows on light paper. Leave the reserve at the edge facing the brightest part of the photograph.

Make changes to grain after you have set the exposure. Judge the final size in the browser so that details survive the export.

### Blue hour

A portrait in profile appears in pale blue and violet. A quiet edge stays clear for copy.

Use a side-lit portrait against a plain dark background. Keep the face in the lit area and check the crop on a phone.

Start with subdued relief and adjust the ink color. Large changes in light direction can turn a cast shadow into a recess.

### Lesbar · Löschspur

Ein zweifarbiger Abdruck der Blüten rahmt den Hinweis zur lokalen Verarbeitung. Beim Leeren der Sitzung verschwindet diese Spur.

Pick a source with lighter details on a dark field. Use tint, ink, paper, polarity, zoom and angle to shape the engraving. Choose Full for a continuous impression. Mask the center on the page if text runs across it.

The illustration is a fixed museum sample. Do not retain, render as decoration or export a visitor’s scan.
