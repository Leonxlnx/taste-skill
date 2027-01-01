---
name: reading-glass
description: "Move a shaped glass lens across editable type, a photograph or both. Magnify the center and confine the fluted refraction to the rim."
---

# Reading glass

## Use the working template

A movable reading glass magnifies lettering, a photograph or both. Light bends across its clear face and through the shallow flutes in the rim. The image stays sharp outside the glass and its narrow shadow.

Move the lens with a pointer, touch or the arrow keys. Hold Space for an unobstructed view, then release to return the lens. Escape restores its starting point.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose Photo for the ocean or replace it with your own picture. Use Type to inspect lettering on paper and Both to set the lettering over the photo.
- Use a wider lens for a line of type. Start with one or two rim flutes and subtle dispersion. Increase the curvature to bring out small details.
- Set speed to zero to keep the glass at rest between gestures. Disable interaction as well for a fixed composition.

## What to preserve

The Mixpanel reference carries a continuous image of light through shallow optical ridges. The relief is strongest in one region and falls away into a large clear area. Keep that change in intensity. In this treatment the ridges trace a movable rim, so most of the picture stays undisturbed.

## Implementation

Size the surface before mounting it. Compose the photograph and any lettering on one backing canvas at the display resolution. Measure the actual glyph bounds after loading the font. Keep a copy of the unobstructed image for comparison.

Fit the rotated lens to the container. Measure distance from the rounded outline and use it to shape the bevel. Bend sample coordinates through a domed face and a flat underside, with slightly different refractive indices for red, green and blue. Limit the flutes to the bevel. Use the same light direction for the reflected highlight, shadow and bright line on the far edge. Outside that footprint, return the original image.

The template uses WebGL2 and falls back to a cached Canvas 2D sampling map. Rebuild the map when the image or size changes. The lens can move without rebuilding the lettering. Dispose of the mount when the surface leaves the page.

## Brand and content controls

1. Select `Type`, `Photo` or `Both` under `mode`. Replace `text` with a short specimen and set the font, weight, tracking and `typeScale`. A line break in the text value starts a second line. Set `ink` and `paper` for type on a solid field. Use `overlayInk` for type on a photograph.
2. For a photo, supply a local or same-origin image, or one whose server allows canvas sampling. Use `cover` for a full crop or `contain` to keep all edges visible. Adjust `focusX` and `focusY` before positioning the glass.
3. Set the starting center with `pointerX` and `pointerY`, measured from 0 to 1 across and down. Fit the glass with `scale`, `aspect`, `angle` and `roundness`. For one line of type, `lineSpan` limits the width available to the lens before scaling. Lower it if the rim obscures the ends of the word on a narrow screen. Larger `curvature` magnifies more. The `refraction` setting affects the bend and `dispersion` controls color separation. Reduce `fluteDepth` on intricate lettering.
4. Give `label` a description of the subject. Keep essential wording available as page text. For an interactive specimen, expose the keyboard instructions near the surface. For a static background, disable `interactive` and set `speed` to zero.

## Example adaptation

For a coastal photographer’s portfolio, choose Photo and frame a breaking wave. Put the foam across the center of the glass. Start with an aspect of 1.9, a rotation of −19 degrees and one shallow rim flute. Move the lens along the crest and check that the water on either side keeps its detail.

## Acceptance check

Test a short word, a longer line and a photo at the narrowest intended width. Make sure a touch can drag from inside the glass or place it elsewhere with a tap. Verify that holding Space shows the clear picture, releasing it restores the lens and Escape returns to the starting point. With reduced motion enabled, check that the glass follows input directly and stays still at rest. Test the fallback with WebGL2 disabled.

## Reference

[Mixpanel](https://mixpanel.com/home/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Glass study

A movable fluted lens follows the lines of a concrete facade.

Switch the setting to Photo to keep only the architecture. A square, fluted lens makes the change in the window spacing visible.

Drag across the windows on a phone. Keep a stretch of untreated facade visible to give the viewer a reference.

### Traverse Atlas · Feldskizze

A movable lens inspects the actual annotated PNG. The same renderer supplies both the glass and the saved record.

Use Photo mode and contain fitting with the PNG blob URL from printSheet. Adjust aspect, scale, curvature, bevel and the initial pointer coordinates. Disable drift and keep the print canvas behind the glass.

Check point labels, site notes and the scale before saving a record.
