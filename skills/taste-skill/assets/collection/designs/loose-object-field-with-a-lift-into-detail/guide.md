---
name: loose-object-field-with-a-lift-into-detail
description: "Build an independent gallery using loose object field with a lift into detail. Give cutouts an optical center, physical diameter and contact shadow."
---

# Loose object field with a lift into detail

## Use the working template

Nine hand-painted Iznik dishes share a field with individually placed circular crops. Opening one moves its real texture from the scattered arrangement onto a contrasting sample sheet.

Set physical sizes and framing per object. Vary spacing, rotation and seed, or replace the dishes with transparent cutouts.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Tap an object or press Enter to lift it out. Select it again or press Escape to return it to its original position.
- Set radius to zero for free cutouts. For round crops give x and y as fractions of the original photo and radius as a fraction of its width.
- Choose fontWeight for the item name. Use field:seek with a zero-based detail.index to select an item from outside the canvas. Listen to field:change for the current index and name.
- Set clearWidth and clearHeight together to reserve a centered rectangle. Values are fractions of the frame. Measure real text after fonts load and send field:reserve with detail {width, height} as fractions on resize. Keep important copy in HTML. Pass open in field:seek to show or dismiss a detail pane. Mirror the open value from field:change.
- When every item has to stay available after opening, set gather to true. Unselected samples move into the remaining width, or below the enlargement on small screens. With more than three remaining samples check tap size at the smallest planned width.

## What to preserve

Bowls, plates and slim trays are scattered across a pale field at different scales. Choosing a pink dish opens an enlarged view to the left, while neighboring objects remain visible at their earlier scale on the right.

## Implementation

Give cutouts an optical center, physical diameter and contact shadow. Relax overlaps in a seeded layout with a few edges cropped. Reserve the exact clicked world position, then carry that cutout into a detail pane with a measured transform. Keep the remaining field stationary behind the pane. Return the object to its saved location on dismissal.

## Brand and content controls

Accept cutout images, dimensions, optional colorways, grain closeups, field density, scale range, detail width and active item. Interpret drag independently from selection.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Display a maker's family of watch faces and select a dial to inspect the enamel and available straps.

## Local object photographs

Reuse the same files for the opening object, selector and print. Crop transparent objects once, then set the centre, scale and radius on each item. For a common object library you may pass `resolveImage(src)` to return an already decoded image or canvas with `naturalWidth` and `naturalHeight`. Unknown paths still load normally. Test the first arrival with an empty browser cache and an anchor link directly into the spread. Make the printed copy eager even when its on-screen thumbnail is lazy.

## Acceptance check

Check extreme aspect ratios and selection near an edge. Provide an ordered keyboard index, Escape dismissal and focus return.

## Reference

[Palmer](https://www.palmer-dinnerware.com/) · [Awwwards](https://www.awwwards.com/sites/palmer) · [Recording](https://www.awwwards.com/inspiration/homepage-canvas-palmer) · Site of the Day · Jul 30, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Saum · Vier Gedecke

Sechzehn Stücke schaffen Platz für vier Vorschläge. Jeder Teller, jede Schale und jeder Becher erscheint in allen vier Glasuren.

Lege die vier Größen und Farben in genau derselben Reihenfolge an wie in der Auswahl. Die transparenten Ränder der Renderings liegen außerhalb des sichtbaren Kreises.

Lass die freie Fläche mit der Überschrift wachsen. Auf dem Telefon schieben sich die Stücke weiter an den äußeren Rand.

### Kipp 40 · Materialproben

Four circular details gather alongside one larger sample. Picking another detail rearranges the remaining three.

Use four lit views per finish. Set the crop to the pivot, textured knob, cable braid and lower edge of the shade. Keep field:change linked to the four part names.

Every sample stays available while a single part is being examined.
