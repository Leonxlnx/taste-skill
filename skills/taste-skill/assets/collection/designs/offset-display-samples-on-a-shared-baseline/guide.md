---
name: offset-display-samples-on-a-shared-baseline
description: "Build an independent gallery using offset display samples on a shared baseline. Create a sequence of sample planes with one shared shear angle and a fixed visible strip of each preceding sample."
---

# Offset display samples on a shared baseline

## Use the working template

Six different display treatments of a building facade are printed on inclined samples. Light and dark colors replace highlights and shadows independently, with a second layer of scan lines.

Change any filter's ink, highlights, amount and input photo. Set angle, visible strip, scan strength and expansion.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the same image to compare different filters, or choose a separate sample for each panel. Mix zero keeps the source colors.
- Choose a screen for a full-width view. Switch on Hover for pointer selection. The layout keeps the left corners on a single baseline at all widths.
- To link two galleries of the same samples, dispatch sample:seek on the mount with detail.index (zero-based). Read sample:change, with detail.index and detail.name, from the mount. Match by ID when your views have different sort orders.
- For a photographic comparison enable photographic and supply a noise level between 0 and 1 on each item. Use the same image, angle and size throughout for a registered sequence. Set mix to zero to preserve original colours.
- Switch on fitSeries to include the final label and entire image of a series of up to five samples on narrow screens. Longer collections keep their swipe behaviour.

## What to preserve

Six display samples step across a white ground. Their left edges are vertical and all bottom corners meet the same baseline. The diagonal lower edge of each sample leaves a small clear area for its name.

## Implementation

Create a sequence of sample planes with one shared shear angle and a fixed visible strip of each preceding sample. Align the low corner of every plane to one baseline. Letter the modes in ordinary horizontal type outside the transform. On focus, temporarily change the step width to give a mode its full image area, maintaining the alignment of the neighboring captions.

## Brand and content controls

Accept sample images or alternate renderings, mode names, surface, step width, shear, focus timing, image anchor and caption font. Allow direct selection on touch.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Compare processes for printing one textile design in cyanotype, riso and screen inks with the same seam aligned across samples.

## Acceptance check

Use the same projected area for each mode at rest. Test a single option, a very long process name and the final plane at phone width.

## Reference

[Analogue](https://www.analogue.co/pocket)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Sucher · Rauschen

Four views of one crossing fan out beside an enlarged sample of the asphalt and pedestrians.

Enable photographic and fitSeries, assign noise to the individual images and keep the original colour by setting mix to zero. Use sample:change to update the enlargement and selected proof.

The photographic series and the export use a repeatable noise model. The same sample can be examined twice.

### Doubletake · Fernsehbilder

Browse the three public-domain photographs on a single slanted baseline. Selecting a picture changes the miniature CRT, the live sleeve and the exported cover.

Use the three credited photographs as items with photographic and fitSeries on, angle −14, step 0.255 and duration 0.38. Disable hover and wrap. Set first from the current picture, handle sample:change and send sample:seek on restoration. Keep native picture buttons until the bank has mounted.

Choose a picture once and carry it from the miniature TV to the actual downloadable cover.
