---
name: a-fan-with-a-continuous-color-sequence
description: "Build an independent gallery using a fan with a continuous color sequence. Determine the visible arc from item count and a minimum exposed width for each face."
---

# A fan with a continuous color sequence

## Use the working template

A fan of rounded plant specimens around a clear opening. Colors interpolate along the arc, even when cards are inserted or removed. Each leaf holds a different imprint and serial.

Choose card proportions, count, corner radius, span, center lift, illustration and palette stops. Adjust the reflected gloss and paper grain.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Position one card above the opening with the arrow keys or a horizontal drag. Add colors in their intended order from left to right.
- Each sample takes its own name and transparent icon. A continuous palette is interpolated at the angles of the visible cards.

## What to preserve

Rounded vertical cards share a pivot below the viewport. The innermost face is almost upright. The sides progressively turn to frame a white circular opening. Orange in the middle moves through pink toward the edges.

## Implementation

Determine the visible arc from item count and a minimum exposed width for each face. Solve a pivot below the canvas so the middle card reaches the intended crown. Rotate each panel about that pivot and paint in stable overlap order. Sample an ordered color track by angle, then insert replaceable face artwork. An optional selection should lift the corresponding face along its own radius and return it without crossing neighbors.

## Brand and content controls

Allow arbitrary panel images, face dimensions, overlap, pivot depth, inner mask, ordered palette, shadow and selected state.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Fan festival passes around a date, each with a different stage icon and paper texture drawn from the event identity.

## Acceptance check

Test one, even and odd counts and long horizontal art. Offer independent keyboard access to each face in a labeled list.

## Reference

[Stripe Issuing](https://stripe.com/de/issuing)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
