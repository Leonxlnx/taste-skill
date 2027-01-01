---
name: workflow-with-revisions
description: "Build a workflow diagram with editable stage artwork, visible handoffs and a named return path for revisions."
---

# Workflow with revisions

## Use the working template

Follow one image from a source scan to a printed edition. Each stage reveals its output. The revision path connects inspection back to the ink plates.

Select a stage to inspect its handoff. Use the arrow keys to move through the sequence or choose the named return path to revisit an earlier stage.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Give each stage a name, a short output in detail and a one-sentence explanation. Set first to the initial stage number, starting at one.
- An empty stage image uses the source scan. The print example derives its previews from this one image. Choose the image view for a supplied mark or photo without print styling.
- Set the two revision positions to valid stage numbers, with the destination earlier than the origin. Set either to zero for a linear process. The outside routes still connect the source and result.

## What to preserve

The observed process runs across the middle of a dark field. One source and one result share a center axis. Fine connectors travel around the first and last steps. Keep the outside routes, directional markers and visual distinction between the start, transformation and result.

## Implementation

- Place the source and result on the center axis. Draw the stage sequence between them with arrows from the output of one step to the input of the next. Derive label space and connector endpoints from the measured layout. Reserve the outside edges for the long turns.
- Give each step a distinct image, short name and visible output. Expand one step at a time with its explanation. Keep the other outputs in view. Use a stronger incoming path and underline the active name.
- Show a dashed return path when the process includes a real review decision. Put a short action on that path. Selecting it opens the earlier step with the reason for the revision. Keep both return endpoints clear of labels, including when the final step has an outgoing path too.
- Turn the diagram into a vertical sequence at narrow widths. Keep the source and result connected around the edges. Allow long processes to scroll and bring the selected step into view. Preserve keyboard focus, readable text and an ordered list of steps.
- Run a short signal along the selected path after a change. Use the actual path length around bends. Disable travel for reduced motion. Clean up the canvases, listeners and animation on unmount.

## Brand and content controls

Supply the input and output labels, names, view settings and images. Each of up to twelve stages takes a name, detail, explanation, src and view. Use detail for the stage output. Keep explanations to one sentence. Set the first stage and both revision positions using one-based numbers. Set either revision position to zero to disable the return. After reordering stages, confirm the revision still points to the correct task. Give the return a name, a short label for tight layouts and an explanation.

Set the typefaces, background, text, active and return colors. Adjust the outside gutter, stroke, turning radius and signal duration. Strong contrast and brief labels matter at phone width.

For standalone marks use image to fit the full asset, or cover for a square crop. An empty src inherits the input image. The other views illustrate a print process. Crop frames a square of the source. The plates view derives dark and warm channels. The proof combines them, the loupe magnifies the result and the stack shows an edition. Set cropX, cropY and zoom together. The light, dark and warm colors define an illustrative two-ink preview. Use artwork suitable for same-origin or CORS-enabled canvas drawing.

## Example adaptation

Map a web release from a design file to a server. Select image for the input, stages and output. Supply your project’s own or licensed tool marks. Set the review step to return to the component build if the layout needs work. Change the action, visible outputs, explanations and accessible figure name together.

## Acceptance check

Check the diagram with two and seven stages, different name lengths and a narrow frame. Trace every incoming line to its mark. Verify the review action opens the right explanation and turns off for an invalid destination. Test the entire order with the keyboard, taps and reduced motion. Swap the source artwork and confirm the inherited previews change.

## Reference

[Mistral AI](https://mistral.ai/) · [Mobbin](https://mobbin.com/sites/sections/4413413f-69c5-4eae-8466-9c985a607d2a)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
