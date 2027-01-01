---
name: a-moving-group-of-named-pointers
description: "Build an independent artwork using a moving group of named pointers. Represent each participant with a normalized target and a separate measured label."
---

# A moving group of named pointers

## Use the working template

An illustrative photo review with color-coded roles. Each pointer travels between two marked positions around a shared proof. The labels can flip around their tips and look for free space as other people move.

Move the pointer or press the arrow keys to guide the first participant. The remainder continue along their scripted routes. Escape returns to the opening composition.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- These pointers depict an imaginary review session. Supply your own team names and start and end coordinates as fractions of the canvas.
- Put essential roles first for compact crops. Set proof to false to reserve the entire field for pointers.

## What to preserve

A dozen small colored pointers carry rectangles with role names. Their labels share a consistent offset and color with the pointer. The group is scattered, but the labels leave room around one another.

## Implementation

Represent each participant with a normalized target and a separate measured label. Sort poses by time. Interpolate the pointer tips with short ease-outs. Use a collision pass that flips label anchors around the tips before nudging other labels. Reserve the focal area and keep a small distance between neighboring tips. Pair colors to identities across frames. Provide a compact state with fewer visible labels.

## Brand and content controls

Allow scripted or real position data, pointer shape, names or avatars, colors, typography, movement paths, density and a reserved foreground.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Animate the handoff between a photographer, an editor and a colorist on top of a shared proof.

## Acceptance check

Check the longest name, a burst of simultaneous movements and a small crop. Clearly distinguish illustrative activity from real connected participants.

## Reference

[Figma FigJam](https://www.figma.com/figjam/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
