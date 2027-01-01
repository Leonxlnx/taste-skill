---
name: a-brush-exposing-two-scales-of-check
description: "Build an independent effect using a brush exposing two scales of check. Create a fine continuous print and a larger warped version in the same scene coordinates."
---

# A brush exposing two scales of check

## Use the working template

A second gesture over an existing run changes the scale of the fabric. The two check sizes live in continuous scene coordinates, keeping the lettering registered above them.

Paint two crossing paths, lift the pointer or leave between strokes, and press Escape or double-click to clear both passes. Edit the word, scale ratio, ink pairs, brush width and distortion.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The initial strokes can be switched off. Repeated passes expose the wide check only where an earlier mark was present.
- Keep the headline separate from the cloth. Pick contrasting letter and outline colors when the checks vary in brightness.

## What to preserve

A winding trail exposes a fine checker pattern through a gray cover. Another pass shows a much larger deformed check underneath, while the central lettering stays above both scales.

## Implementation

Create a fine continuous print and a larger warped version in the same scene coordinates. Maintain two masks. Deposit an overlapping circular footprint along every pointer segment to uncover the first print. Deposit a narrower second stroke only where there was already coverage before that gesture. Composite the two channels from a single texture atlas. Keep copy on an independent layer.

## Brand and content controls

Set both surfaces, tile periods, displacement, brush size, repeated-pass threshold, decay, touch mode and protected copy region. Any repeating brand print can fill the two layers.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Wipe the surface of an upholstery swatch to move from the woven pattern to a magnified view of individual threads.

## Acceptance check

Begin at the same spot twice and compare the underlying coordinates. Handle a stationary pointer without advancing a layer, and provide keyboard reveal and reset.

## Reference

[Marga Navarro](https://www.itsmarga.me/) · [Awwwards](https://www.awwwards.com/sites/marga-navarro) · [Recording](https://www.awwwards.com/inspiration/hover-trails-and-mask-reveal-on-cursor-move-marga-navarro) · Site of the Day · Mar 31, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
