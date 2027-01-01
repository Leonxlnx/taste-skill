---
name: a-split-reel-alternating-prints-and-proofs
description: "Build an independent gallery using a split reel alternating prints and proofs. Define a paired record with a primary image, a smaller related study and a short credit."
---

# A split reel alternating prints and proofs

## Use the working template

Coastal observations sit opposite monochrome location studies. Cut the view at any height and the alternating halves still share a baseline.

Set the row height, proof size, seam, image pair, caption and saturation of the smaller study.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Drag up and down, or use the up and down arrows. Each entry has a print and a companion proof.
- Reduce field to show the pair above and below. Set it to one to settle on a single diptych.

## What to preserve

A small dark proof sits on a pale page next to a full photograph. As the next pair moves in, the proof and print trade sides. The halfway view contains four alternating fields in a checkerboard.

## Implementation

Define a paired record with a primary image, a smaller related study and a short credit. Stack pairs on a native vertical snap track. Alternate the small-image side by record index. Use the same row height and a shared central seam. Keep each proof positioned inside its row, and anchor a short caption to the outer bottom corner as both squares pass through view.

## Brand and content controls

Allow different image crops, paper and proof colors, credit text, gutter, proof size, initial side and loop behavior. Give each pair its own stable identity even on wrapping.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Show a contact proof of a set next to its final campaign photograph, alternating the visual weight for each shoot.

## Acceptance check

Check alignment halfway between records and when reversing. On a narrow container preserve each pair together and allow explicit previous and next choices.

## Reference

[Thomas Monavon — Portfolio 24'](https://www.thomasmonavon.com/) · [Awwwards](https://www.awwwards.com/sites/thomas-monavon-portfolio-24) · [Recording](https://www.awwwards.com/inspiration/infinite-scroll-thomas-monavon-portfolio-24) · Site of the Day · Dec 10, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
