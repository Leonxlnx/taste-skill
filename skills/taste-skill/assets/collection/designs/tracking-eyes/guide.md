---
name: tracking-eyes
description: "Give an image or wordmark a responsive gaze. Position the eyes visually, set pupil travel and control each blink."
---

# Tracking eyes

## Use the working template

A pair of speaker grilles becomes a face. Each eye follows the visitor independently, with a lid that slides over the pupil and meets the lower curve on the blink.

Move the pointer or use the arrow keys to direct the gaze. Tap an eye to wink or press Space to blink. Switch to a wordmark to place eyes in round letters.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Eye centers and full widths and heights are fractions of the original artwork. Positive angles turn clockwise. Use skew for a face seen obliquely.
- Pupil diameter follows the smaller eye dimension. Travel X and Y limit how much free space the pupil can use. Delay is in seconds.
- Use zero interval to disable automatic blinking. Reduced motion also disables it and makes gaze changes immediate.
- For an animated brand mark, enable Decoration and keep a separate visible name in the page. Headroom moves the eyes above the original illustration. Follow an external scene with gaze:aim and detail {x,y} between zero and one. A null detail returns the gaze home.

## What to preserve

The reference draws a lid that closes into a single curved line. Keep each pupil at its full diameter while the lid crosses it. Let the lid close quickly, hold briefly and ease open. Any lashes should follow the changing edge.

## Implementation

Use the visible bounds of the source artwork. Project the eye centers through the same transform as the image, including a crop or realignment. Apply skew along the horizontal axis before rotating. Transform the pointer back into each eye's local space, limit travel, then clip to the opening between the lids.

The arrow keys direct the gaze. Shift makes a finer adjustment. Home and Escape restore the starting pose. Enter or Space blinks all eyes. Tap an eye or press 1 through 9 for an individual wink. Use the bracket keys to visit all eyes in turn. Reduced motion keeps the gaze responsive and stops the animated blinks. Clear pending timers and observers on disposal.

## Brand and content controls

Replace `image` and open Place eyes. Drag an eye to move it, resize from a corner and adjust its angle. Apply changes to save. Choose contain for the whole subject or cover for a closer crop. Both keep the eyes visible, so a wide pair can limit the crop. Set `label` to an accessible action for the new artwork.

Supply 1–12 `eyes`. In code, `x` and `y` are center coordinates from the top left. Divide horizontal measurements by source width and vertical measurements by source height. Use full extents for `width` and `height`. Positive `angle` turns clockwise in degrees. The `skew` value is horizontal displacement per unit of height. The visual editor displays fractions as percentages and `delay` in milliseconds. Use seconds for timing in code.

Set `pupil` as a fraction of the smaller eye dimension. Limit free movement independently with `travelX` and `travelY`. Customize lashes, outline, lid color and iris. Set `interval` to zero for manual blinking. Set `blink` to one for a closed pose. The parent can listen for `eyeblink` to read the chosen eye's zero-based index and name. An index of −1 means all eyes.

## Example adaptation

The starter puts an eye in each speaker of a cassette player. For a wordmark, switch `artwork` to word, supply a short `word` and set `font` to a loaded typeface. Automatic placement uses the visible bounds of O, o and 0. For other forms, position the eyes manually. Applying a manual placement turns off `autoLetters`.

## Acceptance check

Compare the same placement on a narrow phone and a wide desktop. Test one still pupil, an asymmetrical pair, a full blink, a reversed drag and the keyboard. In word mode, inspect each round letter while the lid is closed.

## Reference

[Daylight](https://daylightcomputer.com/) · [Awwwards](https://www.awwwards.com/sites/daylight) · [Recording](https://www.awwwards.com/inspiration/illustration) · Site of the Day · Jun 18, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### schnute · Blinzelnde Nase

A quiet face closes a page that began with a single-color symbol.

Give the original artwork headroom and position two eyes just above the nose. Keep the word itself in the DOM beside it. Reuse the ink and paper of the rest of the site.

Select decoration, keep the parent link active and pass normalized pointer positions using gaze:aim. Disable pointer movement and automatic blinking for reduced motion.
