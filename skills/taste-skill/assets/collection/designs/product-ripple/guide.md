---
name: product-ripple
description: "Build an interactive relief wave around the silhouette of a supplied product. Replace the backdrop, scrub the pulse and export a still."
---

# Product ripple

## Use the working template

A relief wave travels outward from a product’s visible edges. Transparent padding disappears. A cast shadow and a narrow contact rim keep the cutout seated on the surface as the wave passes.

Tap the product or press Space to send a pulse across the surface. Drag horizontally or use the arrow keys to inspect a point in the cycle. Home returns to the first crest.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an image with transparency and no baked shadow. The silhouette determines the ridges, including the edges of open spaces. Set Media for a second image behind the wave.
- Adjust the product size and rotation independently of the ridge spacing. Set center X and Y to frame an off-center composition.
- The swatches tint the slope, the crest and the contact shadow. Set Phase for a still. Speed controls continuous playback.

## What to preserve

The product stays in place. A fine contact edge and a soft cast shadow connect it to the surface. Rounded crests grow from the actual silhouette, including open spaces in a handle or frame. Keep the highest contrast close to the product and let it taper into the background.

## Implementation

Read the cutout’s alpha to remove transparent padding. Fit the rotated visible bounds, draw the product once and measure the shortest distance from every surface pixel to its silhouette. Smooth the distance field slightly before differentiating it for the direction of the slope. Cache distance, orientation, textured ground and the product layer.

Animate a rounded profile along the distance axis. Cast a shadow in the direction opposite the light and keep the photograph outside the grading pass. Preserve the wave position during resize. Stop after a single pulse when `speed` is zero. Respect reduced motion by showing a second stationary phase when activated. Call the disposer on unmount.

## Brand and content controls

Set `image` to a cutout with transparency. An opaque photo produces a rectangular boundary. Adjust `threshold` for semitransparent glass and fine hardware. Set `label` to identify the product. Position it with `centerX` and `centerY` from zero to one. Adjust `imageScale` and `rotation` without changing the spacing of the wave.

Use `paper` for a solid ground or supply a second photo in `media`. Adjust its crop with `backdropX` and `backdropY` and mix it with the ground through `backdropOpacity`. Set `step` as a fraction of the shorter side, then multiply that spacing with `scale`. Adjust `count`, `depth`, `softness` and `fade` together. Set `angle` in clockwise degrees from the right and match the product lighting. Adjust `contact` independently of the moving wave.

Set `phase` between zero and one for the exported frame. Use `duration` in seconds for a tap and `speed` for continuous movement. A manual seek pauses continuous playback. Escape restores the original position and playback mode. Set `interactive` to false for an illustration driven by the host. Dispatch `rippleset` on the mount root with `{ phase: 0.35 }` to seek or `{ play: true }` to send a pulse. Read `phase` and `playing` on the bubbling `ripplechange` event at each seek, start and stop.

## Example adaptation

Show a camera on an acoustic mat and send one wave when a visitor plays a shutter sample. Swap in a carabiner to see the same surface follow its open loops. The included cutout is a Studio render of [Camera 01](https://polyhaven.com/a/Camera_01) by Rajil Jose Macatangay via Poly Haven, CC0.

## Acceptance check

Compare a product with open spaces to one with a broad face at 320 pixels. Confirm the ridges meet the visible edge and that the product itself keeps its color through a complete pulse. Test a portrait crop, an off-center composition, light and dark brand settings, keyboard controls and reduced motion.

## Reference

[Apple AirTag](https://www.apple.com/airtag/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Zisch · Eisform

A soft impression of the raised twin ribs repeats in the background of each ingredient sheet.

Supply an isolated cutout, choose the centre for the available space and send rippleset with play:true once as the recipe enters.

The impression is derived from each actual fruit bar. The ingredient slip covers the quiet side.

### Raycast · App-Symbol

Trace the profile of the unmodified Raycast app icon. A shallow relief travels out from the icon as the printed sheet settles.

Supply a transparent, well-defined icon, choose threshold for its silhouette and set a low step count. Move the centre to leave space for the document. Use your own app artwork when adapting this example.

The contact shadow and five shallow contours carry the app symbol into the last section. The Raycast symbol is credited separately and is specific to this demonstration.
