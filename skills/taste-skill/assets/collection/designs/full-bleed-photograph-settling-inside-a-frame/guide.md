---
name: full-bleed-photograph-settling-inside-a-frame
description: "Build an independent effect using full-bleed photograph settling inside a frame. Measure one full-bleed rectangle and a destination aperture in a supplied frame."
---

# Full-bleed photograph settling inside a frame

## Use the working template

A campaign image becomes the screen of an unfolded handset. A single continuous crop aligns the subject at every intermediate size, and the bezel enters from outside the stage.

Drag or use the arrow keys to pull back from the full-size image. Shift the final device, the photographic focal point and the amount of reflected light.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Case files use a transparent opening. For a different frame, enter its width divided by height as aspect and measure x, y, width and height in fractions of the outer image. Radius uses the full height.
- At both endpoints use a focal point inside the passage you want to keep. Set pointer X to 1 and speed to 0 for a static product shot.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.

## What to preserve

The first view fills the window with a photograph. A later view exposes the very same photograph within a much smaller display, complete with the surrounding controls, a dark bezel and the support below it.

## Implementation

Measure one full-bleed rectangle and a destination aperture in a supplied frame. Convert both to the same parent space and compute the image crop that preserves the principal feature in each. Interpolate the aperture center and scale while continuously adjusting crop position. Draw the inner picture only once. Register a front bezel and a rear support to the moving aperture, revealing them as their bounds enter the stage. Keep inset labels on a separate layer so they enter at a readable scale.

## Brand and content controls

Provide a photograph or silent clip, normalized focal point, aperture and frame assets, corner radius, end scale, framing distance, progress, easing and static presentation.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Let a macro detail of an etching retreat into its actual mount in a gallery wall photograph as visitors move to the print details.

## Acceptance check

Compare the first and last crops against their measurements. Scrub quickly in both directions. Check for duplicate imagery, blank seams and aspect changes on mobile.

## Reference

[Apple Studio Display XDR](https://www.apple.com/studio-display-xdr/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Gegenzug · Mein Abend

See the selected productions come together on the programme page that will be saved.

Use the current A4 drawing as a transparent frame. The opening occupies the exact band cut from the printed page.

The same strip settles into the frame via image:seek. Regenerate the page, band and window when the user changes a date.

### Monet · Black chalk

The rough surface at the peak of the stack contracts into a single sheet of paper.

Enter the aspect of the actual scan. For an unframed drawing set frame x and y to zero, width and height to one and radius to zero. Leave the frame image empty. Match all three background colours and turn off reflections.

Set the focus a little to the right of centre, over the large stack. Send image:seek from 0 to 1 as the sheet enters. Use the complete drawing in the resting frame. Keep the dimensions and credit outside the image.

### Lesbar · Bildlegende

Die Blüten ziehen sich in die maßgenaue Öffnung der Museumskarte zurück. Die Legende und die vom Scanner erkannte Bildfläche bleiben am selben Ort.

Use a transparent window in frame.src. Measure frame.x, frame.y, frame.width and frame.height as fractions of the original sheet and keep its aspect. Provide a matched image. Use placeX, placeY, scale and image:seek to bring the two layers together.

Show how a crop belongs on the original sheet and where its caption sits.

### Dorothea Lange · Auf der U.S. 99

A cropped section of the road settles into the upright archive photograph next to the family's destination.

Provide image with focusX and focusY. Derive frame.aspect from the negative width and height, keep frame.src empty, set x and y to zero, width and height to one and radius to zero. Match both colors to paper, remove reflection and shade, and advance image:seek on entry.

Restore the open ground below the walkers. Show the difference between the panoramic title and the proportions of the photograph.
