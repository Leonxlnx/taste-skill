---
name: colored-edge-trails
description: "Build an independent effect using colored edge trails. Render a cutout to an offscreen surface."
---

# Colored edge trails

## Use the working template

A satellite’s four illuminated edges cast different trails. Their color follows each row of the actual cutout and mixes with an editable light palette.

Steer the satellite horizontally and control the tail angle vertically. Set the tilt, exposure, distance, glow, falloff and amount of native color.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an image with actual transparency. Thin protrusions such as handles or solar panels produce fine streaks. Opaque photos produce a rectangular trail.
- Each scanline chooses its first solid sample. The trail is computed once and moves with the unblurred object.

## What to preserve

A tilted navy battery has a crisp front, mint-lit side panel and a long translucent green wedge trailing to the left. A much narrower indigo trace begins at the cap. The trails inherit local highlight colors.

## Implementation

Render a cutout to an offscreen surface. Extract a narrow illuminated rim from its alpha boundary and shaded pixels. Accumulate that rim along a single reverse direction, fading samples with distance and softening only the far end. Let broad edge runs generate a wash while sharp corners retain fine streaks. Composite the unblurred object last.

## Brand and content controls

Expose the asset, travel angle, length, highlight threshold, hue weighting and tail softness. Expand the surface in the trail direction before sampling to prevent clipped ends.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

For express delivery, place a cobalt parcel ahead of a turquoise streak measuring half its width with a thin brass trace under its clasp.

## Acceptance check

Check the silhouette against both light and dark hosts. Keep all streaks behind the object and remove stray color from fully transparent pixels.

## Reference

[Discord](https://discord.com/nitro)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Pavé · Regenbogentrikot

Orange streaks follow the real silhouette of Mathieu van der Poel on the race cover. The rider advances on arrival and pulls away again on scroll.

Supply image with alpha. Register the jersey, frame and wheel paths in passage.mjs to the source photograph. Set colors, length, emission, fade and light for the streaks. Match size, shift, pointerX, pointerY, turn and angle to the high-resolution foreground. Keep follow and speed off while the page moves the whole rider.

Give the photograph a sense of speed while keeping the jersey, race title and first action clear.
