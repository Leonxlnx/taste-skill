---
name: photo-palette-picker
description: "Build a photo palette picker with real pixel samples, estimated color coverage and a temporary reduced-color preview."
---

# Photo palette picker

## Use the working template

Choose a color from a photo and see its position, hex value and estimated coverage. The starting palette uses real pixels near perceptual color centers in the visible frame.

Choose a swatch to locate its sample. Hold it to preview the photo in just those colors. Drag the ring or tap the photo to replace a sample. Copy one hex value from the photo or the whole palette below.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use arrow keys in the palette to select a color. Hold Space to preview the reduced palette. Shift and an arrow move the sample. Escape restores the extracted colors. Page Up and Page Down switch photos.
- Coverage estimates the share of the visible photo nearest to each swatch. A new crop starts a new reading. Use contain to include the full frame.
- Listen on the container for palettechange to use the current color or the full palette in another part of the page.
- Set fontWeight to the same value as your captions and buttons, or use zero for the original drawing. Send palette:seek with detail.index to choose another picture and palette:select with detail.swatch to select a color. Both start at zero.
- The palettechange event now includes shares and coordinates in addition to colors. Shares are measured from visible samples, not the entire source. Coordinates range from 0 to 1 within the displayed area. Recompute linked export metadata after a crop or window resize.

## What to preserve

Sony pairs each photograph with a palette and a second print reduced to the colors in that palette. Keep the link between the image, its individual samples and the reduced print. Show the print on demand so the photograph has the whole frame.

## Implementation

Fit the chosen photo before sampling. Use the same sRGB pixel buffer for display, color extraction and pointer reads. Skip pixels with less than half opacity. Sample an even grid, seed the groups with distant colors and refine them in OKLab. For each group, choose an actual image pixel close to the group center. A flat photo can yield fewer swatches than requested.

Anchor the ring at the selected pixel and place its readout over a nearby area with little visual detail. Reassign sample points to their nearest swatch after each edit. The percentages estimate the shares of those groups. For the temporary proof, remap visible pixels to the palette and return to the original photograph on release or cancellation.

## Brand and content controls

Supply one to 36 entries in `items`, each with a short `name` and an image `src`. Use a local file or a source that permits canvas reads. Set `first` to the opening photo number, starting at one. Use `photoFit`, `cropX` and `cropY` to control the visible frame. Set `swatches` from two to eight and choose `order` for the starting palette. Moving a sample keeps its place in the row.

Choose `paper` and `ink` together for legibility. Set `font`, `captionFont` and `copyLabel` to match the host. A compact layout retains the swatches and actions. Manual edits last while mounted at the same crop. Copy the palette to keep a selection before changing the frame.

## Example adaptation

For a textile archive, load a close view of each weave. Start with five colors ordered by coverage. Move a ring onto a contrasting thread that the automatic grouping missed and hold the swatch to check the revised print.

## Acceptance check

Compare each hex value with the displayed pixel at its ring. Try a flat image and a photo with a small bright accent. Check that the proof uses only palette colors and disappears when focus leaves. Test arrow keys, touch, reset, copying with clipboard permission denied and a narrow parent. Call the returned cleanup function when removing the picker.

## Reference

[Sony](https://www.sony.com/en/SonyInfo/design/stories/motionlogo/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

### Use a sample in your own composition

Listen for `palettechange` on the mounting element before you mount the picker. `event.detail.hex` is the current CSS color, `colors` is a fresh array of all hex values, and `selected` and `image` are zero-based. The values `x` and `y` describe the center of the sample in the visible photograph from 0 to 1. The event fires for the first successful sample and after a change. Leave source colors intact for swatches and artwork. Check text contrast separately for every live choice. If a color is too pale, use it for the background or an imprint and keep a darker reading ink.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Bogenpost · Farbprobe

A sample from the selected print sets both the publisher’s imprint and the frame of the optional decorative stamp.

Use one item with src and name. Set swatches, cropX, cropY, photoFit, fontWeight, paper and ink. Listen for palettechange and use detail.hex in imprint, proofs and drawBack. Check the wordmark contrast each time a pixel is picked.

Let even a pale tone influence the printed result while the note stays readable.

### Monet · The colour of snow

Six sampled tones and their relative areas travel from the chosen digital reproduction to a printable chart.

Pass the full images in album order with photoFit set to contain. Use six probes and a neutral surround. Display shares as adjacent widths. A percentage describes the rendered digital view. It is not a measurement of paint or pigment.

Send the selected painting with palette:seek. Use the colours, shares and normalized coordinates from palettechange together. Draw the numbered positions on the source reproduction for export. Include the title and accession so that the chart can be traced back to the work.

### Anschlag · Farbprobe

Five samples come from the selected scan. Choose a color, inspect its approximate share, replace it from the image or copy the palette. The same image area is available as a grayscale proof.

Set one items entry from the current record, swatches five, order Light, edge zero and photoFit contain. Set font, captionFont, fontWeight, paper, ink and copyLabel. On palettechange position the proof over the measured sample rectangle and update the accessible color value.

Distinguish colors in a scan from the inks that may once have been used and see whether the letters still stand out in gray.
