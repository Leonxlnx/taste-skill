---
name: frosted-art-gallery
description: "Build an accessible gallery of image details, notes and uncropped works. Gather translucent panels into a stack before lifting away the front sheet."
---

# Frosted art gallery

## Use the working template

A hand of frosted panels introduces each work through a detail and a short note. Bring a neighbor forward or open the uncropped image. A single readable panel leads at phone widths.

Select an adjacent panel, swipe, or use the arrow keys to browse. Open the image to see the whole work. The arrows still work in this view. Escape returns to the notes.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Add two to twelve works. Give each a title, credit, note, image and alt text. Use Focus X and Focus Y to choose the detail crop from zero to one.
- Choose Cover for a detail crop or Contain to show each complete image. Change the optional backdrop word, pigment, glass tint and type to fit your own collection.
- Long notes scroll inside the active panel. An opaque glass tint takes over when backdrop blur is unavailable. Reduced motion switches views directly.

## What to preserve

In the observed sequence, glass panels blur the backdrop while the foreground copy stays sharp. They draw together, retain a small rotational offset, then lift away to reveal the next entry. Keep this order and let the next detail become visible before its neighbors reopen.

## Implementation

Mount the gallery in a sized parent and load its stylesheet. The canvas supplies the selected image behind the panels. The panels, scrollable notes, contained full image and controls are DOM elements. Use a rendered page screenshot when capturing this component.

Use two to twelve entries in `items`. Duplicate a complete row for each new work. The one-based `first` setting determines the opening work. A bubbling `workchange` event carries the zero-based `index` and `name` for a related caption or host gallery. Read the original item from your own array at that index. Retain the mounted instance when resizing.

Keep horizontal swipes available and leave vertical movement to page or note scrolling. Prev, view and next are native buttons. The left and right arrow keys step through the collection. Home and End reach its limits. Set `wrap` to false for an ordered sequence with a defined beginning and end. The same arrows and swipe gesture work while inspecting the full image.

## Brand and content controls

- Use `name` for a short visible title, `sub` for an artist or project credit, `text` for the note and `alt` for the work’s accessible description. The demo uses short display titles and full painting titles with dates in the image descriptions.
- Replace `src` with licensed artwork. Set `focusX` and `focusY` between zero and one to move the crop toward a subject. Use `magnification` to trim scan margins in Cover mode. Contain mode and the full viewer preserve the full image. If an image is unavailable, the notes and navigation remain usable.
- Localize `label`, `openLabel`, `backLabel`, `previousLabel` and `nextLabel`. Set `font`, `captionFont` and `weight`. The optional `word` sits behind the panels. Keep it empty on busy photographs.
- Coordinate `ink`, `tint`, `paper`, `wash`, `opacity` and `blur` against your lightest and darkest images. Aim for a readable solid tint even without backdrop filtering. Set `turn`, `spread` and `corner` after previewing the longest title.
- Adjust `swipe` as a fraction of panel width. `duration` controls the gather, lift and reopening sequence in seconds. Zero gives direct changes. Reduced motion also skips the transitions.

## Example adaptation

Turn a collection of five paintings into a portfolio of botanical photographs. Replace each image and caption, set the opening crop on the flower, and change the viewer label to “View photo”. The visitor can compare detail crops before stepping through the uncropped photographs.

## Acceptance check

Test at a wide size near 1130 by 658 and a compact size near 320 by 280. One panel should lead on narrow screens with only the edges of its neighbors visible. Ensure that the longest note scrolls vertically without changing the work and that keyboard users can reach the same text. Open a portrait image, change works, resize the host, then return to the same entry. Check both endpoints with wrapping disabled. Give the gallery extra height for longer translations.

## Reference

[terradactyl](https://terradactyl.xyz/) · [Awwwards](https://www.awwwards.com/sites/terradactyl) · [Recording](https://www.awwwards.com/inspiration/glass-service-cards-terradactyl) · Site of the Day · Sep 25, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
