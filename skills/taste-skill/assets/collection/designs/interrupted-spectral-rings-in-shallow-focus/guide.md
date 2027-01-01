---
name: interrupted-spectral-rings-in-shallow-focus
description: "Build an independent background using interrupted spectral rings in shallow focus. Work in polar coordinates about a supplied focal point."
---

# Interrupted spectral rings in shallow focus

## Use the working template

Broken red filaments weave in and out of focus around a dark opening. Short amber reflections ride the in-focus arcs. A cool secondary image only appears at isolated peaks.

Choose the aperture, illuminated arc count, cutoff and depth of field. Place the lens at either edge and separate the cool rim from the red core.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The inner radius protects a title or a logotype. Use the same coordinates for your foreground.
- Set the focus close to zero to sharpen the smaller rings. An aperture near the edge looks more like a cropped light leak.
- On pale paper use a pale first stop and stronger colors for the ring. The shader and fallback both subtract their pigment on a light base and add emitted light against a dark base.

## What to preserve

Thin red and amber arcs circle a nearly black central area. Outer curves get broader and blur into broken highlights. Cool blue fringes appear only on a few of the brighter bends.

## Implementation

Work in polar coordinates about a supplied focal point. Define each ring by a radius, illuminated angular ranges and a focus distance. Sample a narrow asymmetric intensity profile across each range. Split the highlight slightly along its normal and widen the outer few rings using a separate low-resolution blur. Dampen all light behind the measured text area. If moving, drift the visible ranges at different rates while keeping the center fixed.

## Brand and content controls

Supply arc count, radius range, gap distribution, hue stops, blur per layer, separation, foreground bounds, seed and speed. Provide a still export with an explicit phase.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Frame the title of a telescope exhibition using faint violet reflections and two broken copper arcs along the edges.

## Acceptance check

Check for a seam where the angle wraps and for chromatic bleeding into letters. Keep unlit gaps open and reduce glow when placed over a light ground.

## Reference

[Apple Music](https://www.apple.com/apple-music/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Goldberg concert light

Amber rings leave a quiet area for a concert title.

Set the dark field first and add an amber ring around the widest title line. Give the type room when the screen narrows.

Keep motion subtle while the work plays. A static frame should carry the same centre of attention.

### Taste · Ringe

Use partial rings in shallow focus, with separate control over count and foreground geometry.

Set count and radius against the narrowest edge of the frame. Use aspect for the ellipse and depth and focus to choose the sharpest loop. Move centerY down to keep the upper arc below copy.

Use focus to separate several rings without adding extra colors.

### laufwerk · Lichtspur

A run of sixteen broken arcs refracts a bright edge around a dark opening.

Count one filament per sixteenth note. Set the inner radius by measuring the text block, including all wrapped lines on a phone.

Move the angle through the turnaround in the actual recording. Preserve the unlit central area when rotating the field.

### Sucher · Belichtung

Halos in the colours of signs and wet asphalt surround the explanation of equivalent exposure.

Keep the centre clear. Reduce the radius to keep the discs above the captions. Let the ring breathe at a quiet rate and hold still in reduced motion.

Stray reflections mark the transition from three independent effects to one comparison.

### Fern · Ausklang

A low green spectral ring frames the remaining time until the landscape fades.

Choose centerX, centerY and radius around the widest time string. Tune interrupt, focus, split and falloff. Keep colors close to the recording environment, with the brightest reflection away from the type. The host tracks real time in its own output.

Frame an active listening timer without simulated progress or a second countdown.
