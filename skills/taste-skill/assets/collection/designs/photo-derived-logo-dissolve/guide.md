---
name: photo-derived-logo-dissolve
description: "Build an independent effect using photo-derived logo dissolve. Downsample the source to a small color grid in linear RGB."
---

# Photo-derived logo dissolve

## Use the working template

An evening skate photograph softens into a color field before an editable wordmark comes into focus. The image and blur layers share a single crop so the light stays anchored as details disappear.

Scrub horizontally or use the arrow keys to control the dissolve. Move vertically to steer a light wash. Choose a centered wordmark, an uploaded symbol or a lockup.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a full-bleed photograph with clear differences across the image. Most of the color comes from it. Keep the wash low to retain that relationship.
- Set speed to zero to hold a particular frame, and set pointerX close to one to display the final signature.

## What to preserve

Four rows of storyboard images pair source photographs with progressively softer fields and a centered mark. A pink and blue umbrella scene produces cool iridescence while a warm horizon yields a pale golden finish.

## Implementation

Downsample the source to a small color grid in linear RGB. Enlarge it with bicubic filtering to create a color field that retains the photograph’s main spatial divisions. Blend from the original through an intermediate blurred image to that field. Raise lightness slightly near the center and fade the brand symbol into the quiet area. Resolve the mark at full display resolution on a separate layer.

## Brand and content controls

Accept a photograph, focal area, vector mark, grid density, transition length and target contrast. Keep enough palette variation to distinguish different source images.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

A travel journal could resolve each chapter’s opening landscape into a matching imprint behind its compass insignia.

## Acceptance check

Check shadows, monochrome images and bright skies. Limit contrast corrections to the region behind the mark. Use the finished frame for reduced motion.

## Reference

[Sony](https://www.sony.com/en/SonyInfo/design/stories/motionlogo/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
