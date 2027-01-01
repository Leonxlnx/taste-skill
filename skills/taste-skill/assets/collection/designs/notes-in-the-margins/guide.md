---
name: notes-in-the-margins
description: "Build a reader for short quotations and memories with handwritten subjects in the margins. Measure the live text and place the neighboring photographs around it."
---

# Notes in the margins

## Use the working template

A short quotation occupies the center. Photographs and handwritten subjects in the margins lead to other contributors. On narrow screens the notes move above and below the reading area.

Select a subject, swipe or use the arrow keys to read a different note. Home and End go to the ends of the collection.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The samples are original fictional memories. Replace the quotes, names, photographs and credits together.
- Use a short subject for each handwritten label. An uploaded caption image can replace the handwriting.
- Long notes remain selectable and scroll within the reading area.

## What to preserve

The observed handwriting forms two uneven banks. Their slopes and widths vary along the edges of a clear opening around a central message.

## Implementation

Treat the margin notes as links to other voices in the collection. Use real buttons, a selectable block quotation, an author caption and an image with an appropriate description. Keep the text live for readers who zoom or copy it. Announce a new selection politely. Leave the resting composition still.

Measure the central text at its actual line breaks after the fonts finish loading. Include the photograph, byline, credit and controls in the reserved space. For each margin, measure the projected width and height after rotation. Reduce the tilt and thumbnail until both dimensions fit. Hide a neighbor if the slot is too small. On phones, move the notes above and below the reading area. Give long quotations a focusable scrolling area.

## Brand and content controls

- Supply one to thirty-six `items`. Each has a short `subject`, `author`, `quote`, optional photograph `src`, `alt` and `credit`. Use `focusX` and `focusY` from zero to one to position the crop. Replace the fictional examples with approved material before publishing.
- Use `captionImage` for the contributor’s own hand lettering. Trim empty space around the image. Keep the subject text for accessible names and fallback labels. Set `showPhotos` or `showCredit` to suit the collection.
- Select a main `font`, an `accentFont` for subjects and bylines and a `captionFont` for the count. Adjust `paper`, `ink`, `accent`, `letters`, `leading` and `weight` for the text. Control the margins with `perSide`, `size`, `slant`, `gap`, `clearance` and `seed`.
- Set the starting note with `first` counting from one. Use `wrap` for a circular sequence. Translate `label`, `previousLabel` and `nextLabel`. Set `quoteMarks` off when the text already contains quotation marks.
- Listen for the bubbling `notechange` event to synchronize a transcript or another view. Its `detail.index` counts from zero and `detail.item` contains a copy of the selected record.

## Example adaptation

Present memories of a street through interviews from a local archive. Give each speaker a topic in their own handwriting and one photograph connected to the story. Keep photographer credits separate from the attribution of the quotation.

## Acceptance check

Try a single note, a long collection, a missing photograph and a long contributor name. Confirm that each entry stays reachable with the arrow controls when margins are hidden. Test keyboard navigation, swiping, scrolling a long note and reduced motion. Check the smallest phone for collisions among labels, photos and controls.

## Reference

[Arc](https://arc.net/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
