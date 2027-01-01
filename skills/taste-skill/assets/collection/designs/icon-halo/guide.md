---
name: icon-halo
description: Build a dense illustrated ring around a luminous, brand-shaped opening. Use when a product has one clear silhouette and a family of small pictorial assets.
---

# Icon particle halo

## Source the image family

Ask what the emblem gathers together. Choose a recognizable mark that still reads when filled with a very busy texture. A whale and its underwater habitat, a mountain and its wildlife, or a favorite instrument and its tools form natural sets. Secure one transparent silhouette and 8–18 complementary transparent illustrations with a similar point of view and light direction. The supplied reef uses the 3D collection in [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) under the [MIT license](https://github.com/microsoft/fluentui-emoji/blob/main/LICENSE). Preserve the source credits with those files.

Inspect the silhouettes on light and dark backgrounds. Trim large transparent margins. Very long, thin silhouettes need more negative space around their tips. Use `preserveColor` for artwork that must stay intact. A logo with multiple internal elements needs an approved one-color mask or the intact version.

## Build in radial coordinates

1. Set a square working area from the smaller host dimension. Use half its size as the unit radius. Center a pale `#f4fffe` aperture of radius 0.355 against `#030511`. Extend a sea-glass bloom in `#5feefa` behind the inner edge. Fade it into deep `#0c1548` before the perimeter.
2. Populate a back ring using increments of the golden angle, about 2.4 radians. Vary bearing and source index deterministically. Keep source proportions, orient the images outward, and reverse a few facing directions for variety. Calculate particle diameter from the square root of available area per item. The sample uses 285 outer particles.
3. Add a smaller foreground population with enlarged motifs and short, soft occlusion shadows. Vary distance from the center enough to break up the outer edge. Keep the inner opening clear by reserving the aperture plus part of each icon radius. Cast a single radial wash over the assembled layer to tie unrelated hues to the same light source.
4. Compose a separate tight mosaic about ten stamps across. Darken that texture with `#172566` and clip it to the supplied mark using the alpha channel and `destination-in`. Aim for about four fifths of the opening. The center must read from across the room.
5. Keep the central cutout and illumination still when turning the ring. Cache the fully composited ring in one transparent canvas and rotate that plane. Use angular deltas wrapped with atan2 so a drag across the left meridian stays smooth.

## Implement and tune

Load `style.css`, import `mount` from `index.mjs`, and begin with the adjacent `example.json`. Provide resolved URLs in `silhouette` and `icons`. A 690 × 660 container works for the sample. Call `const dispose = mount(host, options)` and dispose before changing inputs.

Use `seed` for repeatable arrangements, `count` for density, `scale` for the overall diameter, and `iconSize` and `scatter` for overlap. Set `aperture` before `markSize`. Tune `depth` with six-digit hex `background`, `center`, `shadow`, `bloom` and `core`. `orientation` and `turn` use degrees and degrees per second. Start with `turn` at zero and use `coast` for damping after release. Switch `interactive` off for passive decorative use.

## Test

Check for holes through the outer belt, tangent collisions against the mark and accidental upside-down text. Verify the smallest usable version at 390 px, test reduced motion, turn the ring with the keyboard, and release a fast drag. Try a short icon list, square artwork with `preserveColor`, a replacement silhouette and a different seed. Dispose as images load, then mount again and verify the original ring remains reproducible.

## Reference

[GitHub](https://github.com/) · Illustrated ring surrounding a cutout · [Mobbin section](https://mobbin.com/sites/sections/7da53fe8-689e-4b16-9a19-7cc33ad07419)

Tiny illustrations crowd the outside of a luminous cutout, with more artwork inside the silhouette. A reef of sea creatures surrounds a whale. Drag or use the arrow keys to rotate the reef while the center holds still.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Station Ident

Studio equipment turns around a fixed lightning bolt for a radio station ident.

The bolt from the cart keyboard doubles as the station mark. Parchment light behind the cutout fades to amber across the closest mixers, leaving the outer consoles in shadow.

Use a transparent outline and leave preserveColor off to fill it with miniature equipment. Choose compact three-quarter views for the ring. Keep scatter near 0.3 to align the faders with the center and test the bolt at 390 pixels.

### Orchard Sensors

Three sensor symbols nest among ripening lemons around a fixed branch.

A lemon branch stays upright as the canopy turns. The pixel sun, camera and cloud carry over the three inputs from the orchard forecast. The orange glow separates their outlines from the leaves.

Replace the sun in slot 3, the cloud in slot 10 and the camera in slot 24. Keep the list length, seed, count, scatter and orientation fixed to hold their starting positions. Leave preserveColor on for the central branch and check for a gap below its stem at 390 pixels.
