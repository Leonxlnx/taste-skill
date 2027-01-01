---
name: brushed-metal-slats
description: "Build an independent background using brushed metal slats. Work in rotated texture coordinates."
---

# Brushed metal slats

## Use the working template

Narrow diagonal faces catch a cool moving studio reflection. Alternating beveled joints show slightly different slices of the same warm strip light. The outlying faces soften into the ground.

Slide the focus and light independently. Set pitch, slant, joint width and reflection offsets, then balance copper and silver.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The focus is measured across the frame. Brightness rolls off in an ellipse around the light.
- Reduce blur to zero to use the whole row as a sharp trim.

## What to preserve

Parallel diagonal strips catch alternating bands of cool white and deep blue reflection. Fine bright edges and dark gaps separate their faces. The central edges stay crisp while the sides soften into black.

## Implementation

Work in rotated texture coordinates. Repeat long strips using the distance across each strip to form a narrow dark joint, a bright bevel and a broad face. Sample a shared high-contrast reflection gradient along the strips. Offset its phase per strip to create staggered highlights that still read as one light source. Add fine grain inside the faces. Blend a blurred copy into the outside thirds and fade the entire surface with an elliptical mask.

## Brand and content controls

Set pitch, joint width, reflection stops, slant, edge blur and focus center. Keep the brightest band away from supplied text bounds.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

A precision audio brand uses eleven dark titanium blades with pale copper glints behind a small amplifier badge.

## Acceptance check

Check for aliasing at fractional device scales and remove grain before it sparkles. Confirm lettering over the fade retains contrast.

## Reference

[Raycast](https://www.raycast.com/pro)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Raycast · Schalter

Light the exploded command key across brushed fins. A scroll changes the angle of the cap separately from the reflected light.

Follow the top edge of the key with angle, set pitch to separate the fins, then vary focus and lightY. Place the moving object on top as a separate layer so its position stays independent of the light.

The close-up of the key and its switch can move at different speeds over this brushed surface. Their silhouettes remain distinct on both light and dark portions.

### Taste · Glanz

Catch reflected light across a set of beveled metal strips. Control their spacing independently of the light.

Set the strip spacing with pitch. Adjust joint for reflected seams and lightY for the height of the brightest point. Compose the diagonal at the narrowest width first, then tune the highlight with focus and blur.

Compare a reflection on hard material to the same hue in diffuse light.
