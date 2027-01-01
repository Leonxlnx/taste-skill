---
name: painted-map-dissolving-into-paper-at-the-edge
description: "Build an independent artwork using painted map dissolving into paper at the edge. Begin with an original map illustration and at least three registered landmarks."
---

# Painted map dissolving into paper at the edge

## Use the working template

A roadside botanical survey winds between hand-painted vineyards, orchards and farmhouses. Split brush tips, scattered canopies and pale washes dissolve the invented landscape into the paper.

Hover or tap a field mark, or step along the walk with the arrow keys to identify a plant. Select a key entry to jump among sightings with that symbol.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The illustrated walk is fictional. For a real survey supply a calibrated image and set route points in fractions of its width and height. Choose an aspect ratio to match the image.
- Event distances run from zero to one along the curved road. Each event refers to the matching category by its key. A transparent image can replace either built-in sign.
- For an exact brush edge supply a transparent mask with the same crop as the painting. Move the legend into a light corner and check the first and last stops on a narrow phone.

## What to preserve

A road crosses hand-painted farmland. Small colored rings sit on the road and correspond to a short key. Tree canopies, loose specks and faint brushwork break up the outer edge until it disappears into the surrounding paper.

## Implementation

Begin with an original map illustration and at least three registered landmarks. Store an image-space anchor for each event or apply the illustration’s calibrated projection. Build an outer mask using dry-brush alpha textures at two scales and modulate it around the illustration’s actual shapes. Extend scattered details beyond the broad paint edge. Composite the markers last, respecting their anchor points. Place a movable legend in the lightest available corner. Separate marker text from the underlying paint.

## Brand and content controls

Allow a base painting, transparent edge masks, paper color, landmark positions, categories, icon sets, display bounds, label priority, legend and focus state.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Locate listening stations on a commissioned watercolor of a riverside walk. Use matching marks on a printed route key and draw the bank into the paper edge.

## Acceptance check

On zoom and resize verify that marks stay on their corresponding features. Provide a text list and avoid implying geographic accuracy for a decorative illustration.

## Reference

[Felt](https://felt.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
