---
name: a-selected-thumbnail-extending-into-a-device
description: "Build an independent gallery using a selected thumbnail extending into a device. Choose a short and tall aperture with identical inner widths."
---

# A selected thumbnail extending into a device

## Use the working template

A strip of training locations. Each cropped view rises out of the strip inside the same physical phone, revealing a full-height subject and an activity name.

Change the screen, corner size, crop and caption. Use the arrow keys or a horizontal drag to pass the device from one shot to the next.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Case files use a transparent opening. For a different frame, enter its width divided by height as aspect and measure x, y, width and height in fractions of the outer image. Radius uses the full height.
- A short and a tall crop use one photograph by default. Supply an optional portrait version for a different composition when open. Each item has its own focal point.

## What to preserve

Equal-sized, rounded images form a narrow horizontal strip. One subject rises above and below that strip inside a much taller device frame. Its photograph keeps the same width and aligns with the surrounding sequence.

## Implementation

Choose a short and tall aperture with identical inner widths. Give each source a focal point and optionally a separate portrait version. Fit the full-height media behind the short crop, then reveal height around its centerline as the selection changes. Use one overlay frame that aligns to the selected cell. Preserve the rail’s baseline, spacing and overall block height throughout. Pause inactive content and allow a direct tap to focus any visible crop.

## Brand and content controls

Support the media array, selected key, short and tall ratios, per-item focus, frame overlay and insets, edge fade, gap and advance behavior.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Preview performances from a dance season as a row of stills. Selecting a dancer opens the full vertical rehearsal shot in a film gate.

## Acceptance check

Test a short landscape file, an already vertical video, repeated taps and a single entry. Prevent playback before selection and provide a still image in reduced motion.

## Reference

[Apple Fitness+](https://www.apple.com/apple-fitness-plus/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Relay · Startbildschirm

Swipe the home screen between three wallpapers, check the label and tap the chosen icon for a working launch animation on the phone.

Pass each local wallpaper as an item with name and src. Set first, height, aperture, radius, gutter and duration. Use the existing phone frame. In site.css keep the .glass height and aspect ratio in sync with the device. Bind wallpaper choices to the gallery’s keyboard movement. The launch animation in surfaces.mjs departs from the actual icon coordinates.

A real label under the chosen icon makes truncation and the badge easy to judge.
