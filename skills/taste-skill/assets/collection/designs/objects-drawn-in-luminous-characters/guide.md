---
name: objects-drawn-in-luminous-characters
description: "Build an independent artwork using objects drawn in luminous characters. Render each model into a monochrome buffer with a long softbox aimed across its silhouette."
---

# Objects drawn in luminous characters

## Use the working template

The character plane samples luminance from 36 registered camera views. The same renderer takes a single photograph or an image sequence, and preserves each character’s position as the subject rotates.

Scrub across the frames with the pointer or arrows. Change the character ramp, glow, typeface, exposure and grid density. Replace the views with a new sequence in one import.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use cutouts with constant framing. Order the character ramp from sparse to dense. A narrow monospace with distinct punctuation helps at high column counts.

## What to preserve

A globe, magnifying glass, handled vessel and paper plane appear successively against black. Tiny characters in regular rows light the planes of each form. Dark surfaces almost disappear and broad highlights remain legible as patches of bright symbols.

## Implementation

Render each model into a monochrome buffer with a long softbox aimed across its silhouette. Sample average brightness once per rectangular character cell. Select from an atlas of compact symbols sorted by the number of pixels they cover. Multiply their brightness by the source highlight intensity and leave empty cells black. Spread a dim blur beneath the brightest marks. Align successive models by projected visual center and scale.

## Brand and content controls

Accept a set of small meshes or shaded renders, an original symbol alphabet, pitch, light direction and emission tint. Favor objects with a distinctive profile.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Show three stages of printmaking with a glowing roller, ink tin and folded sheet in pale yellow.

## Acceptance check

Test each silhouette at 40 columns wide. Recompute the grid on resize and include plain names for meaningful objects.

## Reference

[Revelatio Studio](https://revelatio.studio/) · [Awwwards](https://www.awwwards.com/sites/revelatio-studio) · [Recording](https://www.awwwards.com/inspiration/process-revelatio-studio) · Site of the Day · Aug 12, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
