---
name: sliced-repetitions-at-the-edge-of-a-wordmark
description: "Build an independent effect using sliced repetitions at the edge of a wordmark. Rasterize a provided mark to a high-resolution alpha mask."
---

# Sliced repetitions at the edge of a wordmark

## Use the working template

A compact, round logotype breaks into tapered echoes in a two-ink print. The added height feeds back into the type size to keep tall replacements in frame.

Drag across the mark for spread and vertically to move the sample band. Change the count, spacing, end thickness and both inks, or supply an emblem.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use lower-case letters with curved shoulders, then slide the start until each counter has a clean gap. Match the inks for one-color reproduction.
- Set Mode to Text for editable letters. In Image mode choose Alpha for transparent logos, Dark for dark marks on white or Light for reversed marks. Tune the threshold to keep counters open.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.

## What to preserve

The lower portion of a pale custom wordmark remains continuous. Above it sit detached horizontal slices that repeat the top profile of each letter, progressively thinner at the crown. The ends of individual slices follow the curves of the underlying artwork.

## Implementation

Rasterize a provided mark to a high-resolution alpha mask. Locate the occupied top and bottom, reserve a continuous base and select a narrow source band near the crown. Sample that band into a sequence of separated strips above the base. Compress the upper strips more and preserve a common x origin so curves remain registered. Keep transparent counters intact. Expose a single spread parameter for an optional entrance in which the bands settle into the full mark.

## Brand and content controls

Accept artwork or live lettering, color, direction, sample band, intact fraction, strip count, falloff, gap, spread and output scale.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Build a rippled sun emblem for a waterfront studio by repeating slices at the waterline and retaining an unbroken upper half.

## Acceptance check

Check artwork with internal holes, thin strokes and punctuation. Reduce the number of copies before gaps become subpixel. Provide a plain accessible name and stable final state.

## Reference

[PX PUSH](https://pxpush.com/) · [Awwwards](https://www.awwwards.com/sites/px-push) · Site of the Day · Aug 15, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
