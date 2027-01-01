---
name: grainy-stepped-interference-bands
description: "Build an independent background using grainy stepped interference bands. Generate two sets of curved bands from distance to arcs with centers outside the square."
---

# Grainy stepped interference bands

## Use the working template

Two offset prints of concentric waves intersect. One is read in strips. Fine stipple binds three colored corners and lets irregular bands of warm stock show through.

Move the two centers outside or through the frame. Mix smooth and stepped edges, then set the density of ink across the shadows.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the first three colors for tinted paper corners and the fourth for dark ink.
- The number of horizontal samples stays constant across aspect ratios.

## What to preserve

Broad light and dark curves overlap in a field that passes from olive through mint to pink. Fine dark flecks cover the entire surface. The pale central arch bends in small regular steps.

## Implementation

Generate two sets of curved bands from distance to arcs with centers outside the square. For one set, quantize the horizontal sampling coordinate into narrow strips before evaluating distance, creating a small jump at each boundary. Modulate each band with a soft periodic ramp and combine their values before coloring. Map that value through a cool-to-warm corner gradient. Use a single high-frequency grain field to scatter dark ink more densely in the troughs.

## Brand and content controls

Expose arc origins, period, strip count, band contrast, paper tone and opposing ink colors. Anchor the centers in normalized coordinates.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

A sound festival could place chartreuse and plum interference behind track artwork with a 24-strip stepped arch.

## Acceptance check

Check narrow exports for moiré. Preserve the stepped silhouette while filtering high-frequency grain before downsampling.

## Reference

[Webflow](https://webflow.com/webflowconf)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### laufwerk · Silberfolie

Soft concentric highlights printed on the silver ground behind Auswurf.

Use two centres near the spindle, with a small difference between the opposing phases. The four tints stay within the paper and silver palette.

Keep the step count high and the dust low. The scroll moves the entire field away from the lid as the case opens.
