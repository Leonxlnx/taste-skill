---
name: enamel-badge-lineup
description: "Build an accessible lineup of overlapping enamel badges that can feature partner marks, team portraits or initials."
---

# Enamel badge lineup

## Use the working template

A row of overlapping enamel badges presents the people or studios behind a project. A rounded lip catches the light on each badge. The selected piece rises, casts a wider shadow and reveals its credit.

Select a badge by tapping, clicking or using the arrow keys. Home and End reach the first and last credits. Listen for badgechange on the parent to update a related view.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace the marks in items with transparent artwork. Enable portrait to crop a photograph to the entire disc and position it with x and y between 0 and 1.
- With no image, initials take priority over a supplied path. Paths use a 200 by 200 view box centered at zero. Each built-in motif is drawn from geometry.
- Use angle to rotate an individual mark. Light and shine affect the whole enamel surface. Lower overlap to give very wide marks more room.

## What to preserve

The reference uses overlapping pools of light, darker contact shadows and a change of depth to separate figures. Keep the direction of the light consistent. Let a raised piece cast a broader shadow onto the ones behind it.

## Implementation

Treat each credit as one badge. Paint the mark or photograph inside the circular face, then apply the same curved edge and reflected light to the entire surface. Move the artwork, its coating, the shadow and the hit area together. Draw the active piece last once it has risen.

Choose the row count from the available width and height. Leave room for the name and role before sizing the discs. In a second row, reserve space for the centers of the badges above it even when the selected piece rises. Keep each badge reachable by pointer and keyboard in the original list order. Under reduced motion, change the selection immediately and keep the light still.

## Brand and content controls

- Provide one to eight entries in `items`. Set `name` and `detail` to the credit and role. Use `selected` for the starting index, beginning at zero.
- For a logo, set `src` to a transparent image and leave `portrait` off. Use `size` to leave space between the mark and the rolled edge. For a photograph, turn on `portrait` and position the crop with `x` and `y` from 0 to 1.
- With no image, set `initials` for a monogram or leave it blank to use a filled `path`. Use SVG path data centered at zero with coordinates around minus 100 to 100. Paths use even-odd filling. The `motif` setting supplies a built-in sample if those fields are empty.
- Choose `color` and `ink` for each face. Use `angle` to rotate its art in degrees. Set the global `paper` and choose title, role and shadow colors in `colors`. Change `font` and `captionFont` together or independently.
- Adjust `light`, `shine`, `shadow`, `overlap` and `focusLift` as a group. Turn off `follow` for fixed lighting and set `response` to zero for instant selection.
- Listen for the bubbling `badgechange` event on the parent. Its detail includes `index`, `name` and `detail`. Turn off `showCaption` when the parent already displays the credit.

## Example adaptation

For a project team, replace the sample emblems with three portraits and use the caption for names and disciplines. For a studio index, use transparent marks and choose an enamel color for each partner. Keep the same light and a shared scale across both versions.

## Acceptance check

Try three photographs and eight mixed marks at 320 pixels wide. Check that each center can be tapped, tabbing enters the selected badge, and the arrow keys reach the others. Test a long name and a transparent mark. Confirm that the focus ring stays above neighboring pieces and that the active credit is still available when motion is reduced.

## Reference

[Endel](https://endel.io/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Lucky Dip · Dreiergruppen

Three enamel pins select a starter set. Each centers its own real charm and moves ahead of the others on selection.

Keep the three entries aligned with sets in collection.mjs. Change the featured charm index per set, enamel color, rotation, scale and focusLift in mountSets. Retain the radiogroup label and selected index. badgechange selects a set and the campaign pieces follow it.

Compare Picnic, Garden and Honeydew without cycling through an automatic carousel.
