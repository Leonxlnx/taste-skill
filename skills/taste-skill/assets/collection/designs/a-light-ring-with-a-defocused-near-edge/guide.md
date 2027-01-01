---
name: a-light-ring-with-a-defocused-near-edge
description: "Build an independent background using a light ring with a defocused near edge. Parameterize an ellipse by arc length."
---

# A light ring with a defocused near edge

## Use the working template

One continuous loop of pale rose light becomes a diffuse pool at its nearest edge. The far arc stays crisp. The highlight is cut away inside the central protected area.

Rotate the focus plane, move the aperture and adjust how the bright line spreads into a wash. The guard keeps the central message in shadow.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- For an off-center composition set the horizontal center to about 0.75. Raise the near value to let the arc fall out of frame.

## What to preserve

A luminous loop surrounds a dark pocket. It is nearly a hairline across the upper arc. It widens down both sides, turning into a hazy pool at the lower edge. The outside color deepens toward the top.

## Implementation

Parameterize an ellipse by arc length. Project each sample with a shallow depth tilt and compute a blur radius from distance to the chosen focus plane. Accumulate short line segments into sharp, medium and wide buffers with normalized weights to avoid visible bumps. Tint the glow from the same color family as the dark ground. Mask the center last to maintain contrast around the supplied content.

## Brand and content controls

Support elliptical axes, focus angle, blur falloff, rim intensity, light and ground colors, motion phase, open center and text clearance.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Outline the title of a photography lecture in a pale green focal ring with a diffused lower reflection.

## Acceptance check

Check a collapsed ellipse, a square container and very wide words. Avoid bright seams at the start angle and preserve the sharp far edge.

## Reference

[Google DeepMind](https://deepmind.google/models/gemini/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Grok · Echo

Inside the notebook a cold rim of light underlines the exact source line.

Set the center near the foot of the block. Crop the arc with a mask so the brightest part stays below the characters even for a long quote.

Reuse the ink of the surrounding page. In the studio the whole arc is visible. The example uses a smaller height and leaves the text outside the component.
