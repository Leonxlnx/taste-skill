---
name: radial-name-index-with-a-central-image
description: "Build an independent gallery using radial name index with a central image. Place labels between an inner and outer radius using measured glyph widths."
---

# Radial name index with a central image

## Use the working template

A color index of natural forms and materials. The current word crosses two fields of color, changing ink exactly where the exposed print begins.

Change the number of subjects, radius, caption size, starting angle and automatic turn. Add your own index of names and images. For a sequence of dates, choose Instrument and position the reading window in the gap between the two ends of the scale.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Hover, tap or drag around the perimeter. Enable Turn for an index that rotates to the pointer angle on selection. Hover tracking is disabled while turning.
- Use compact subject names for the outside ring. Longer labels are fitted into the width available on each spoke.
- Match the outside labels with labelWeight and activeWeight. Switch off showCenterLabel for an unobstructed specimen. Mount a nearby heading that listens for dial:change on the host. Dispatch dial:seek to the same host with detail.index (zero-based) to synchronize the dial with a schedule or thumbnails.
- Choose Instrument to fit short names or dates around an open arc. Set angle to 148 and arc to 244 to put the caption below. Items accept caption, x and y crop focus from zero to one and scale from 1 to 5. Use three to twelve items for legible labels. Leave hover and wrap off for a chronology.
- Set ink and colors[1] against dialColor. colors[0] is the hand. Set rim, warning, reflection and sweep to zero or false for a flat print. The optional initial sweep stops on first and respects reduced motion. The instrument layout keeps the scale still and moves the pointer.
- The radial index comes from [Superlocal Design Festival](https://www.awwwards.com/sites/superlocal-design-festival-25). The short arc borrows the major and minor divisions from [Porsche instruments](https://newsroom.porsche.com/it_CH/2026/history/porsche-icon-christophorus-417-tachometer-41707.html).
- The index can frame landscape or portrait artwork with printAspect. Dispatch dial:proof on the mount point with a zero-based index and a local canvas in detail. Send canvas:null to restore the file.

## What to preserve

Short names form a ring of fine radial lines around a small square photograph. One name darkens while its image and larger title appear at the center. The left half reverses its lettering direction to keep the entries upright.

## Implementation

Place labels between an inner and outer radius using measured glyph widths. Rotate them along spokes and flip those on the far half of the circle. Make each gap between spokes part of a larger hit area. Resolve a pointer angle to the corresponding sector and keep the selected label and central image in sync. Overprint the center title in two tones using the square as a clipping boundary.

## Brand and content controls

Accept records, thumbnails, title, typeface, start angle, radius range, image size, active color and selection callback. Split very large lists into pages.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Present the contributors to a photography book around one changing detail from their work.

## Acceptance check

Verify correct reading at both vertical axes and traversal through the wrap point. On narrow screens retain the square and reveal the selected names in a straight list.

## Reference

[Superlocal Design Festival 25](https://superlocaldesign.com/) · [Awwwards](https://www.awwwards.com/sites/superlocal-design-festival-25) · [Recording](https://www.awwwards.com/inspiration/circular-line-up-superlocal-design-festival-25) · Site of the Day · Dec 28, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Formtag · Übungsrad

Choose a letter setting or one of the other ten exercises. The clock, named print and calendar all use the same choice.

Arrange items in pairs and change one decision per pair. Set printAspect for the paper and adjust activeWeight and faceSize for the longest label. Supply the actual drawing with dial:proof. Read dial:change to update a separate timetable.

Let the artwork in the hub explain how one exercise differs from the next.

### Elfer · Baujahre

Select a year on the short graduated scale. The photographs, model and the connected chronology change to match.

For each entry supply name, caption, src, crop x and y, and scale. Set layout to Instrument, angle to the starting degree and arc to the available span. Tune divisions, warning, dialColor, faceSize and inner. Keep the date legible on a phone. Subscribe to dial:change and send dial:seek to select a year from the page.

Use a partial dial when the collection has a small and meaningful sequence. Give long names to the caption and reserve the tick labels for short values.
