---
name: print-loupe
description: "Compare a print proof with its original through a movable split lens, or simulate a four-color dot screen on a supplied image."
---

# Print loupe

## Use the working template

Move one lens over the artwork and compare the same detail on both sides of the divider. Use a matching proof image or simulate four-color printing with dots anchored to the source.

Drag the lens to inspect a point. Slide the divider to compare views. Tap inside the lens or press Space to cycle views. Arrow keys move the lens. Shift and an arrow move the divider. Plus and minus change magnification. For a single image, leave proofImage empty and set dots to zero. This removes the proof divider. Tap the lens or press Space to toggle magnification.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start with a high-resolution image and position the lens over a detail with pointerX and pointerY. The origin is the upper left of the source.
- For a real print comparison, set proofImage to a second scan or export with the same crop. Without it, the left side simulates a process screen.
- Set follow to false for a fixed detail. Cover fills the frame and contain keeps the whole artwork visible.
- For photographs without a second proof, set dots to 0 and clear proofImage. The lens then switches between two magnifications and does no halftone sampling.

## What to preserve

In the observed illustration a single enlarged patch exposes symbols within a field of diagonal rows. The direction of each row continues through the patch. Preserve that continuity by reading both sides of the comparison from exactly the same area.

## Prepare the images

1. Set `image` to the largest useful file for the artwork and update `label`. The overview and the right side of the lens draw directly from this file.
2. Use `proofImage` for the left side. Choose another scan or export with the same crop, orientation and aspect ratio. Register different scans before loading them. The files may have different pixel dimensions. Supply local files or enable cross-origin canvas access.
3. Leave `proofImage` empty to simulate halftone dots. The example applies this treatment to a reproduction of a woodblock print. It illustrates how a modern screen might render the image. Inspect an actual press proof for production color.
4. Choose `contain` to keep the entire work visible or `cover` to fill the frame. Use `focusX` and `focusY` for framing. Set `pointerX` and `pointerY` from zero to one across the original image, starting at its upper left. Choose a location with a recognizable edge or a fine line.

## Draw the comparison

Keep the source position independent of the displayed rectangle. Project it through the fitted image and draw both files through the same circular crop at `magnification`. The rim stays within the host. Near the outer edge, slide the crop just enough to include the image boundary inside the lens. Recompute the crop after a resize.

For simulated dots, sample the source once and derive cyan, magenta, yellow and black coverage. Keep the four screen angles and all dot centers anchored to the source as the lens moves. Set `frequency` for the approximate cells across the shorter side. Adjust `angle`, `black` and `gain` for orientation and coverage. Use `dots` to blend the simulation into the original. The four `colors` control the inks in that order. Match `stock` to the printing material and `paper` to the surround.

## Interaction

Drag inside the rim to move the lens. Tap outside to jump to a detail. Drag the divider or its handle to set `split`. Zero shows the source and one shows the proof. Tap inside the lens or press Space to cycle between the whole proof, whole source and split views.

Arrow keys move the inspected point. Hold Shift with an arrow to adjust the divider. Use plus and minus to zoom. Home and End show the two extremes and Escape restores the configured view. Set `follow` to false for a fixed illustration. Tune `lag` for eased jumps, or set it to zero. Reduced motion applies each change immediately.

Send `loupeset` to the mount to inspect a point from an external action. A bubbling `loupechange` reports the normalized coordinates, source pixel indices, split, magnification and whether the dots are simulated.

~~~js
root.dispatchEvent(new CustomEvent('loupeset', {
  detail: { x: 0.42, y: 0.62, magnification: 3, split: 0.5 }
}))
~~~

## Acceptance check

Put the same image on both sides. Inspect a diagonal edge at phone width, slide the divider over it and verify that the edge never jumps. Try separate files and the simulated screen. Test the corners, touch, keyboard and reduced motion. Check the zoom badge and the grip at the smallest size.

## Reference

[Figma](https://www.figma.com/blog/) · [Mobbin](https://mobbin.com/sites/sections/d89d3841-aea4-4bc6-a310-075eb53e19db)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Bogenpost · Lupe

The transition ends on a movable optical lens. Its last position is the center of the next A6 crop.

Set image, focusX, focusY, pointerX and pointerY from one work. Match the final R170 crop with cover. Use size, magnification, outline, frame and lag to fit the lens. With dots at zero a second click changes magnification. Listen for loupechange to carry x and y to the print renderer.

Locate the tiny bird or flower that should appear on the card.

### sprung · Drucklupe

The lens follows the edge of the current printed symbol. Its readout gives the white margin in millimetres for the chosen width and encoded address.

Crop the upper left corner of the current artwork using print geometry. Register the crop at both magnifications so its four white modules stay visible.

Send loupeset a position and magnification from scroll progress. End at the first square finder. Use the actual pixels and disable the badge, drag handle and simulated print dots.

### Webb-Atlas · Pferdekopfnebel

Die Lupe am Pferdekopfnebel nutzt ein zweites echtes Foto für die gegenüberliegende Hälfte. Die Kamera im Bildbogen bestimmt die Grundaufnahme.

Give image and proofImage the same crop. Place pointerX and pointerY on the dust front. Balance split, size, magnification and outline for the two halves. Start with badge off in an editorial view.

The middle of the lens should cross the feature that changes. Place its two source names in reading order.

### Pavé · Siegerstein

A magnified view comes to rest on the name and two dates in the cobbles of the last sector.

Set image and frame its inscription with focusX, focusY, pointerX and pointerY. Use split 0, dots 0.08, badge false and follow false. Fit size and outline to the plate. Send loupeset with x, y and magnification to approach the engraving.

Read the actual inscription while keeping the neighbouring cobbles in scale.

### Dorothea Lange · Der Aufruf

The lens moves from AIR to the handwritten message on the door of a gas station air pump during the cotton strike.

Use a high resolution image and fit contain. Put pointerX and pointerY over the centre of the text. Keep split and dots at zero, badge and follow off. Choose size, outline, frame and accent for a thin readable rim. Send loupeset with x, y and magnification. Match the separate close-up to the same point in views.

Make the notice legible in the context of the station. Keep the complete scan accessible from the same place.

### Nazaré · Zwei Tage aus dem All

Linked magnifiers revisit the same shoreline on two Landsat dates. Opening either photograph gives the full image and selects its period below.

Give each instance its own image. Set split to zero and badge to false. Register pointerX, pointerY, size, outline, frame, accent and magnification on the pair. Send matching loupeset events with x, y, magnification and animate on entry, pointer movement and arrow keys.

Show the changing width of the breaking surf in two equally sized views. Keep both dates and offshore readings visible.

### Stackprint · Posterlupe

A lens travels from the actual line drawing to the first package. Drag it or use the arrow keys to inspect the prepared image.

Set image to the selected PNG, proofImage to an empty string, dots to zero and fit to contain. Set pointerX, pointerY, magnification, size, outline, frame and lag. Keep follow on. Send loupeset while entering, relinquish movement on direct input and use loupechange to describe the position.

Read the smaller print on a phone without changing the saved image.

### Bündel · Lupe auf dem Kontaktblatt

A movable loupe magnifies the live contact sheet without affecting the PNG. The sampled page follows every folder, file or image-fit change.

Use the current page canvas as the source for image with fit set to contain. Set size, frame, accent, outline, magnification and lag for the viewport. Start at pointerX and pointerY over a filled tile. Pass view changes through loupeset. Rebuild the preview on page, folder or image-fit changes and release the previous URL.

Check fine details and captions in the final sheet while preserving the original export pixels.

### Anschlag · Schriftlupe

A lens lands on the actual title of the chosen print. It moves to a new detail by touch, pointer or keys.

Set image, fit cover, focusY, pointerX and pointerY from the letter coordinates of each print. Set proofImage empty and dots zero. Adjust magnification, size, outline, frame and lag. Drive the entrance with loupeset. Read loupechange to update the zoom action.

Inspect the letter shapes on the original reproduction and return to the title in one action.

### Stride · Drucklupe

A movable lens compares the actual two-ink dots and the color picture at the same source position.

Give image and proofImage the same crop from comparePrint. Keep dots at zero for the supplied proof. Set pointerX, pointerY, split, size, magnification, outline, frame and lag. Use loupeset during arrival and retain loupechange state when grain or ink changes.

Check fine, medium and coarse screens before choosing the background for a wallpaper.

### Foldback · Bildnachweis

Move a loupe over the generated JPEG and its printed credit while the actual EXIF fields remain in view.

Set image to the credited JPEG blob URL, fit contain, proofImage empty, dots 0 and follow true. Aim pointerX and pointerY at the printed byline. Adjust magnification, size, outline, frame, accent and lag. Match loupeset to the chosen print and let the visitor move the lens.

Read the printed photographer and check the matching embedded source and license.

### Doubletake · Aufkleberlupe

Place an optical loupe on the scuffed crescent or the guitarist’s glasses. The two high-resolution cabinet photographs determine the actual position and detail.

Set image to the selected full-size decal, proofImage to an empty string, dots to zero and fit to cover. Use size 0.448, magnification 1.84 and follow with lag 0.077. Register pointerX and pointerY for each object. Send loupeset during entry and hand control to the pointer or arrow keys on first use.

Read the surviving print in either worn sticker without enlarging the page.

### Shoal · Ohrenqualle

A lens moves from a side view to the pale clover of a moon jelly. Either shortcut returns to the corresponding animal. A drag moves the lens freely.

Keep image on the uncropped aquarium photograph with proofImage empty, dots zero, follow on and badge off. Set x, y and magnification in targets. Send loupeset while entering and release on a key, drag or named target. Match frame, accent and outline to the visible rim.

Find the four loops among overlapping bells and compare their appearance from the side.
