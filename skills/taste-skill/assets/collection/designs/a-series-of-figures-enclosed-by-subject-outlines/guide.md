---
name: a-series-of-figures-enclosed-by-subject-outlines
description: "Show a set of comparable readings inside custom outlines, with independently editable subject labels."
---

# A series of figures enclosed by subject outlines

## Use the working template

Three legs of a trail are expressed as distances inside matching outline symbols. The label is measured at its actual position within each shape before the numerals are sized.

Replace reference photos and outline paths, change units and measurements, and edit outline thickness, background tint and spacing. Narrow windows turn the triptych into horizontal panels.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Draw a closed SVG path in 100 × 100 units. Center and span control the reading’s vertical midpoint and maximum horizontal fraction of the icon. The fitting pass checks the outline across the line height.
- These surfaces illustrate different subjects. All three outlines keep the same overall size independent of value.
- Font sets the figures inside the outlines. Caption font sets the subject and unit labels below or beside them. Turn off Caption to hide those labels.

## What to preserve

A large percentage sits inside a drop-shaped outline against water. Another figure occupies the silhouette of a watch on a flat ground. In the center the symbol and text are smaller, supported by a circular material texture.

## Implementation

Draw each closed outline in a 100 by 100 coordinate space. Set center to the vertical fraction where the value belongs and span to its available width. The fitting pass checks the outline across the line height, then applies the smallest safe figure scale to the set. Captions sit below the figures in columns and beside them in stacked rows.

## Brand and content controls

Set values, subject outlines, safe text areas, line weights, photographs, captions, palette and spacing. Use the main font for the figures and the caption font for subject names and units.

Pair every value with a clear subject and unit. A hidden caption remains part of the accessible description.

## Example adaptation

Show three museum conservation metrics within original silhouettes of a cistern, a frame and a lamp, using material photographs supplied by the museum.

## Acceptance check

Check four-digit values and localized units in both layouts. Change the caption font with labels visible, then hide them and confirm the accessible text still includes each subject and value.

## Reference

[Apple Environment](https://www.apple.com/environment/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
