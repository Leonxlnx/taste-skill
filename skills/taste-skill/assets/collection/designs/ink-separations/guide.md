---
name: ink-separations
description: "Build an interactive print workflow that separates an image into ink plates and recombines the enabled plates as a halftone proof."
---

# Ink separations

## Use the working template

A selected illustration becomes a halftone proof and a set of ink plates. Each plate comes from the source pixels. The return path shows where changes to the inks affect the proof.

Select a source with a tap, click or arrow key. Toggle an ink to see its contribution to the proof. A short pulse follows the return path when the mix changes.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace each source image and its name together. Start with high-contrast cutouts on transparent or white backgrounds.
- Edit the names and colors in outputs. Choose visibly different ink colors. Plates below one percent coverage show the estimate in digits.
- Resolution sets the width of the halftone screen in dots. Registration shifts the plates relative to one another.

## What to preserve

The Cloudflare reference gathers multiple input paths into a shared process, draws the return as a dashed line and sends the result to distinct endpoints. Make the selection matter. Each illustration here generates its own set of ink plates. Changing the enabled plates sends a new mix back to the proof.

## Implementation

Ask for a small group of images, named inks and a background color. Use originals with very different shapes so switching sources clearly changes the result. For each selected image, sample its colors on a square grid, keeping its aspect ratio. Solve for a bounded amount of each pigment that approximates the sampled absorption. Convert coverage to dot sizes and combine the enabled layers with multiply blending.

Keep the radio choices, the generated proof and the plate controls in reading order. Show the selected input with a marker and bolder route. Show excluded plates with an unchecked box and a line through the label. Keep the dashed arrow clear of the outputs. The layout turns sideways in wide frames. Banks with too many labels to fit scroll along their own axis.

This is an illustrative color model. Use a color-managed workflow and the printer’s profiles for production separations.

## Brand and content controls

- Set one to seven `inputs` using short names and transparent or white-backed `src` images. Choose a one-based `first` index. Use local files or images served with permission for canvas pixel reads.
- Supply one to seven `outputs` as names and six-digit hex ink colors. Three distinct hues are a good starting point. Similar inks may produce little or no coverage. For coverage below one percent the plate shows the estimate instead of a faint thumbnail. A plate with no marks reads 0% and is disabled. Plate choices persist across source changes.
- Use `resolution` for the number of screen cells per side. Increase `registration` to spread the plate offsets in cell units. Use `curve`, `stroke` and `returnSpan` for the path geometry. Set `duration` to zero to disable the single travel pulse.
- Edit `font`, `ink`, `paper`, `proofLabel` and `returnLabel` with the project’s vocabulary and palette. The three route colors control the active path, idle lines and feedback. Keep the ink names and selection marker legible against the paper.

## Example adaptation

A studio checks a butterfly illustration in teal, rose and gold. Turning off teal shows which outlines depend on it. Selecting the honeybee recalculates the plates while keeping that ink out of the mix.

## Acceptance check

Compare the proof and every plate before and after a source change. Toggling one ink should update the proof and leave the underlying plates intact. Restore the ink and compare with the initial result. Try a missing image, a two-ink poster and a long list on a phone. Check Tab, arrow keys, Home, End, Space and touch. Reduced motion keeps all selections available without the pulse. Call the returned cleanup function before remounting.

## Reference

[Cloudflare](https://agents.cloudflare.com/) · [Mobbin](https://mobbin.com/sites/sections/c70381eb-7c40-49e2-8500-3aa1385d9efb)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
