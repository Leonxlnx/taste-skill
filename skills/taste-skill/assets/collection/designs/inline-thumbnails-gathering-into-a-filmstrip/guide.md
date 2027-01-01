---
name: inline-thumbnails-gathering-into-a-filmstrip
description: "Build an independent effect using inline thumbnails gathering into a filmstrip. Use actual inline boxes in the sentence and an independent destination grid in a shared container."
---

# Inline thumbnails gathering into a filmstrip

## Use the working template

A short line of photographic notes on each row folds into one contact strip. The moving images keep their identity throughout and are positioned by the measured words on either side.

Scrub the handoff, set type and pacing, or add a line with its own image. Control the gutter, film height, final crop and rise of each print.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each row contains two editable phrases and a single picture. Use a short first phrase to keep the image near the start of the row.
- Choose three to six lines. The sentence is remeasured after font load and on resize.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.

## What to preserve

Small media squares sit inside consecutive lines of a centered sentence. The same images then travel into a wide dark strip while the sentence disappears, each arriving in turn.

## Implementation

Use actual inline boxes in the sentence and an independent destination grid in a shared container. Measure both sets after fonts and images settle. Transfer the visible images into a temporary overlay and interpolate position, side length and corner radius. Fade the surrounding words once the images begin leaving. Restore normal elements after the final frame.

## Brand and content controls

Provide editable text fragments, accessible media labels, sequence, gap, target strip shape and easing. Let the sentence wrap freely and measure again if its container changes. Keep each token keyed through reordering.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Gather five ceramic finish samples embedded in a short introduction into a tactile glaze index.

## Acceptance check

Confirm exact alignment at both ends and when reversing midway. Preserve the sentence for screen readers and show the final row without movement when requested.

## Reference

[Butter](https://www.butter.video/) · [Awwwards](https://www.awwwards.com/sites/butter) · [Recording](https://www.awwwards.com/inspiration/timeline-butter) · Site of the Day · Sep 28, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### nachbild · Eigene Fotos

Two inline prints travel from the privacy note to a compact roll.

Use the same images that appear in the album and leave space on both sides of each inline print.

Keep the opening words in the reduced-motion view. Start the strip only as the local import action enters view.

### Drehwerk · Vor dem Dreh

Drei Bildausschnitte lösen sich aus den kurzen Arbeitsanweisungen und bilden einen Streifen über der Liste für die Produktion.

Ordne den Bildern genau die Vorlagen zu, die unten erläutert werden. Die Aufsicht steht für das Maß, das Lochblech für den Glanz und der Regler für eine Bewegung. Behalte diese Reihenfolge im exportierten Text bei.

Lass die vollständigen Angaben als lesbare Liste unter den Bildern stehen. Am Telefon folgen die drei Hinweise untereinander. Die ruhige Ansicht zeigt den fertigen Streifen.

### Night Walk Lab · Filmstreifen

The first five selected photographs leave their titles and assemble in the visitor’s order. Each frame opens its own full view.

Split each title at the first space for before and after. Set the selected originals as items with curve 0.12, stagger 0.265 and railGap 0.031. Dispatch image:seek with the measured travel of the final scene. Align native links with the measured glyph widths, frame dimensions and phase. A four-image example serves the empty sheet.

End the walk with the visitor’s own sequence, including a direct route back to a photograph or the sheet.
