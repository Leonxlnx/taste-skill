---
name: screen-light-spilling-onto-a-reading-surface
description: "Build an independent effect using screen light spilling onto a reading surface. Register the emitting edge in image coordinates."
---

# Screen light spilling onto a reading surface

## Use the working template

A strip of projected color diffuses onto the paper under a monitor. The center stays bright enough for a title, with the original screen colors along the margins.

Replace the screen content and change how color is sampled. Move the pointer to shift and widen the spill. Type separate title lines and a caption.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an image with distinctly different colors at the left and right. Set tint above 1 to separate the warmer and cooler light banks.

## What to preserve

Only the lower edge of a screen is visible at the top. A pool of softly colored white light widens below it on a dark surface. The two sides of the pool carry slightly different tints and its center remains clear under the text.

## Implementation

Register the emitting edge in image coordinates. Sample a few horizontal color regions from the supplied picture and interpolate their average colors along that edge. Below the lip, increase the spread with distance, blur the samples together and lower intensity smoothly. Add a narrow contact shadow under the bezel before the strongest band of light. For video or changing media, smooth color values over several frames and lock a minimum brightness wherever dark type will sit.

## Brand and content controls

Accept a source image, optional sample colors, emitting segment, wall tint, throw length, spread, temporal smoothing and a contrast-safe rectangle.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Cast the light of a changing film still onto a wall label at a small cinema archive.

## Acceptance check

Test an almost-black frame followed by a bright one, muted motion and unavailable image pixels. Fall back to a supplied palette without reading cross-origin data.

## Reference

[Analogue](https://www.analogue.co/3d)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
