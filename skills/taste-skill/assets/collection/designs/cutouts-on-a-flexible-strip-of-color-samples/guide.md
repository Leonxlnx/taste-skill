---
name: cutouts-on-a-flexible-strip-of-color-samples
description: "Build an independent gallery using cutouts on a flexible strip of color samples. Give each item a masked subject and a separate printed swatch."
---

# Cutouts on a flexible strip of color samples

## Use the working template

A band of color film samples frames five vintage cameras. Each body has its own traced silhouette and pivot so it can move past the edges independently.

Drag to curl the swatches and swing their subjects. Tune strip spacing, flex, return speed, overhang and angle.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set profile to an empty string when you supply new transparent images. Profiles refer to the outlines of the included photographs only.
- Each tilt is in degrees. Overhang is the size of the subject relative to one swatch. Try 1.15 for a slight projection.

## What to preserve

An oversized cutout extends beyond a small rectangle of contrasting color. As the strip travels, the edges of the rectangular backing bow and each object changes tilt independently. Images show different amounts of overhang.

## Implementation

Give each item a masked subject and a separate printed swatch. Bend the top and bottom of the swatch with a shallow curve driven by its distance from the center and current drag speed. Rotate the foreground with a small delayed return to rest. Keep image bounds independent of the swatch and clip only at the outside of the rail.

## Brand and content controls

Accept isolated art, subject scale and pivot, backing texture, overhang, rotation limit, curve tension, pitch, drag resistance and selected key. Fit very wide subjects by optical area.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Put a collection of studio lamps over swatches sampled from their emitted light, with cords reaching beyond the backing.

## Acceptance check

Fling and reverse direction without flipping the order. Under reduced motion keep an upright strip with snapping and keyboard controls.

## Reference

[Smooothy](https://smooothy.federic.ooo/) · [Awwwards](https://www.awwwards.com/sites/smooothy) · [Recording](https://www.awwwards.com/inspiration/slider-smooothy) · Site of the Day · Aug 21, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Relay · Farbabzüge

Compare the current print in five related colors. Swipe the color strip to use the selected shade for launch and link artwork.

Set colors to the five hex values. Supply matching items with a transparent high-contrast ink image, tilt and overhang. Use first for the chosen shade, bend and spring for paper motion and gutter to separate the prints. Keep swatches and gallery selection synchronized in surfaces.mjs.

See what changing a color does to the actual print before using it in a launch screen.
