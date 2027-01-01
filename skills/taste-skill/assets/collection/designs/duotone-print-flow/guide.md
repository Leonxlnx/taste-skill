---
name: duotone-print-flow
description: "Build an interactive image pipeline that compares duotone treatments and shows the selected print."
---

# Duotone print flow

## Use the working template

Choose a photograph and follow it through a fan of real duotone treatments. Each proof has its own inks. One illuminated route carries the selected treatment onto a projected stack of prints.

Tap an original or a treatment to change the print. Tab between the two groups, then use the arrow keys, Home or End. The component emits a duotonechange event when either selection changes.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace inputs with local photographs or images that allow cross-origin pixel access. The x and y values position the crop between 0 and 1. Set aspect to the proof width divided by its height.
- Each item maps the shadows to ink and the highlights to stock. Adjust contrast and exposure per proof. Give every input and proof a short name.
- Listen on the parent for duotonechange. Its detail contains input and selected as zero-based indices, plus the active source, treatment and resolved colors.

## What to preserve

The reference uses a frontal row of screens between two smaller projected objects. Dotted routes join corresponding ports and the most prominent screen carries the primary result. Keep the two viewing angles and enough open space to follow each connection.

## Implementation

Use the active photograph as a single source. Crop it once, read its luminance and map the same pixels to each ink and paper pair. Keep the source, proofs and projected result in sync. Cache the color conversions until the source changes. The small stack at the end should show the same crop and colors as the selected proof.

Keep the radio buttons on the actual photographs and proofs. Measure those hit areas from the artwork during resize and while the selected proof grows. Show three neighboring proofs on compact surfaces and bring the next neighbor into view as the selection reaches an edge. Keep the focus ring on the selected proof. Respect reduced motion and call the disposer before replacing a mounted instance.

## Brand and content controls

- Supply one to five named photos in `inputs`. Use a local `src` or an image that permits pixel reads. Use `x` and `y` to position the crop. A value of 0.5 centers the available space.
- Supply one to seven treatments in `items`. Each needs a name, two six-digit hex colors in `ink` and `stock`, a contrast multiplier and an exposure offset. Start at 1 for contrast and 0 for exposure. Put distinguishing words early in long names.
- Set `input` and `selected` to the initial source and treatment indices, starting at zero. Listen for `duotonechange` on the parent. Its detail includes `input`, `selected`, `source`, `treatment`, `ink` and `stock`.
- Set `aspect` to the intended print ratio. Adjust `tilt` in degrees and `depth` for the spacing of the projected sheets. Set `speed` to zero for stationary routes. The two groups remain operable.
- Set `paper` for the ground and `colors` for the text, frames and inactive routes in that order. Match `font` to the surrounding page. Translate the group, result and error labels.

## Example adaptation

Use an architectural photograph with a person in the foreground. Anchor the crop near the lower edge so the person stays in view. Compare a blue proof on white stock with dark green ink on pale yellow. Use the selection event to update a separate product image.

## Acceptance check

Compare a close-up and a wide photograph. Check that the selected proof is the one shown on the final sheet. Confirm that each line meets the projected edge when switching to an outer source. At 320 pixels wide, reach the first and last treatments with taps and arrow keys. Confirm that reduced motion stops the signals and that replacing a photo never leaves a stale result.

## Reference

[Cloudflare Developer Platform](https://www.cloudflare.com/developer-platform/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
