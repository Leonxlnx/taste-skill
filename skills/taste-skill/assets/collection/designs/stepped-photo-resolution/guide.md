---
name: stepped-photo-resolution
description: "Build an independent effect using stepped photo resolution. Fit a photograph to a rectangular viewport and keep the original sampling transform."
---

# Stepped photo resolution

## Use the working template

A strip of contact-print annotations identifies cells from a fashion photograph. Nested squares average the original pixels directly and separate from the left edge of the frame.

Move across the image to set how much is sampled. Vertical movement sets which edge throws off the most squares. Adjust the resolution, bleed, color bias and annotation strip.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an offset subject, leaving the pixelated side free for larger cells. The outer strip should still identify the surrounding colors.
- The small swatches are sampled from your own photograph. The amount of palette tint can be set to zero.

## What to preserve

One side of a portrait stays crisp. The other side breaks into sampled squares that grow larger and extend beyond the picture. The smallest squares in one corner carry tiny coordinate labels.

## Implementation

Fit a photograph to a rectangular viewport and keep the original sampling transform. Place a square grid across the side opposite the main subject. Group adjacent cells into 2 × 2 and 4 × 4 blocks with larger clusters near the outside. Average each block from the same registered source image, then paint it with sharp edges. Offset a few outer blocks by whole cells beyond the original frame. Reserve a small corner for optional sampling annotations.

## Brand and content controls

Accept focus point, breakup side, minimum pitch, maximum subdivision, outward spill and source crop. Use a seed to keep the stepped outline stable.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

A ceramics studio can dissolve the left edge of a porcelain glaze photograph into cobalt and sand swatches.

## Acceptance check

Keep the focal detail clear at every crop. Inspect neighboring blocks for hairline seams at fractional device scales and expose one image description.

## Reference

[Sanity](https://www.sanity.io/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
