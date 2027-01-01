---
name: film-still-index
description: "Build a responsive film still index. Open a contact sheet into a full-frame viewer with a compact navigator, horizontal titles and photographer credits."
---

# Film still index

## Use the working template

A contact sheet opens from the selected still. The other photographs gather into an index beside it, with horizontal titles and frame numbers. On phones the index moves below the image.

Select a still or swipe through the viewer. Use the arrow keys to browse. Press Escape or select the open picture to return to the contact sheet.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace the images in Items. Update each title, photographer, description and crop focus.
- Set Fit to original to see the full frame. Thumbnails keep their own focal points as the layout changes.

## What to preserve

The observed archive keeps the selected film’s identity visible as the neighboring items make room for a larger still. Retain the connection between the selected thumbnail and the expanded picture. Keep titles horizontal and give the photographs room to be recognized at browsing size.

## Implementation

- Start from one ordered collection. Give the component a fixed or responsive parent height. A host around 2:1 works well for a landscape still and its index. Use a near-square host on phones.
- In the contact sheet, reserve a readable caption under every image. Derive a page size from available space and keep the selected record visible as the host resizes.
- When a user opens a still, animate its own crop toward the viewer. Keep the selected frame separate from the neighboring thumbnails. Move the other items into the compact navigator, then reverse the same path to close.
- In the viewer, anchor each new opening to its thumbnail. Expand a clipping window over the full image and ease the preceding exposure away. Use the image’s intrinsic proportions for the open frame. Keep the index beside a wide viewer and beneath a narrow one.
- Use native buttons with accessible names and a single keyboard stop within the collection. Open or close a still with Enter or Space. Use arrows to browse, Home and End for the outer records, and Page Up or Page Down for a longer collection. Escape returns to the contact sheet with the selection retained.
- Load only visible records as each page appears. Keep the index usable with missing photographs and disable tweening when reduced motion is requested.

## Brand and content controls

Pass 1 to 42 `items`. Each record has a `src`, a short `name`, a `credit`, an `alt` description and thumbnail focal coordinates `focusX` and `focusY` from zero to one. Replace the sample names and credits with the correct information for each new picture. A single record displays as a still with its caption.

Set `first` to a one-based position and `opened` to the desired initial view. Enable `wrap` for continuous browsing. Set `fit` to `original` for the complete still or `cover` for consistent cropping. Keep `showCredit` enabled when a byline belongs with the image.

Choose a readable `font` for the titles and a `captionFont` for the frame numbers. Keep the text and accent easy to see against `paper`. Adjust `margin` and `gutter` in pixels. Narrow containers limit both to keep touch targets available. Set `duration` in seconds and `swipe` as a fraction of the host width.

Listen for the bubbling `stillchange` event on the parent. Its detail contains the zero-based `index`, the `opened` state and an `item` copy. Use that record to update a linked description or cue a separate player. The viewer itself displays still photographs. Call the returned cleanup function before remounting.

## Example adaptation

Use six railway photographs as a shot list. A viewer can compare the wide night express with a vertical station view, then return to the same selection in the contact sheet.

## Acceptance check

Open the first and last items from the sheet. Test both a portrait and a widescreen still, a two-line title, an empty image and a collection spanning multiple pages. Change the viewport with a still open. Check Tab, arrow navigation, Escape, swipe cancellation and cleanup.

## Reference

[Studio Alphonse](https://www.studioalphonse.com/) · [Awwwards](https://www.awwwards.com/sites/studio-alphonse) · [Recording](https://www.awwwards.com/inspiration/gallery-studio-alphonse) · Site of the Day · Jul 19, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Five frames

Five photographs in shooting order with individual credits.

Open in contact sheet mode and use the caption fields for photographer names. Replace both the credit and description for each new exposure.

Keep the original aspect ratio in the viewer so that the edges of the board stay visible.

### Night Walk Lab · Neun Aufnahmen

One frame opens from the index. Its title, credit and observation travel with the choice to the viewer and the sheet.

Build items from all nine originals with name, credit, alt and focus coordinates. Set opened true, first 1, showCredit true, margin 4, gutter 12 and duration 0.55. Bind stillchange to the frame id and opened state. Expose choices through the same viewer and saved edit as the printed sheet.

Keep the photographer’s name beside the selected image while the visitor compares it with its neighbors.
