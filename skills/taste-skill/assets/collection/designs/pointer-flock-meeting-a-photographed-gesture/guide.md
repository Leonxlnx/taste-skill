---
name: pointer-flock-meeting-a-photographed-gesture
description: "Build an independent artwork using pointer flock meeting a photographed gesture. Take a cutout with a marked target point and direction."
---

# Pointer flock meeting a photographed gesture

## Use the working template

A photographic hand extends towards a school of miniature swifts. A single warm bird stops just shy of the fingertip. Different wing angles, sizes and headings open the flock out toward the far edge.

Move horizontally or vertically to lead the birds with the hand. Arrow keys move the contact point. Swap in a cutout and set the anchor at the exact pixel where the flock should meet it.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a transparent cutout or a light subject on black. The anchor coordinates refer to the unflipped photo. Set exposure and tint together to preserve the rim light.
- Give a custom symbol a right-facing tip and a transparent square canvas. A large flock needs smaller symbols to maintain a little air between neighbors.

## What to preserve

A grayscale hand enters from the right. Small white pointing hands fill the left and cluster more tightly near the photographed fingertip. A narrow, deliberate gap separates the two tips.

## Implementation

Take a cutout with a marked target point and direction. Project an arrival point a short distance ahead of the target. Lay out small symbols along a narrowing envelope that ends at this arrival point. Use a minimum separation derived from each symbol’s optical radius. Turn each copy toward the point while limiting the spread of angles. Ease the final few into place as a group when the target moves.

## Brand and content controls

Accept per-brand pictograms, cutout, anchor, direction, density, gap, spread, ink, photo treatment and response speed.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Let a small flock of pen nibs converge on the nose of a real fountain pen, leaving the last millimeter empty.

## Acceptance check

Check a mirrored subject and low counts. Keep the two tips separate and stop following a pointer outside the illustration.

## Reference

[Linear](https://linear.app/agents)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
