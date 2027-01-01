---
name: crop-map
description: "Build an interactive image crop map that traces one source photograph to grouped output formats."
---

# Crop map

## Use the working template

One photograph feeds a tree of publishing formats. Every endpoint shows a real crop at the requested aspect ratio. The selected path leads back to the matching frame on the source.

Select a destination to inspect its crop. Drag the frame or use the arrow keys to adjust its position. Each format remembers its own crop for the session.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Give each output a group, name and positive pixel dimensions. Matching group names share one branch. The first occurrence sets the order.
- Replace the image and its description together. Set position between 0 and 100 for the initial alignment along the available axis.

## What to preserve

The Sanity reference distinguishes the main path from finer branches and ties a source record to groups of endpoints. Keep the grouping and the clear path back to a single input. Each endpoint here is a visible output crop. A heavier line and a frame identify the selection.

## Implementation

Start with one licensed image and the formats the project needs. Derive the original dimensions from the decoded image. Give every output a group, name, pixel width, pixel height and initial alignment. Group records by the first occurrence of each group name, retaining their order within a group.

For a narrower aspect ratio, retain the original height and move the crop horizontally. For a wider one, retain the width and move vertically. The position is a percentage of the available travel. Draw the source frame and the corresponding thumbnail from the same rectangle. An exact match uses the full image and skips the drag control.

Keep each destination a radio choice. Users can move through choices with arrow keys, Home and End. The crop control accepts a drag or arrow keys, with Shift for larger steps. Save the position separately for each destination during the session. Stored options stay unchanged. This preview does not resize or export source files.

## Brand and content controls

- Replace `source`, `alt` and `title` together. Use a short title and describe the subject in the image. Keep the asset credit with the image when redistributing the sample.
- Supply one to sixteen records in `outputs`. Use positive whole pixels for `width` and `height`. Set `position` from 0 to 100. Use 50 to center. A missing size leaves that preview unavailable.
- Set `selected` to the zero-based index in the supplied array. Use `layout` to select automatic, stacked or horizontal placement. A narrow surface always stacks. Long groups scroll along the output axis.
- Use `font` for names and `captionFont` for dimensions. Keep both line colors legible over `paper` and set `ink` to the label color. The first entry in `colors` also colors the selected labels. Adjust curve depth with `reach`, weight with `stroke` and crop transition time in seconds with `transition`. Reduced motion changes crops immediately.

## Example adaptation

A publisher checks one wetlands photograph against a wide cover, a square thumbnail, a feed image and a vertical story. Moving the story crop toward the birds leaves the other three compositions in place.

## Acceptance check

Use an image with a recognizable edge. Check that the selected thumbnail shows the source frame exactly. Test a portrait original, an exact aspect match, missing media, an extra group and repeated group names. Verify touch, keyboard focus, per-output crop memory and reduced motion. Check the narrowest view and a wide, short view. Call the returned cleanup function before remounting.

## Reference

[Sanity](https://www.sanity.io/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
