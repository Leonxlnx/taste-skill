---
name: kaleidoscope-made-from-photographic-cutouts
description: "Build an independent artwork using kaleidoscope made from photographic cutouts. Use one isolated subject with two annotated join points and a second detail crop."
---

# Kaleidoscope made from photographic cutouts

## Use the working template

A stage photograph supplies the connected dancers and a second cut of a pointe shoe. The distance between two marked wrists sets the outer radius. A second rotation turns the shoe fragments into a small rosette.

Move horizontally to turn both layers at different rates. Adjust the join points, radial count, reflection and inner crop. Zero speed preserves the starting angle until the pointer or arrow keys move.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply a transparent figure and clear Profile. Mark two contacts in the tightly cropped image, in fractions of width and height. The left contact rotates onto the previous right contact.
- Choose an even count for mirrored pairs. Increasing the count gives the legs more radial space. Keep the two contacts apart and let the feet point toward the center in the upright source.
- Use a single isolated detail for the inner print. Make the inner pieces just long enough to cross the shoe seam. The central opening clips only the inward tips.

## What to preserve

Repeated cutout figures meet hand to hand around a ring. Inside them, another repeated fragment creates a small flower of positive and negative space. The outside arms and inner pattern shift against each other.

## Implementation

Use one isolated subject with two annotated join points and a second detail crop. Rotate copies around a center at equal angles. Compute the radius from the distance between the join points and align each pair to neighboring vertices. Alternate mirrored copies when the pose needs it. Make an inner ring from a smaller detail with its own rotation ratio. Clip joins only on the inside.

## Brand and content controls

Expose subject, join anchors, inner detail, even copy count for reflected pairs, scale, angular offset, layer order, paper and rotation progress. Keep limbs and important shapes intact.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Connect ceramic cup handles into a round silhouette with a second pattern formed from the glaze details on their bases.

## Acceptance check

Inspect the contact point at the closing seam. Verify an intentional static pose at zero motion and cap the number of copies on small devices.

## Reference

[Vazzi](https://vazzi.fun/) · [Awwwards](https://www.awwwards.com/sites/vazzi) · [Recording](https://www.awwwards.com/inspiration/kaleidoscope-scroll-effect-vazzi) · Site of the Day · Nov 11, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### stielgut · Cut flower stamp

Two botanical cutouts form the outside ring and the smaller central print.

Start with two different flower silhouettes on transparent backgrounds. Set the horizontal contact points just inside the petals. Move them closer if the flowers sit apart.

Keep the print angle and speed fixed to save the exact stamp on both the A6 card and the wrapping paper. Use two flower silhouettes or one repeated variety for a single-flower bunch.
