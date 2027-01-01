---
name: size-comparison
description: "Compare products on a shared scale, using measured silhouettes, common lighting and a selectable reference."
---

# Size comparison

## Use the working template

Products share one light and a common scale. Select a reference to see how much larger or smaller every other item is. The example uses nominal record diameters and artwork from The Met.

Select an item with a click, tap or arrow key. The guides mark its extent across the lineup and the captions report each difference. Scroll the row for longer collections. Choose Spans for a stack of photographic measurements with an aligned ruler.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set all sizes in the same unit. The visible height represents the supplied size. For flat discs use diameter. For product photos measure the object from top to bottom.
- Choose Image for cutouts and photographs or Record for a grooved disc with a replaceable center label. Transparent margins are trimmed in Image mode. Use front views with the same perspective.
- Use short names on compact screens. Change the first reference, both fonts, lighting and palette. A null or missing measurement is shown as unavailable.
- Use Spans to compare the distance between two landmarks, for example wheel centres or the breadth of an arch. Use a horizontal side view and give each item start and end from 0 to 1 in the source photograph with start on the left, plus axis for the shared height. Set size in the same unit for each and give the image an alt text.
- Origin is the left landmark's position in the frame. Extent sets the readout for the largest measurement. Level controls the height of the landmark in its crop. Give the images enough room on each side. The two landmarks set the scale. Other lengths in perspective are not comparable.
- Send compare:measure to the host with detail.progress from 0 to 1 to link the measure to scrolling. A static view shows the complete caption and both guides.

## What to preserve

The observed objects span markedly different sizes along a horizontal axis against a dark field. Their lit sides face one source. The small objects at either end remain readable, and the large central forms have ample room.

## Implementation

Use one linear conversion from physical units to pixels for the entire row. Measure each cutout after trimming transparent margins and preserve its aspect ratio. Leave a zero value at zero. Give missing measurements a text label and exclude them from reference selection.

Choose the largest common scale that fits the artwork, labels and gaps. If a long list cannot fit at a readable scale, let the row scroll horizontally. Keep every item's label and touch target independent of its measured size.

Set two guides at the selected item's upper and lower edges. Show the difference from that measurement below every other item. Move the guides as the reference changes and update the text immediately. For reduced motion, draw the final positions directly. Use one keyboard stop and support arrows, Home and End. Dispose of image handlers, observers and pending frames on unmount.

## Brand and content controls

- Supply up to ten `items`. Each has a name, a numeric size, a source image, an alt description and an appearance. Keep the same axis and unit across all entries.
- Choose Image for products. Use front views with a transparent background or crop opaque photographs precisely to the object. Leave out shadows and extraneous margins. Keep the camera angle consistent across images.
- Choose Record to use the image as printed label art. Set the label radius with `artSize` and choose its crop with `focusX` and `focusY`. The material combines the item's tint with concentric grooves, a spindle hole and reflections from a shared light.
- Set `light`, `lightColor`, `shine`, `exposure` and `grain` for the finish. Change `paper`, `ink`, `accent`, both fonts and `gaps` to fit the surrounding page.
- Edit `unit`, `precision`, `reference`, `same`, `missing`, `empty` and the accessible `label`. The initial `first` index starts at one. Use `duration` for guide movement and enable `follow` for selection on hover.

## Example adaptation

Compare four nominal record diameters in inches. The label art uses public-domain prints from The Metropolitan Museum of Art. For a packaging comparison choose Image, load the glass jar and bottle cutouts and enter their model heights of 116 and 189 millimetres. Choosing the jar should show a 73 millimetre difference on the bottle.

## Acceptance check

Compare the measured artwork heights with the ratios of the supplied sizes. Select each reference, including the smallest and largest. Verify signed differences, guide alignment, keyboard focus, touch, reduced motion and narrow-screen access. Try an empty collection, missing readings and an extreme size ratio.

## Reference

[NASA](https://science.nasa.gov/solar-system/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Glass packaging

Compare two cutouts using the model heights in millimeters.

Use straight-on photos. Trim dead space above and below each object so the picture agrees with the measured height.

Use the same unit for each item. Selecting the jar sets the bottle’s difference to +73 mm.

### Elfer · Radstand

Compare measured axle spans by aligning the two front hubs and drawing the true wheelbases to the same scale.

With layout Spans, enter src and actual size in a shared unit per row. Measure start, end and axis in the original photo as fractions from the left and top. Set origin, level and extent for both rows. Send compare:measure with progress to reveal the witness lines.

Compare only the distance between two known points. Keep the camera angle caveat close and never infer total lengths from oblique photographs.

### Painted Dish Archive · Durchmesser

Draw the left and right ends of both recorded diameters onto transverse photographic details, aligned to the same origin and scale.

Use layout Spans. For each entry in items set name, src, alt, size and the normalized endpoints start, end and axis from records.mjs. Set unit, precision, spanWeight, guides, origin, extent, level, stagger and duration. Send compare:measure with detail.progress on entry.

Compare actual diameters even when the museum photographs have different borders.
