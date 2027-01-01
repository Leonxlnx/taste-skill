---
name: milestones-on-a-glowing-path-in-perspective
description: "Build an independent data using milestones on a glowing path in perspective. Define an elongated S curve on a ground plane and parameterize it by distance."
---

# Milestones on a glowing path in perspective

## Use the working template

A luminous timeline that follows a real time scale over a foreshortened curve. A tan halo marks the selected project phase.

Select a checkpoint or use the keyboard to travel along the path. Set elapsed time, perspective, bend count, tick spacing and highlight radius.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each phase has a numeric day and a display date. Use hours or months instead by keeping all numeric fields in the same unit. The order follows the numeric field.
- Two or three bends usually leave enough room for five labels. Focus is drawn first so its caption stays readable as the view narrows.

## What to preserve

A long path bends toward the viewer through a series of alternating turns. Faint vertical ticks and small text sit on the curve. A brighter warm segment leads the eye toward the far end.

## Implementation

Define an elongated S curve on a ground plane and parameterize it by distance. Distribute checkpoints by real elapsed time ahead of projection. Project anchors into a screen-space label layer and draw thin vertical rules at their exact positions. Place an amber highlight on a short interval around the current date. Let the far end fade below the label layer.

## Brand and content controls

Accept dates, checkpoint names, highlight position, depth, camera angle, turns and curve amplitude. Move close labels to alternating sides according to their screen bounds.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Map an eight-week recording residency from first rehearsal to mastering on a graphite stage with a warm path.

## Acceptance check

Verify chronological order at every bend. Provide an accessible ordered sequence and switch to flat coordinates if depth hides a milestone.

## Reference

[Superpower](https://superpower.com/) · [Awwwards](https://www.awwwards.com/sites/superpower) · [Recording](https://www.awwwards.com/inspiration/timeline-superpower) · Site of the Day · Aug 13, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
