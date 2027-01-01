---
name: an-action-portrait-with-cut-paper-accents
description: "Build an independent artwork using an action portrait with cut-paper accents. Begin with a licensed isolated figure or an original illustration supplied for the project."
---

# An action portrait with cut-paper accents

## Use the working template

A climber reaches across a field of screw-on holds. A carabiner and a pair of chalked shoes mark the diagonal. The print separates the photograph into colored inks and repeats the braided texture in the paper cutouts.

Move the pointer or use the arrow keys to shift the projected grid, swivel the clip and lift the accents. Change the equipment, contact points, inks and texture or recover the original photograph.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply a transparent full-length photograph, clear Profile and set Finish to Photograph or Poster. The Climbing finish uses color separations tailored to the sample helmet, jacket and harness.
- Position the equipment opposite a shoe, wheel or hand. Place a Hold at each contact and leave its bolt visible. Accent positions are fractions of a 1000 by 1480 print. Their sizes use the print units.
- Choose Hold, Circle, Lightning, Pair or Burst for each cutout. Ink indexes start at zero. Use Dash for a braided repeat, Bolt for a drilled edge and Plain for a solid fill.
- For a cue from a parent timeline, turn Follow off and dispatch image:seek on the mount with detail {x:0.5,y:0.5}. Each axis accepts a normalized position from 0 to 1. Send null to restore the default.

## What to preserve

A brightly drawn skater bends across a sloping grid. The diagonal from a music box to a pair of skates ties the silhouette together. Small geometric marks sit just outside the arms and feet.

## Implementation

Begin with a licensed isolated figure or an original illustration supplied for the project. Build a single diagonal between two recognizable objects the subject uses. Preserve both hands and points of contact. Draw the secondary grid in perspective behind the figure, breaking lines around the face. Echo one texture from the clothing or equipment in the surrounding shapes. Use a dark outline on the large filled areas and a lighter line behind them.

## Brand and content controls

Accept the cutout and mask, two anchor points, grid tilt and density, accent inventory, print texture, stroke treatment, palette and crop. Keep bodies undeformed.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Use a bicycle mechanic raising a wheel, with spoke geometry behind the shoulders and two tool silhouettes extending the motion.

## Acceptance check

Reduce to a small thumbnail. The action and the held object should still be distinguishable when background accents are disabled.

## Reference

[Decathlon Yestalgia](https://decathlonyestalgia.com/) · [Awwwards](https://www.awwwards.com/sites/decathlon-yestalgia) · [Recording](https://www.awwwards.com/inspiration/illustration-decathlon-yestalgia) · Site of the Day · Aug 28, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Satzball · Backhand

A cutout of the team uniform shares its inks with the table of results.

Use a full-body cutout on alpha and disable the extra gear, rope and wall embellishments. The shirt and paddle are already in the picture.

Retain the silhouette of the leading hand. Match the diagonal behind the action to the perspective of a table, then turn the grid by the scroll position.
