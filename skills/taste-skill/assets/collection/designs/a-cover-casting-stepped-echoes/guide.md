---
name: a-cover-casting-stepped-echoes
description: "Build an independent gallery using a cover casting stepped echoes. Separate the subject from its surroundings using a clean background plate or a caller-provided mask."
---

# A cover casting stepped echoes

## Use the working template

A changing selection of dance photographs hangs above a deep set of softly reflecting square frames. A cropped copy of the active image appears on every step.

Change the inset, number of copies, crop, spacing, depth, contact shadow and rate of expansion.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each frame redraws the same crop in a larger square. Repeat one brings back its detail. Repeat zero leaves a smooth solid surround.
- Drag to choose a new cover. To keep the steps completely still, set speed or lift to zero.

## What to preserve

A single square image sits where several larger, nested squares meet. Each successive copy is darker, with a cast edge shadow that makes the photograph appear to stand above a recessed frame.

## Implementation

Separate the subject from its surroundings using a clean background plate or a caller-provided mask. Keep the intact cover at the front. Behind it expand crops of the environment at a constant projected step. Derive each frame's luminance from depth and apply a thin contact shadow to the next plane. Clip the complete sequence once to an outer aperture. Interpolate only the depth interval to open or close the effect.

## Brand and content controls

Specify artwork, optional clean plate, subject anchor, count, corner geometry, spacing, light falloff, depth phase and backdrop. Retain the original image as a fallback.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Extend the fog behind a square mountain print into a stepped mount, keeping the solitary climber visible just once.

## Acceptance check

Inspect seams on a detailed photograph. Prevent repeated faces, stripes narrower than one pixel and gaps as the aspect ratio changes.

## Reference

[Apple Music](https://www.apple.com/apple-music/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
