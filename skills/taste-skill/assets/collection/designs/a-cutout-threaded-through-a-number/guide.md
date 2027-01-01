---
name: a-cutout-threaded-through-a-number
description: "Build an independent artwork using a cutout threaded through a number. Shape a short number or word as a single text run."
---

# A cutout threaded through a number

## Use the working template

A split ring and a screw gate weave through an edition number. One aligned photograph changes depth where its metal crosses the printed figures. Small contact shadows land only on the receiving material.

Move horizontally or use the arrow keys to roll the clasp. Move vertically to adjust the crossing. Change the number, choose the entry and exit glyphs and edit the mask to thread another cutout.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Count from one when choosing entry and exit glyphs. The pair sets the span and center. Use the horizontal and vertical offsets to place the object across strong strokes.
- Draw the front mask as a closed path in a 100 by 100 square aligned to the original photograph. Enclose the parts that should come forward. Crossings assigns each connected patch of overlap to one side to avoid visible joins.
- After a type or photograph change, inspect the counters at both sizes. If the mask misses a stroke, the complete object comes forward. Use Exact mask to take control of individual bends.
- With photoFill enabled, use a full photograph and trace the foreground in frontMask using the same normalized 100 by 100 coordinate system. Set frontY to the highest important edge as a fraction of image height. The baseline follows this edge at different crop sizes. Negative overlap leaves a visible gap. Large, intricate foregrounds need little overlap.
- Use photoX and photoY to position the cover crop. Follow moves the title behind the fixed silhouette, without displacing the photograph itself. Keep a live text alternative and a static image on the page. A reading order never depends on the canvas.
- For a cue from a parent timeline, turn Follow off and dispatch image:seek on the mount with detail {x:0.5,y:0.5}. Each axis accepts a normalized position from 0 to 1. Send null to restore the default.
- For a high crest in photoFill, a large travel allows a name to rise from behind the foreground. Match image:seek detail.y to the title’s physical baseline and settle on a readable overlap at rest.

## What to preserve

A red, tangled object crosses the middle of three very dark figures on a lime field. One curved end disappears behind a stem on the left. The body and a second hook pass in front of other strokes.

## Implementation

Shape a short number or word as a single text run. Fit the transparent subject to a chosen pair of glyphs using their ink bounds. Render a complete cutout below the text, then a second, pixel-aligned copy above it. Clip the front copy at natural bends in the subject, placing the joins inside the opaque glyph strokes. Add contact shadow only at the crossings.

## Brand and content controls

Expose text, face, tracking, cutout image, front mask, entry and exit glyphs, object angle, scale and background.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Thread a woven strap from a climbing pack through the edition number on an outdoor catalog.

## Acceptance check

Try two widths and a substituted typeface. When strokes no longer intersect the paths, switch to a clean foreground overlap.

## Reference

[Wise](https://wise.design/404)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Wolken · Vor der Sonne

Name rising from the photographed edge of the Tuntorp cloud.

Use a contrasting edge in a real photograph. Trace the part to keep in front in the original 0–100 image space. Match frontY to its highest point and change photoX on a narrow phone so the edge still sits over the right letters. Drive the baseline with image:seek and stop at 0.5.

The silhouette becomes the bottom of the name on the web and the starting point for the three-stroke signature in print.

### Satzball · Roster size

The slot count sits around a real paddle.

Use a clean transparent cutout. The handle sits over one digit and the rubber runs behind the second.

Derive two digits from the entry list, center them across the figure and move the handle on scroll. Print the names beside the count.
