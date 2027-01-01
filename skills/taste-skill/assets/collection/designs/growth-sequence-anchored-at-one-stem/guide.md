---
name: growth-sequence-anchored-at-one-stem
description: "Build an independent effect using growth sequence anchored at one stem. Start with a commissioned turntable or growth sequence sharing one locked camera."
---

# Growth sequence anchored at one stem

## Use the working template

A young citrus shoot grows to a fruit-bearing branch. The leaves unfold, the blossoms open and then each twig flexes as its fruit gains weight. All 53 frames come from the supplied three-dimensional model and share one root position.

Scrub the timeline, choose the resting frame or pick a loop. Set the anchor, palette, falloff, shadow, speed and end hold. Supply your own ordered exposures or change the plant geometry in the Blender script at models/grove.py in the export.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use matching transparent frames in their original order with the root at the same coordinate every time. The renderer keeps the nearby frames ready and evicts distant frames from memory.
- Set the speed to zero to start on a specific frame, or select Manual. Ripen plays once, then rests on the final exposure until the pointer moves.
- For a scroll sequence, choose Manual, set Follow off and Speed 0, and send image:seek to the mount element with detail { x } from 0 to 1. Send null to release. Use Ahead for the number of nearby frames to keep in either direction. A small value suits large images. Cutout preserves transparency so the object can sit between words.

## What to preserve

A small shoot on a near-monochromatic field opens into tall leaves, blossoms into fruit and fills the central frame. The stem stays anchored to the bottom throughout.

## Implementation

Start with a commissioned turntable or growth sequence sharing one locked camera. Register the stem base and scale at a common reference point. Index frames from normalized progress and predecode the current range plus its immediate neighbors. If working with a model, animate branch length before opening leaves and let the growing fruit pull its supporting stem down.

## Brand and content controls

Accept frame files or a model, a stable base anchor, backdrop color, stage stops, crop safe area and preferred poster frame. Use a separate label for each meaningful stage.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Explain growth of an urban garden with six stops in a time-lapse of a climbing bean against sage.

## Acceptance check

Check stem drift and clipping of mature leaves at phone width. Provide a labeled end frame and a manual way to inspect intermediate stages.

## Reference

[Farm Minerals](https://www.farmminerals.com/promo) · [Awwwards](https://www.awwwards.com/sites/farm-minerals) · [Recording](https://www.awwwards.com/inspiration/plant-growth-animation-for-sustainable-agriculture-website-farm-minerals) · Site of the Day · Feb 19, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Pip Harvest · Lemon bloom

A flowering stem ripens according to the cumulative number of crates ready on each of the 28 days. Focus a weekly load to see how much fruit had ripened by its last day.

Choose the 26 local citrus frames 27–52. Set mode to Manual, cutout true, height 1.13, root 1.075, position 0.53 and ahead 10. Send the ripe fraction in image:seek as x. Hold the last requested exposure for reduced motion.

Keep the biology and staffing separate. Changing the daily limit moves the harvest between boxes without resetting the bloom.

### mitgriff · Küchenkiste

Pack a single product inside a title. Keep all 65 plates on the same baseline and pivot about the midpoint of the lid.

Use transparent frames of identical dimensions. Load the first plate before mounting. Set cutout to true, follow to false and speed to zero. Send image:seek with detail.x between zero and one as the visitor enters the page.

Retain a poster until the first canvas is painted. The static view shows the open box and what fits. Lower ahead for memory-constrained devices.
