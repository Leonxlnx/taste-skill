---
name: an-expanding-spiral-typeset-one-glyph-at-a-time
description: "Build an independent artwork using an expanding spiral typeset one glyph at a time. Construct a polar array from a supplied word split into grapheme clusters."
---

# An expanding spiral typeset one glyph at a time

## Use the working template

A short word radiates from a dark central opening in repeated strands. Each whole word follows an arc, and its individual letters describe spirals from one ring to the next.

Move horizontally to rotate the setting and vertically to tighten the spiral. Space pauses or resumes the slow rotation. Replace the word, change the type, and tune the number of rings and repetitions.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start with four to six characters in a face with open counters. Leave enough angle between repeats for the phrase to read in groups.
- Adjust the hole first. The inner arc sets the minimum spacing, so small panels may drop an entire repetition. A larger opening can restore it.
- The turn setting is measured in revolutions between the first and last ring. Use character offset to stagger adjacent rings by an integral number of letters.

## What to preserve

Individual letters radiate from a hollow center on black. The characters along each strand curve progressively toward the outside. Short groups of letters also read along the circular bands.

## Implementation

Construct a polar array from a supplied word split into grapheme clusters. Increment angle by a controlled fraction at each radius. Set the step between rings from the widest measured character and keep a center radius large enough for the inner run. Offset alternating arms by whole characters to control word alignment. Use a single transform per glyph to interpolate from an upright outer ring to letters following the inner curve.

## Brand and content controls

Accept a phrase, font, weight, tracking, number of turns, radial step, inner hole, twist, ink, phase and readable direction. Optionally add a gentle rigid rotation.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Set the call sign of a public observatory along several strands of a pinwheel with a quiet central opening for its star mark.

## Acceptance check

Test multi-codepoint letters and narrow viewports. Drop whole arms before shrinking type below the desired print size. Provide the phrase once as accessible text.

## Reference

[Polar](https://polar.sh/) · [Mobbin](https://mobbin.com/sites/sections/12bee7df-16c6-46ee-a53f-d19b475a62fd)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
