---
name: luminous-portrait-emblems-with-foreground-details
description: "Build an independent artwork using luminous portrait emblems with foreground details. Collect a transparent subject cutout, a distinctive outline derived from a relevant motif and one supporting object for each entry."
---

# Luminous portrait emblems with foreground details

## Use the working template

Three fashion portraits sit in a pool of colored light with a botanical contour behind each subject. A small emblem and a real photographic swatch complete the composition.

Move horizontally across the image, tap a position or use the arrow keys to select a portrait. Each portrait carries its own light, motif, print and framing.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Transparent cutouts work directly. The supplied opaque photos include hand-traced silhouettes in their own reference coordinates. Clear the trace when replacing a photo or provide an alpha mask of the same aspect ratio.
- Use the subject center and top to fit a new silhouette. Set the face boundary in board coordinates. The print stays below this line.
- The outline comes from the alpha channel of the motif. Prefer a simple closed mark with ample space around the neck. Use a related photo for the foreground detail.

## What to preserve

A photographed person overlaps a thin glowing outline and a local pool of color. One small emblem sits behind the figure, while a compact detail sits above part of the torso. Other examples switch the silhouette and accent together.

## Implementation

Collect a transparent subject cutout, a distinctive outline derived from a relevant motif and one supporting object for each entry. Measure the subject’s visual center and reserve a face-safe rectangle. Scale the line drawing to peek out on at least two sides. Cast a diffuse version of the same outline onto the dark stage, composite the subject, then overlap a meaningful foreground detail outside the face region. Tint a narrow edge of the subject with the local light. Reuse this depth order for every entry.

## Brand and content controls

Expose media layers, focal frame, outline path, emitter tint, light spread, face-safe area, foreground anchor and name styles.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Build a theatre cast series from approved portraits, stage prop silhouettes and individual costume details under a shared lighting rig.

## Acceptance check

Inspect the alpha edges against both dark and midtone surfaces. Check long hair, clipped arms, tall subjects, missing cutouts and reduced-width layouts.

## Reference

[Spotify for Artists](https://artists.spotify.com/home)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
