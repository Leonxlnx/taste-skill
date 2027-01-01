---
name: motion-path
description: "Build an image path player with a draggable route, editable progress and replaceable cutouts. Use it for movement around a central object or across a photograph."
---

# Motion path

## Use the working template

Six city photographs follow an adjustable curve around a film camera. Each image keeps its shape as it crosses the scene. The foreground can hide a chosen stretch of the path.

Drag a picture or scrub the timeline to set its position. Edit the path by moving, adding and removing points.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use horizontal and vertical percentages in pairs separated by spaces. Coordinates cover the safe area inside the image margins. Set closed to false for an open path.
- The first image tracks progress. Each later image trails by its delay as a fraction of the path. Set facing to match the direction its nose points in the original file. Turn on level for a side view that keeps the wheels down.
- Set cover until to zero for a route entirely in front of the center image. Turn off the center or backdrop independently.

## What to preserve

The reference keeps subjects evenly spaced as they turn and pass beneath a crossing. Preserve that sense of distance and depth. Use complete, interchangeable images for the travelers and choose a route shaped by the new subject.

## Implementation

Express the route as space-separated pairs of horizontal and vertical percentages. For example, `0,70 28,18 62,82 100,38` runs from the left to the right of a rectangle inset to protect the rotating images. Use 2 to 48 pairs. Turn off `closed` for a one-way journey. Adjust `curve` to round corners or set it to zero for straight segments.

Measure cumulative pixel distance after fitting the curve to the stage. Use that table to seek, rotate images with the tangent and space followers through tight bends. Draw the first fraction of the route behind an optional center image, including every traveler on that segment. Fit each full image, including the distance from its pivot to the farthest corner.

## Brand and content controls

Set each item's `src`, `name`, `size` and `facing`. Use the direction the image points in its file or choose `fixed` to keep its original orientation. Enable `level` for vehicles seen from the side. Move `pivotX` and `pivotY` between zero and one to anchor the visible subject when the file has uneven margins. The first item follows `progress`. Each additional item's `delay` is a fraction of the trip.

Edit the route on the stage or set the route in the options. Move numbered points with the arrow keys. Shift increases the step. Insert and Delete change the point count. A host can persist `pathchange` event details with `route` and normalized `points`. A `progresschange` event reports `progress` from zero to one and `playing`.

Set `autoplay`, `duration` in seconds, `reverse` and `repeat` for playback. Autoplay pauses under reduced motion. Visitors can still scrub or explicitly play. Disable `allowEditing` to present the finished path.

## Example adaptation

Place a cutout train on a line across a landscape. Turn off the center image, place the train at the beginning, choose its facing direction and set a low curve value. For a closed orbit, introduce a foreground image and set `coverUntil` where the subject should emerge.

## Acceptance check

Compare a vertical photograph and a wide transparent cutout on an open path. Check both endpoints, the layer order, touch cancellation and keyboard seeking. Scrub across a tight turn on a phone and verify the image corners stay inside the frame.

## Reference

[Mailchimp](https://mailchimp.com/features/postcards/) · [Mobbin](https://mobbin.com/sites/sections/2f0d494d-d75e-45cb-a101-18aa90d7a28a)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
