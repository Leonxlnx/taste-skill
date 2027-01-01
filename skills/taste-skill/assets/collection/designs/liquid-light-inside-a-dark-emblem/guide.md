---
name: liquid-light-inside-a-dark-emblem
description: "Build an independent effect using liquid light inside a dark emblem. Build a distance field from the supplied vector or high-resolution alpha."
---

# Liquid light inside a dark emblem

## Use the working template

A dark double-storey letter contains a sloping pool of silver light. A small amber reflection travels around the shoulder while blue highlights roll over the rim.

Edit the letter or use a cutout. Tilt the liquid, slide its level, and vary ripple height, wavelength, edge thickness and the strength of the reflected glow.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- A broad, heavy shape with a few openings shows the difference between the liquid and the beveled edge most clearly.
- Choose Text for editable letters. In Image mode choose Alpha for transparent logos, Dark for dark marks on white or Light for reversed marks. Set the threshold to keep counters open.

## What to preserve

A bright curved boundary separates a white lower volume from a dark upper cavity. The outer contour catches a very narrow cool rim, and one bright point casts a warm, diffuse halo outside the silhouette.

## Implementation

Build a distance field from the supplied vector or high-resolution alpha. Use a narrow band near its edge to approximate a raised rim. Sweep a smooth, inclined light boundary across the interior on a separate coordinate field. Vary specular response with the normal, keeping a narrow bright tip where the internal wave meets the outer contour. Bloom only the brightest samples into a transparent margin.

## Brand and content controls

Allow a replaceable mask with holes, rim roughness, wave amplitude, light position, two or three tints, sweep duration, hold time and still position.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Apply a pale copper sheen to a ceramics fair seal against dark slate.

## Acceptance check

Inspect holes, hard corners and small gaps. Clamp the bright area to avoid a whole-mark flash and freeze the best pose for reduced motion.

## Reference

[Apple WWDC](https://developer.apple.com/wwdc26/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
