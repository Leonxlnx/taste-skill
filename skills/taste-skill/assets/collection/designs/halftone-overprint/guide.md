---
name: halftone-overprint
description: "Screen a supplied photo or transparent mark into halftone dots. Register a second grainy impression from lettering, a logo or the same image."
---

# Halftone overprint

## Use the working template

An angled dot screen prints the supplied photograph. A second, finer ink layer accepts live lettering, an uploaded mark or another impression of the photo. The two inks mix wherever they overlap.

Drag the second ink layer across the print or tap to place it. Nudge it with the arrow keys, hold Shift for larger steps and use Escape to restore the initial position.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose Photo for the second layer and set scale to 1, rotation to 0 and both coordinates to 0.5 for matching impressions. Nudge one plate to expose the registration.
- Use Mark for an uploaded silhouette. Auto reads transparent edges or a plain light or dark background. Use Text for a short phrase in the chosen font.
- A larger pitch makes the printed dots more visible. Reduce overprint to keep a mark visible in deep shadows, or choose Off to print just the first ink.

## What to preserve

In the Figma Draw reference, one angled dot grid continues across color boundaries. A much finer grain picks out the second shape. Keep those two scales distinct. Where inks cross, the screen should still be legible through the second impression.

## Implementation

Give the surface a definite width and height. Start with a local or same-origin image. If the image comes from a different origin, its server must permit canvas sampling. Fit the image once, then map its brightness and transparency to ink coverage. Use one rotated grid across the whole sheet. As a tone darkens, dots should join and leave small holes in the shadows.

Cache the screened image and the grainy second plate independently. Move only that plate during a drag. Multiply ink colors in the overlap, restoring a fraction of the paper beneath the second plate for lower overprint settings. Keep the seed steady through gestures. Rebuild when the source, font or display size changes. Release the images and backing canvases on unmount.

## Brand and content controls

1. Replace `image`. Start with `Luminance` for a photo. Try `Negative` for a dark field or `Alpha` and `contain` for a transparent mark. Set `focusX` and `focusY` after choosing the fit.
2. Choose `paper` and `ink`. Tune `contrast`, `exposure` and `pressure` until the subject reads. Check `pitch` and `angle` at the intended size before adding grain.
3. Set `layer` to `Text` for a short phrase, `Mark` for a separate silhouette, `Photo` to reuse the image coverage, or `Off` for a single ink. For text, supply a loaded font and choose the weight, italic setting and tracking. For a mark, replace `markImage`. If Auto selects the background, choose Alpha for transparency, Dark for dark artwork or Light for reversed artwork.
4. Choose `accent` for the second ink. Place the impression with `scale`, `rotation`, `pointerX` and `pointerY`. The two coordinates run from 0 to 1 across and down the sheet. Use `label` to describe the actual subject. Set `interactive` to false for a static print.

## Example adaptation

For a record sleeve, load a cutout photograph of a portable radio. Use deep blue ink and a vermilion accent on pale stock. Choose Photo, set scale to 1 and rotation to 0, and center both coordinates at 0.5. Move the red impression just to the right of the blue. A narrow color fringe should now trace the antenna and the handle.

## Acceptance check

Check the result at phone width and at double pixel density. Inspect both the dark and light ends of the photograph. Confirm that holes in a replacement mark stay open. Drag the second impression, nudge it with the keyboard and press Escape. The dots underneath should stay fixed. A single-ink or static print should have a descriptive image label and no extra tab stop.

## Reference

[Figma](https://www.figma.com/de-de/draw/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Last light

A second ink passes over the rider at sunset.

Set the halftone pitch at the size the image will actually appear. Inspect the wheel and board edges before increasing contrast.

Move the second ink by dragging the word. Keep the rider visible through the counters.
