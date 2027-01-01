---
name: archival-photos-splitting-the-year
description: "Build an independent gallery using archival photos splitting the year. Pin a year at the center of a bounded gallery."
---

# Archival photos splitting the year

## Use the working template

A small chronology of painted studies. Dates stay centered and one picture passes behind the year while another passes over its upper edge.

Drag, tap or press the arrow keys to advance one date. Calibrate image sizes, overlap, year font, weight and the amount of color removed.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The year belongs to the main work. The foreground image can be a related study. The example uses nineteenth-century paintings from The Metropolitan Museum of Art.
- Keep the main panel behind the year. Position the small panel above it and crop into no more than the upper quarter of the last two characters.

## What to preserve

A thin year label holds its place at the center of a cream field while photographs of different sizes move through it. Some images pass above the numerals and others sit beneath them.

## Implementation

Pin a year at the center of a bounded gallery. Give every image a start and end position as proportions of the stage, an aspect ratio and a depth. Use two paint layers around the year. Switch dates at the gap between groups and retain a readable date outside the crop for accessibility. Map vertical drag or native scrolling to the same progress.

## Brand and content controls

Supply dated groups of two to five images, focal points, front and back order, typeface, caption placement, overlap limit and travel length.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Tell a theater's history through lighting plans and rehearsal photographs using season numbers in the center.

## Acceptance check

Check groups of one and five, delayed loading and reverse scrolling. Stack image and date pairs when space or motion preferences require it.

## Reference

[Tengile Malamala Collection](https://tengilemalamala.com/) · [Awwwards](https://www.awwwards.com/sites/tengile-malamala-collection) · [Recording](https://www.awwwards.com/inspiration/timeline-tengile-malamala-collection) · Site of the Day · Oct 3, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Painted Dish Archive · Erwerbungsjahre

Show the works acquired in each of five years. A second photograph crosses the year only when two dishes entered together.

Set items[].name to the year. Use items[].src for the lower work, items[].backImage for the upper work and x and y for its center. In studies.mjs register each plate on a 34 cm scale using front and back to compensate for the different frames. Tune size, first, wrap, depth, swipe and duration. Keep the year links synchronized with aria-valuenow.

Separate when the dishes entered the museum from when they were made.
