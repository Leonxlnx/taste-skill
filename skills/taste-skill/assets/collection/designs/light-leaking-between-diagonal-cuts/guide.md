---
name: light-leaking-between-diagonal-cuts
description: "Build an independent background using light leaking between diagonal cuts. Rotate pixel coordinates into a cut direction and a cross direction."
---

# Light leaking between diagonal cuts

## Use the working template

Offset diagonal slices scatter an intense red light across a black surface. Fine cobalt lines appear along the cold edges. A separate soft mask can protect central copy.

Set the origin and rotation of the cut pattern. Move the reflection across a chosen number of strips, and vary their size and reach.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Give the first three swatches a warm-to-hot progression. The fourth is a narrow secondary reflection and the fifth a light accent.

## What to preserve

Oblique edges split a red glow into separate strips. The edges are sharp, but the interiors break into fine scattering toward the top and bottom. Faint blue seams extend well past the strongest light.

## Implementation

Rotate pixel coordinates into a cut direction and a cross direction. Inside each band, measure the nearer edge and combine a sloping intensity ramp with an elongated hotspot. Give adjacent strips different centers so the apparent opening alternates. Add a thin secondary reflection only on the opposite edge. Apply grain before the attenuation pass. Hold back the peak behind a measured foreground zone.

## Brand and content controls

Offer angle, band widths, count, displacement, light position, attenuation, two ink colors, grain seed, crop and text-safe region.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Use narrow amber cuts behind a black and white film festival date, with the brightest area extending toward its empty margin.

## Acceptance check

Validate at phone and panoramic widths. Limit brightness behind the foreground and prevent tiny bands from aliasing on low-density displays.

## Reference

[Raycast](https://www.raycast.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Raycast · Lichtnaht

Cut the red Raycast wallpaper on the same diagonal as the supplied mark. Keep the launcher at the bright crossing and the headline on quiet graphite.

Set a charcoal field and three shades of red. Adjust angle to follow the diagonals of the supplied mark, then vary reach and offset. Reduce grain at high magnification. Maintain a dark clearHeight over the field.

The brightest seam leads into the live command. The rest of the light holds the contrast for the initial title and keyboard focus.

### Taste · Schnitt

Let light escape through diagonal cuts. Hold the total width while the number of cuts changes.

Use count and width for the slits. Move centerX and centerY together with the text boundary, then vary angle, reach and attenuation for a sharper or softer beam.

Set a narrow, directional band of light within an otherwise open surface.

### laufwerk · Schlitten

A low orange light crosses eight diagonal cuts behind the first track note.

Set two cuts per pulse. Change the tilt to echo the split eject mark and keep the neutral border wide enough for a title.

During the four bars without a kick, dim the surface with the song clock. At 0:56 restore it on the next beat.
