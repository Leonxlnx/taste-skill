---
name: perforated-pin-relief
description: "Build an independent artwork using perforated pin relief. Extrude a thick silhouette and inset its front boundary by at least one lattice pitch."
---

# Perforated pin relief

## Use the working template

A reusable pin board samples a real signed distance field from the chosen monogram. Pin lengths taper at its edge, and each cast shadow shares the same light source.

Choose a single glyph or a transparent drawing. Sweep across the relief to push in the pins and reveal their empty sockets. Tune spacing, bevel size, extension and the housing profile.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- A very bold mark gives the clearest shape. Keep at least two extended pins across the narrowest solid stroke.
- Set Mode to Text for editable letters. In Image mode choose Alpha for transparent logos, Dark for dark marks on white or Light for reversed marks. Tune the threshold to keep counters open.

## What to preserve

A bright green sculptural edge curves through the foreground. Regular rows of dark holes follow its planar face. Groups of cylindrical pegs project out by differing amounts, with bright round tips and dense short shadows.

## Implementation

Extrude a thick silhouette and inset its front boundary by at least one lattice pitch. Generate a square grid inside that offset mask. Instance recessed dark circles in every valid cell and slimmer cylinders in selected holes, all parallel to the face normal. Sample a grayscale brand drawing to determine which pegs extend and by how far. Give each end a small bevel, then illuminate across the plane so the extensions cast long transverse marks.

## Brand and content controls

Accept an outer SVG path, relief map, pitch, maximum extension, base pigment and viewing angle. Recompute the grid for narrow necks and leave the perimeter solid.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

A wave festival renders a cobalt breaker with a relief derived from the venue skyline.

## Acceptance check

Check the face obliquely and head-on. The drawing should survive both views, with clear holes at zero height and no stray pins outside the border.

## Reference

[Figma](https://www.figma.com/de-de/blog/the-visual-identity-behind-config-2026/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
