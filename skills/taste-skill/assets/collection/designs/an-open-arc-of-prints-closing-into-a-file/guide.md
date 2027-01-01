---
name: an-open-arc-of-prints-closing-into-a-file
description: "Build an independent gallery using an open arc of prints closing into a file. Compute an arc position and a shallow stack position for every image."
---

# An open arc of prints closing into a file

## Use the working template

Thin plates of alpine photographs change from an open arc into a fan of translucent transparencies. Gloss, edge color, and a single opening follow the selected image through both views.

Adjust the fan radius, file compression, selected gap, finish and camera angle. Drag to move the opening.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Press Enter or click a print to switch from a loose arc to a close file. Escape spreads the prints back out.
- The two poses use one image per leaf. Smaller values for spacing reveal less of the image behind each one.
- An aspect of 1.56 accommodates landscape prints. Set wash, shadow and shine to zero when colors and edge quality must be judged without simulated glass. An overview preserves the edge colors of each print. The canvas uses cover cropping.
- A parent can send prints:seek with detail.index (zero-based) or detail.opened (a boolean). Read prints:change with detail.index, detail.name and detail.opened for a separate, accessible reading panel. Avoid fetching a second copy of the large image until a person selects it.

## What to preserve

Small rectangular prints sit side by side along a wide arc. The outside prints leave the frame as the middle ones grow. They reappear deeply overlapped as a stack of upright, oblique plates. Gaps open between the individual plates.

## Implementation

Compute an arc position and a shallow stack position for every image. Preserve the selected picture as the common pivot, interpolate the rest toward their ordered stack slots and tilt them into a shared perspective. Turn the outer pieces before drawing them inward. Once closed, let a focused item open a measured interval around its slot while its neighbors stay overlapped.

## Brand and content controls

Accept covers, crop coordinates, arc radius, angular sweep, file depth, angle, focus gap, corner radius and progress. Keep the current index independent of the transition.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Gather a studio's architectural sketches into a set of glass archive plates, then browse the drawings by date.

## Acceptance check

Check that item order never reverses and that spacing allows selection of narrow slivers. Provide a plain contact sheet for reduced motion.

## Reference

[Inkwell](https://inkwell.tech/) · [Awwwards](https://www.awwwards.com/sites/inkwell) · [Recording](https://www.awwwards.com/inspiration/interactive-scrolling-inkwell) · Site of the Day · May 26, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Monet · Six oils

An arc brings a chosen canvas to the front of the album and into the next part of the visit.

Use the six landscape thumbnails in the same order as the catalogue. Give the prints square corners and no wash or shine. Increase the front width at the narrow breakpoint. Keep the complete titles and dimensions in HTML.

Read prints:change after direct manipulation and send prints:seek from the next and previous buttons. Use the chosen index for the full reproduction, the colour chart and the left side of the print.

### nachbild · Abzüge

An ordered file opens to reveal the selected prints.

Use the same ordered set that feeds the printout, keeping one record per marked image. Rebuild the file after each reorder.

Reduce the gloss and preserve the paper edges for black-and-white work. Connect the active print to its entry in the adjacent filename list.

### Foldback · Fotoarchiv

The selected prints gather from an open arc into the ordered file. The preview uses the same credited copies as the archive.

Use items with the selected JPEG URLs and file labels. Tune size, aspect, arc, spacing, opening, lean, depth, radius, shine and shadow. Use prints:seek with opened when the archive enters. Track prints:change for the filename. Leave the file empty when no copies are selected.

Check the selected files immediately before downloading the ZIP.
