---
name: a-landscape-pulling-back-into-a-moving-contact-sheet
description: "Build an independent gallery using a landscape pulling back into a moving contact sheet. Build the final contact sheet first, allowing neighboring images to have different spans."
---

# A landscape pulling back into a moving contact sheet

## Use the working template

A wide mountain view shares the same camera as the contact sheet around it. The outer strips drift at different speeds and the central path holds its focal point while the border opens.

Set the main rectangle, direction and amplitude of the outer sheets, seam color, falloff, zoom time and image order.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose any print to zoom into it. Press Escape or tap again to pull back into the contact sheet. Use an arrow key to change the center image.
- The center frame defines the camera's zoom ratio. The surrounding strips move in opposite directions and share a fixed gutter during the pullback.
- Enable filmstrip to keep the photographs on one track. Set mainWidth to the visible share of the middle photo. With wholeFrame enabled, even a vertical frame stays intact until zoomed. Adjust detail for the magnification, gutter for spacing, shadow for the darkening at each side. Tapping the center reveals a close crop. Tap a neighbour to align it first.
- On a short roll set wrap to false to leave space beyond the ends. When a single-row strip is used, mainHeight, parallax and speed only apply again when switching back to the full contact sheet.
- Dispatch sheet:seek with detail.lift from 0 (contact sheet) to 1 (single frame). A zero-based index changes the subject. Pass lift: null to release the external camera.

## What to preserve

A mountain road initially fills the view. A black frame becomes visible around it as additional aerial images appear on every side. The original road photograph remains centered and identifiable in the smaller panel.

## Implementation

Build the final contact sheet first, allowing neighboring images to have different spans. Choose one central frame as the entry point. Invert its final rectangle into a uniform camera scale and translation so it fills the host. Interpolate the camera toward the identity transform while preserving the original photo’s focal point. Correct the gutters for camera scale to retain a consistent perceived line. Decode the surrounding images before their edges become visible.

## Brand and content controls

Supply images, stills or silent clips, aspect ratios, focal points, grid coordinates, entry frame, gutter thickness, framing color, progress and optional final selection.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Move from a close aerial view of one salt bed to a wider archive of mineral patterns organized by region.

## Acceptance check

Test inverse travel, ultrawide crops, failed thumbnails and a different entry frame. Keep the full set accessible directly, including with reduced motion.

## Reference

[RELATS](https://toptier.relats.com/) · [Awwwards](https://www.awwwards.com/sites/relats) · Site of the Day · Oct 21, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### nachbild · Filmstreifen

Contact proofs run across a continuous single row. Adjacent frames are cropped, while the middle print stays intact in the overview.

Replace the six pictures with a coherent roll. Filmstrip mode stays on one track. Set mainWidth to the middle frame’s share and wholeFrame to preserve mixed native formats before zooming.

Read the current slider number and map it to the photo on the rest of the table. Use detail to control magnification and choose the seam size against the print’s darkest tone.

### Falcon 9 · Kontaktbogen

A single landing photo becomes the centre of a moving index of both launches.

Use a full-sized anchor and smaller items on the outside. Send sheet:seek with a continuous lift from 1 to 0. Leave navigation to the photograph grid below.

The full-frame photograph survives the change from the second mission to the complete archive.

### Sucher · Tokio bei Nacht

A single street photo pulls back to reveal the rest of the night on the same negative strip.

Set opened and address sheet:seek with the lift of the central exposure. Set the two gutters consistently. The sheet and type travel at different rates while the navigation stays fixed.

A mounted photo explains where the class takes place before the visitor opens the first lesson.

### Webb-Atlas · Panorama

Vom Kern von M51 öffnet sich ein zusammenhängender Bildstreifen mit den ausgewählten Aufnahmen.

Order six items to match the final print. Open on the last one using first. Set filmstrip, mainWidth, mainHeight, detail and gutter, then drive the opening from the scroll position or use opened for the initial frame.

Let the last large image contract into the same group that appears on the personal sheet. Credit each of the six images in that export.

### Pavé · Am Straßenrand

A close frame opens into a roll of eight riders at the same roadside. Each active name and full-view action follows the selected exposure.

Set filmstrip, items with src and name, first, mainWidth, wholeFrame, gutter, shadow and detail. Set wrap to false to retain both ends. Drive lift on sheet:seek during entry. Send lift: null on the first direct gesture and index for the previous or next photograph.

Show the same viewpoint as the peloton passes. Keep arrow keys, swiping, zoom and the original photographs available.

### Dorothea Lange · Vor dem Zelt

A close view of the girl by her tent withdraws to place two other camp photographs beside her.

Supply items with a name and src in the same order as the captions. Enable filmstrip and wholeFrame, choose the central print with first and disable wrap, parallax, speed and shadow. Match mainWidth, detail and gutter to the visible action areas. Send sheet:seek with lift from one to zero to reveal the adjacent exposures.

Connect the tent wall to two other views of work at the camps. Keep the locations, dates and complete prints distinct.

### Bündel · Fotostreifen

A single sample exposure pulls back to reveal the other files. Selecting its filename, touching the image or using arrow keys changes the same credited photograph.

Pass the same ordered names and sources as items. Adjust first, mainWidth, gutter, detail and shadow for the open strip. Enable filmstrip and choose wholeFrame for fitted images. Set duration and wrap for navigation. Send sheet:seek with lift or index, and keep the current selection on a width change.

Let visitors inspect the example before replacing it with their own files.
