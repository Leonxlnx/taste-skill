---
name: a-sequence-of-transparent-frames-on-one-photograph
description: "Build an independent gallery using a sequence of transparent frames on one photograph. Measure a common image plane and choose one framing path along the subject’s movement."
---

# A sequence of transparent frames on one photograph

## Use the working template

A moving dance photograph resolves into three linked exposures. Their image crops share a common registration, with the selected pane returning to full clarity.

Place, resize and relabel any frame or swap the base shot and transparent marks. Hover across the panes, tap or move the selection by keyboard.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each frame refers to the same photograph. X and Y set the frame center in the current crop and width is a fraction of the canvas.
- Choose an icon and name for each exposure. Change the tint, outline and blur separately. The focused frame reveals finer detail without changing the map of the image.
- To link two galleries of the same samples, dispatch sample:seek on the mount with detail.index (zero-based). Read sample:change, with detail.index and detail.name, from the mount. Match by ID when your views have different sort orders.

## What to preserve

Three outlined rectangles step upward across a single blurred photograph. Each frame carries a different logo near its bottom edge. The background stays aligned across the overlapping areas.

## Implementation

Measure a common image plane and choose one framing path along the subject’s movement. Set the frame centers at ordered intervals on that path. Clip local copies of the original photo into the rectangles using the same transform as the background. Increase local sharpness around the leading crop, retain thin shared edges and anchor each caption to its lower inset. On selection let the corresponding crop gain definition without changing the image scale.

## Brand and content controls

Expose the original photo, frame sequence, ratios, brands, text labels, detail strength, corner treatment and active item.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Highlight three broadcast partners in successive frames across a long exposure of a sprint.

## Acceptance check

Check alignment at intersections and when object-fit changes. Keep all labels readable over bright or low-contrast art.

## Reference

[Pitch](https://pitch.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Gegenzug · Rundlauf

Read the four entrances of the quartet in order, then see the whole formation.

Use one overhead plate. Place the four exposures clockwise on the same dancers and keep the ground aligned.

Advance one exposure per beat as the picture turns. Let the original photograph come through at the end and in reduced motion.

### Sucher · Schärfentiefe

Three sharp crops travel between heads and illuminated lettering. Two prints below isolate the same near and far planes.

Use one source image for both the stage and its detail windows. Target each point with sample:seek on entry. Give the sequence a stable central crop in reduced motion.

Focus shows what to inspect before comparing the two apertures.

### Shoal · Im Schwarm

Three windows register to one photograph of a turtle and a school of fish. The two candidate notes direct attention back to the evidence.

Put the original in heroImage and assign an x, y and width to each named item. Limit blur and tint to keep the context visible. Turn marks and hover off. Send sample:seek to the turtle or the school when a caption changes. Native buttons carry the keyboard and touch interaction.

Distinguish the fact that the animals share a frame from an inference about feeding.
