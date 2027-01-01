---
name: a-pointer-carrying-a-miniature-image-mosaic
description: "Build an independent effect using a pointer carrying a miniature image mosaic. Create a local grid in pointer coordinates."
---

# A pointer carrying a miniature image mosaic

## Use the working template

A contact sheet from a sports club gathers at the pointer. The sizes of the outer prints respond to travel speed while a larger center image stays in place.

Move the mosaic with the pointer or arrow keys. Replace the photo list, center text or color inserts, set the grid radius and adjust the scale falloff.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- For use as an overlay on a working link, send movement events from a parent and keep the drawing layer transparent to clicks. Set the title to an empty string to remove it.

## What to preserve

A compact group of large and small photos moves around the pointer as a unit. Near the center the crop is larger and squares at the outer edge reduce to small fragments. Earlier positions clear as the cluster moves.

## Implementation

Create a local grid in pointer coordinates. Use a distance field to grow the central cells and progressively shrink the outer cells. Compute stable image assignments from a seeded order and replace only slots that have collapsed. Smooth the group's position separately from the cell scales so it catches up naturally. Preserve native links and focus targets under the mosaic.

## Brand and content controls

Accept image set, focal anchors, number of rows, maximum and minimum cell sizes, spacing, reveal radius, follow delay, shuffle seed and an optional resting anchor. Support a fixed arrangement for touch.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Let a photo lab show sample crops at different scales over the margin of a book preview.

## Acceptance check

Check fast direction changes, sparse image lists and pointer exit. Do not fetch a new image on each move. Keep primary reading and activation areas clear.

## Reference

[Telescope](https://telescope.fyi/) · [Awwwards](https://www.awwwards.com/sites/telescope) · [Recording](https://www.awwwards.com/inspiration/image-zoom-mouse-trail-telescope) · Site of the Day · Jul 15, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
