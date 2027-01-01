---
name: poster-archive
description: "Build a poster archive with two receding planes, an enlarged selection, zoom and a keyboard-accessible index."
---

# Poster archive

## Use the working template

Two receding planes hold the archive around a front-facing print. Selecting a poster lifts it out of its row into a full view with its title and credit.

Select a print or swipe to move through the collection. Open the index for a list in source order. Choose the center print to zoom, then drag or use Shift and the arrow keys to pan.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use short names for the smaller posters and full titles for the selected print. The index keeps the complete title and credit.
- Rows and Columns set the maximum number of prints on each side. The archive reduces both as the available space narrows.

## What to preserve

The observed archive projects rows of labels at different depths. The rows recede toward a shared center as the planes turn. Preserve the depth cues while keeping text upright. Give the selected work a front-facing plane where its title and credit can be read.

## Implementation

- Mount the archive in a bounded parent. Start with a landscape frame near 3:2 or a near-square frame on phones.
- Keep a single ordered collection. Show one instance of each work in the visible arrangement. Reserve the central area first, then fit as many rows and columns as the sides can hold.
- Project the side columns using their depth and camera angle. Apply the local slope of each plane to its image. Keep the label horizontal in a separate space beneath it. Measure the rendered name and omit the small serial when space is tight.
- On selection, interpolate the chosen image from its projected position to the front. Return the previous print to a side wall. Keep one name per position as the remaining works change. A reduced-motion preference should select the new layout immediately.
- Provide a scrollable index in source order. Move keyboard focus to the selected record on opening and back to the central print on closing. Keep the complete title and credit accessible even if they are shortened on the side planes.

## Brand and content controls

Supply 1 to 80 `items`. Each work has a short `name`, a complete `title`, a `credit`, an image `src` and an `alt` description. Set `focusX` and `focusY` from zero to one for its preferred crop. Adjust `first` to the desired one-based position and `wrap` to control movement at the ends.

Set `fit` to `original` for artwork that must remain intact. Use `cover` for edge-to-edge cropping. Adjust `columns`, `rows`, `angle`, `pitch` and `depth` for the projected planes. Set `scale` for thumbnail size and `fade` for distance. Keep short names readable against `paper`. The titles use `font` and `weight`. The numbers use `captionFont`. Set the navigation labels in the language of the collection.

Select the central print for a closer look. Set `zoom` to the desired magnification. Drag in the detail view or use Shift with the arrow keys to pan. Escape restores the gallery. The `archivechange` event bubbles through the parent on a selection change. Its detail contains the zero-based `index` and an `item` copy. Use that record to update linked material elsewhere. Call the returned cleanup function before remounting.

## Example adaptation

Display a set of public-domain posters. Short subject names identify the side prints. The chosen work comes forward with its original title and artist or project credit. The index puts the complete collection in reading order.

## Acceptance check

Test one work, an incomplete row and a large collection. Try longer titles and a wide landscape photograph. Check that the selected work survives resizing. Verify Tab order, arrow keys, Home, End, page keys, Enter, Escape, swipe cancellation and zoom panning. Inspect a frame halfway through a transition and verify that small names remain separate.

## Reference

[Malvah.Studio](https://www.malvah.co/) · [Awwwards](https://www.awwwards.com/sites/malvah-studio) · Site of the Day · Mar 22, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Anschlag · Ausstellung

Thirteen posters occupy a gallery with a central full-size print. Selecting one changes the work record, comparison, letter sample and color study.

Set items to objects with src, name, title, credit, alt, focusX and focusY. Keep fit original. Adjust rows, columns, scale, angle, pitch, depth, swipe and duration. Translate the index, navigation and zoom labels. Route archivechange to the selected record.

Read each original with its credit and select one for closer inspection.
