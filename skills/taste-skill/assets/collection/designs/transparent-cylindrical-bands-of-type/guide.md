---
name: transparent-cylindrical-bands-of-type
description: "Build an independent artwork using transparent cylindrical bands of type. Measure a short line of supplied text including its final gap."
---

# Transparent cylindrical bands of type

## Use the working template

Two transparent strips revolve around a fixed camera. Their reverses recede behind the body. Projected lens edges, translucent ink, rim highlights and a slight refraction bring the advancing faces into focus.

Move horizontally or use the arrow keys to turn the bands. Move vertically to change the view. Space toggles playback. Edit the wording, repeat count, direction, phase, stock and photograph.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each line wraps without cutting a word at the texture seam. Start with two or three repeats. Leave enough space after the last letter to separate neighboring impressions.
- Set the radius and height as fractions of the composition width. The vertical gap separates the physical edges of the bands. Positive and negative travel turn in opposite directions.
- Choose an isolated transparent subject and center its focal detail in the gap. Increase the glass tint if the ink crosses a dark part of the photograph.

## What to preserve

Black lettering wraps around two clear circular bands above and in front of a pale suspended subject. The far side of the upper band is visible in reverse. The lower band crosses the subject and exposes the space between letters.

## Implementation

Measure a short line of supplied text including its final gap. Wrap one or more exact repeats around an open cylinder. Draw back-facing fragments first at lower contrast, then the foreground object, then the nearer fragments. Offset the height and phase of each band. Keep the central silhouette stationary to make the opposing travel clear. Give the rim a separate low-opacity highlight.

## Brand and content controls

Expose text per band, font and tracking, radius, vertical gap, tilt, foreground art, opacity by side, phase, speed and pause. Provide an accessible unwrapped label for each unique line.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Wrap the dates and venues of a photography festival around an isolated camera body, leaving the lens clear.

## Acceptance check

Measure after font load. Avoid half letters at the texture seam, incorrect depth ordering and excessive flicker on the narrow side faces.

## Reference

[Noomo Labs](https://labs.noomoagency.com/) · [Awwwards](https://www.awwwards.com/sites/noomo-labs) · [Recording](https://www.awwwards.com/inspiration/3d-hover-noomo-labs) · Site of the Day · Jun 19, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
