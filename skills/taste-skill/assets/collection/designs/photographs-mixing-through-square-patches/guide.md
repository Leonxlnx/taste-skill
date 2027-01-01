---
name: photographs-mixing-through-square-patches
description: "Build an independent effect using photographs mixing through square patches. Render the two pictures once at cover size."
---

# Photographs mixing through square patches

## Use the working template

A mountainous landscape splices into an industrial interior. Low-frequency neighborhoods and independent square timing keep the geometry of each photograph intact.

Drag across the join or set the resting transition position. Choose both crops, cluster size, square count, angle, edge softness and seed.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Swap between different scenes of one shoot. Because the crops are independent, a vertical line or a horizon can match across otherwise unrelated frames.
- With follow enabled and speed at zero, dispatch mix:set on the mount element with detail.amount between 0 and 1 to select an exact blend from a button or a range.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.
- Optional for repeated static images, supply a resolveImage(src) callback at mount. Return a ready image element or a prepared canvas with src, naturalWidth and naturalHeight. Return undefined for a normal image load. Keep the function out of JSON.

## What to preserve

An indoor photograph and a landscape take turns filling the frame. During the transition, small square areas hold different parts of the two pictures while the accompanying text scrolls across the change.

## Implementation

Render the two pictures once at cover size. Build a coarse screen-space grid. Assign each cell a reveal threshold using its vertical coordinate plus a low-frequency variation and a little per-cell noise. Crossfade only within a narrow band around its threshold. Sample both pictures at the same screen coordinate so the intermediate patchwork reconstructs each original exactly.

## Brand and content controls

Expose source pair, transition width, seeded variation, direction and cells across the short edge. Give each picture its own focal point. Reserve contrast behind overlaid text.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Let a chair maker switch from a forest trail to timber in the workshop with a 15 by 24 grid and a soft leading edge.

## Acceptance check

Validate forward and reverse scrubbing against both endpoint images. Never recalculate random thresholds during a resize within a breakpoint.

## Reference

[Thibaud Fellay — Portfolio 24'](https://thibaud.film/) · [Awwwards](https://www.awwwards.com/sites/thibaud-fellay-portfolio-24) · [Recording](https://www.awwwards.com/inspiration/about-page-hover-thibaud-fellay-portfolio-24) · Site of the Day · Nov 28, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Gegenzug · Von der Probe auf die Bühne

Follow the same outstretched arm between rehearsal and stage.

Register both photographs on the shoulders. Keep the boundary of small squares close to the line of the red sleeve.

Drive image:seek from the visible part of the photograph. Probe and Bühne jump to the two endpoints. A deliberate choice holds until the picture leaves the viewport.

### Umweg · Gurt und Gewebe

Let the square weave of ripstop lead from the woven label into a close view of the slider.

Match the camera distance and point of focus in both photographs. Keep each label or buckle near the center.

Time the change to the entry of the webbing paragraph. Provide both complete frames in a keyboard-accessible dialog.

### sprung · Druckauflage

The enlarged single print breaks into square patches. They reveal the current full A4 sheet with its actual number of copies and cut marks.

Render the two plates from the same layout state. Keep white stock and the same ink across both. The overlay has exactly the dimensions of the complete page.

Turn off automated motion. Feed the horizontal value of image:seek from native scroll progress. Clear the overlay once the user reaches the original preview canvas.

### Drehwerk · Unter der Taste

Unter der angehobenen Eingabetaste bleibt der rote Schalter an seinem Platz. Die hellen Kappen wechseln um ihn herum zu Graphit.

Verwende für beide Oberflächen dieselbe Brennweite und dieselbe Ausschnittmitte. Lasse kleine quadratische Felder schräg über das Bild wechseln. Beende die Bewegung vor dem Text zum Schalter.

Die dunkle Aufnahme bleibt in Originalauflösung für die Merkliste erhalten. Die Schaltfläche darunter funktioniert auch bei ruhiger Darstellung.
