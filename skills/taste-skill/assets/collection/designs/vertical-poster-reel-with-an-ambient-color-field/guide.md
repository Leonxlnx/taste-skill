---
name: vertical-poster-reel-with-an-ambient-color-field
description: "Build an independent gallery using vertical poster reel with an ambient color field. Construct a vertical snap rail with a sharp central frame."
---

# Vertical poster reel with an ambient color field

## Use the working template

A rotating display of travel prints lights a small cinema. Each print has its own blurred light pass with a dark edge. The copies at the top and bottom have the same crispness as the active poster.

Change cover ratio, spacing, light transfer, color intensity, grain and type. Bring adjacent posters into focus with touch, clicks or the keyboard.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Drag up and down to sample the colors of the incoming image. The low-resolution light pass is separate from the sharp poster.
- Titles and counters disappear at narrow widths. Use a single format throughout for a continuous rail.
- To link copy or controls to the reel, dispatch poster:select on the mount element with detail.index (zero-based). The same element emits poster:change with detail.index and detail.name.

## What to preserve

A single portrait cover floats at the center on a dark soft field. Narrow slices of the neighboring covers show above and below. As a different film arrives, the surrounding light changes from gray-blue to red or amber.

## Implementation

Construct a vertical snap rail with a sharp central frame. For every poster derive a small, blurred color plate by sampling low-frequency areas at its edges. Darken the plate with a luminance ceiling for copy contrast and crossfade the two nearest plates according to scroll distance. Keep the poster itself clean. Synchronize an optional title index to the centered record.

## Brand and content controls

Expose cover list, crop emphasis, ambient intensity, neighbor reveal, poster aspect, saturation, backdrop color and active key. Accept supplied palette values for images with restricted sampling.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Present an annual program of dance films, letting a subtle halo of stage color extend beyond each still.

## Acceptance check

Check high-key artwork and almost-black posters for readable captions. Ensure native page scrolling can leave the reel and provide instant selection for reduced motion.

## Reference

[We Go Again](https://we-go-again.com/) · [Awwwards](https://www.awwwards.com/sites/we-go-again) · [Recording](https://www.awwwards.com/inspiration/homepage-infinite-scroll-we-go-again) · Site of the Day · Sep 27, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Gegenzug · Drei Plakate

View the three dance productions on a lightbox of posters. Each downloaded print belongs to its own production.

Use a shared A3 ratio and a consistent identity. Give each poster its own stock and ink.

Use poster:select from the title list and listen for poster:change. Synchronize the counter, production link and PNG. Keep the vertical page scroll available to touch.

### Saum · Die Kombinationen

Ein Stapel aus vier Fotos zeigt jede Farbkombination am gedeckten Platz. Die nächste Aufnahme ist am Rand zu sehen.

Behalte die Kamera und den Bildausschnitt für alle Aufnahmen bei. Leite den warmen Lichtschein neben dem Foto aus seinen Farben ab.

Verbinde die sichtbare Aufnahme mit der gleichnamigen Kombination und der anschließenden Glasurwahl. Die gewählte Anzahl der Gedecke bleibt dabei erhalten.
