---
name: wireframe-to-material-reveal
description: "Build an independent effect using wireframe to material reveal. Prepare two registered passes of a single scene."
---

# Wireframe to material reveal

## Use the working template

A staircase changes from an architectural line study to a finished photograph through a staggered granular edge. The template can extract edges directly or use a matching CAD export.

Scrub the reveal with the pointer or arrow keys. Tune the outline detail, block count and the spread of the transition. Add wireImage for an authored drawing.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The initial contour map uses a luminance gradient, not a reconstruction of architectural geometry. Supply a matching hidden-line render for that use.
- Keep the two files at identical proportions. Lower cutoff for subtle railings and raise it to suppress brick or textile textures.
- An optional material:seek event on the mount point takes detail.fraction from 0 to 1. Do not animate speed if the page should hold an exact fraction. Set returnHome to false while comparing surfaces. Local pointer or keyboard actions emit material:change with detail.fraction for adjacent controls or readouts. External seeks never echo.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.

## What to preserve

Fine white outlines trace an interior staircase and its rails on a black field. Bands of gray square fragments cross the line drawing. A later view shows wood paneling, lamps, dark steps and a luminous cabinet in the same room.

## Implementation

Prepare two registered passes of a single scene. In one, render a black depth prepass followed by white silhouettes and crease edges. In the other, retain the finished materials and lighting. Cross the model with a broad reveal field. Quantize its boundary to squares and offset their thresholds with seeded noise so clusters resolve just ahead of the main transition. Sample both passes from one camera, updating them together.

## Brand and content controls

Expose edge angle threshold, reveal axis, fragment size, reveal duration and focal center. For photographs, provide a precisely aligned architectural tracing.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Turn linework of a bicycle frame into a fully lit matte-green prototype, starting at its crank.

## Acceptance check

Test registration at intermediate progress and at both crop extremes. Supply static endpoint controls with reduced motion.

## Reference

[basement studio](https://basement.studio/) · [Awwwards](https://www.awwwards.com/sites/basement-studio-3) · Site of the Day · Apr 25, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Drehwerk · Aluminium

Aus den Linien des Modells wird Lochblech. Unter dem Radio zeigt eine Nahaufnahme, wie sich das Licht an den Kanten des Gitters bricht.

Rendere Drahtmodell und Oberfläche mit identischer Kamera. Nutze das Alpha des fertigen Gehäuses als äußere Maske. Schiebe eine schmale, leicht geneigte Kante durch beide Aufnahmen und gib ihre Position an T057 weiter.

Lass im Standbild beide Materialzustände sichtbar. Die Nahaufnahme lässt sich unabhängig vom Stand der Bewegung direkt für das Briefing vormerken.

### Saum · Im Profil

Aus der Zeichnung der Tellerränder wird das fertige Gedeck. Die Schalen bleiben auf dem Stapel stehen.

Verwende die gleiche Kamera für die Kontur und das Material. Hier liefert die Aufnahme der gestapelten Stücke beide Ansichten.

Führe die Bildkante beim Scrollen von rechts nach links. Sobald alles sichtbar ist, bleibt der Blick auf die Glasur frei.

### Takt · Maßzeichnung

A scale drawing of the selected key layout turns into an exactly aligned top view.

Render the wire layer with the same orthographic width and origin as the photo. The included blank can be replaced by a measured plan.

The etched alignment connects the 318 mm width to the physical footprint on the two A4 sheets.

### Falcon 9 · Im Hafen

Edge detection traces actual joints, cables and marks in the five-shot harbour composite before it resolves to colour.

Keep the image aspect ratio on the page. Set follow to false and drive image:seek from x 0 to 1. Put the photographer’s name and licence next to the plate.

The geometry comes from Michael Seeley’s photograph. The full original is always available in the archive.

### Elfer · Heckschriftzug

Develop the outlines of the rear badge into a close view of the gold numerals.

Use an image with isolated highlights. Place focusX and focusY on the actual badge and set the colors to its brighter and darker materials. Change columns and cutoff to preserve its outline. The page drives image:seek on entry.

Develop the small original badge from a pattern into a readable second photograph.
