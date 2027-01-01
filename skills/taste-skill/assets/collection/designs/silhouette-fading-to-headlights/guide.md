---
name: silhouette-fading-to-headlights
description: "Build an independent effect using silhouette fading to headlights. Use a symmetrical low-key photograph with a native black surround."
---

# Silhouette fading to headlights

## Use the working template

The brightest details are isolated from a dark automotive photograph. As the body leaves the light, a pair of focus regions keeps the lamps legible. The same treatment works on instruments or an illuminated facade.

Sweep through the reveal and adjust light intensity vertically. Replace the image, add or reposition light regions and tune the lift, cutoff, glow radius and exposure.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The light coordinates are fractions of the uncropped source photo. Increase radius if a bulb appears to switch off too soon.
- Use a photograph on a black ground. The template isolates highlights and has no built-in car shapes.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.

## What to preserve

A front view emerges from near-black with thin highlights across its roof and bright paired lamps. The initial scroll lifts the subject. Its position then holds as the body darkens behind the next content, leaving the lights legible longest.

## Implementation

Use a symmetrical low-key photograph with a native black surround. Split out the strongest highlights using a feathered luminance threshold. Map early scroll progress to a modest upward translation of the entire image group, then hold the group in place. During the second interval, ease the base image toward black faster than the highlight pass. Keep later content on its own plane with independent contrast.

## Brand and content controls

Offer separate lift distance, stop point, shadow curve and final highlight intensity. Let an author paint a manual light mask on reflective products.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

A sound studio can fade a mixing console until only its twin amber meters remain.

## Acceptance check

Scrub backward through the handoff and check that highlights never detach from the body. Reduced motion should show the dimmed composite immediately.

## Reference

[Polestar](https://www.polestar.com/us/polestar-4-models/polestar-4-coupe/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Kipp 40 · Streuscheibe

A warm reflection crosses the opal surface inside the lit shade. The exposure rests on the full diffuser.

Align three light zones inside the rim and drive image:seek over a short distance. Preserve the dark silhouette against the backdrop.

The viewer can see where the light comes from without a cutaway or exposure controls.

### Drehwerk · Kipp 40

Im Dunkeln zeichnet sich die helle Unterseite des Schirms ab. Der Schnitt auf den Schreibtisch zeigt, wie das Licht dem geneigten Schirm bis zum Buch folgt.

Lege die beiden Lichtpunkte auf Schirm und Fuß. Führe erst das Licht auf der Nahaufnahme hoch. Schneide anschließend auf die drei gerenderten Stellungen der Tischlampe. Der Kamerastand auf dem Tisch bleibt gleich.

Wer den Schirm selbst neigt, behält die gewählte Stellung beim Scrollen. Auch bei reduzierter Bewegung bleiben alle drei Ansichten aufrufbar.

### Falcon 9 · Andocken

The shape of the approaching Dragon resolves from the highlights on the docking ring.

Register two light zones with a dark photograph and vary image:seek from x 0.85 to 0.40 as the caption comes into view. Rest on the complete, legible craft.

The light separates the capsule’s opening from the dark area around it.

### Elfer · Vierpunktlicht

Direct the light onto the four bright points of a 991 Turbo S as the three lenses come into view.

Center a small lights radius on the real lens group in the photograph. Set cutoff just below the glass highlights, then lift, glow and blur for one pass. Use the horizontal coordinate of image:seek to move the light.

Draw attention to the actual lamp housing in the third photo without overlaying a second graphic.

### Nazaré · Der rote Turm

The beacon on the fort appears out of dark water before the surrounding surge comes into view.

Use a small image for the lamp mask and register the full photograph underneath it. Place a lights entry with x, y and radius. Align scale, focusX and focusY. Set gain, cutoff, blur, glow and colors. Decrease x with image:seek and blend back to the full photograph.

Keep the small fixed light identifiable as the white water fills the coast.
