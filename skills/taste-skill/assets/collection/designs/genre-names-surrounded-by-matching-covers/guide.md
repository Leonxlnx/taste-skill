---
name: genre-names-surrounded-by-matching-covers
description: "Build an independent gallery using genre names surrounded by matching covers. Make each entry own an ordered set of cover images and a display face."
---

# Genre names surrounded by matching covers

## Use the working template

Four photographic subjects flank a tight publication index. Each topic has an independent active display face and a pair of responses on opposite corners.

Pair categories with art and fonts. Adjust the placement of the books and the shift between the resting and selected lettering.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each topic has a word, an active typeface and a group of four covers. Hover, tap or use the arrow keys to advance.
- On small screens the four covers gather under the list. Keep the names short and use portrait artwork.

## What to preserve

A stack of genre names sits between four tilted books. As the emphasized genre changes, the illustrations on the corners change with it. The selected line switches typeface without taking a larger row.

## Implementation

Make each entry own an ordered set of cover images and a display face. Reserve width for the widest label in either font and use four absolute image slots outside that strip. Predecode both neighbors on activation. Swap the foreground pair first and let the other two catch up. Keep the last complete set visible while fetching. On narrow screens retain a single row of thumbnails below the active word.

## Brand and content controls

Offer items, cover crop points, active and idle type, corner insets, angles, backdrop and scroll or focus selection.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Surround a list of festival stages with artist portraits from the current lineup, moving the stage color onto the highlighted word.

## Acceptance check

Move quickly from first to last using arrow keys and check image associations after slow requests finish. Prevent oscillation from changes in glyph width.

## Reference

[Aardvark Book Club](https://aardvarkbookclub.com/) · [Awwwards](https://www.awwwards.com/sites/aardvark-book-club) · [Recording](https://www.awwwards.com/inspiration/genre-discovery-through-hover-aardvark-book-club) · Site of the Day · Aug 30, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
