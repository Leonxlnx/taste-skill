---
name: a-physical-dial-coupled-to-a-photographic-sample
description: "Turn a physical dial to compare print treatments, with the selected image, name and number on a separate proof."
---

# A physical dial coupled to a photographic sample

## Use the working template

A cast-aluminum control switches between six print processes. Each setting has its own detent, negative, color wash and tone curve. The body catches a fixed light while its engraved index turns.

Grab and turn the dial. Tap a marked stop, use arrow keys or choose the first and last stops with Home and End. Edit the included metal model or supply a straight-on image of a knob.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply a separate image per setting or keep one negative and define grades with saturation, contrast, color and amount. Keep the angular stops between −165° and 165° and use larger gaps for longer labels.
- Ink sets the name and number beneath the photograph. The first three palette colors control the dial markings, pointer and print border in order.

## What to preserve

A pictured circular dial carries short markings around one edge. One mark aligns to a fixed pointer. An adjacent framed print shows the chosen look, which is also named under the image. Turn controls sit below the dial.

## Implementation

Supply a circular dial image and a photograph. Give each treatment its own angle, name and image or grade. Stops follow angular order. A tap on an engraving selects its stop. A drag rotates the dial beneath the fixed pointer. The print name and number follow the decoded sample. Keyboard arrows select individual stops.

## Brand and content controls

Set the dial image, angular stops, sample photographs or grades, labels, size and response time. Choose a print ink that contrasts with the third palette color. The first palette color remains available for the dial markings.

Older settings may contain the original unused cream ink. On the original cream border that exact combination retains the dial lettering color for legibility. Choose a different print ink to separate the two.

## Example adaptation

Let a print customer compare paper stocks on a single illustration using a small brass selector photographed on a proofing table.

## Acceptance check

Change the print ink and confirm that both the sample name and its number change together. Test rapid reversals, slow image decoding and keyboard selection. The label should follow the visible photograph.

## Reference

[Fujifilm Instax](https://www.instax.com/mini99/en/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
