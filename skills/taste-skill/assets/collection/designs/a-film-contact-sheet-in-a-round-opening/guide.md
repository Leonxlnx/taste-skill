---
name: a-film-contact-sheet-in-a-round-opening
description: "Build an independent gallery using a film contact sheet in a round opening. Define an oversized rectangular collage independent of its circular clip."
---

# A film contact sheet in a round opening

## Use the working template

A circular contact sheet of street fashion retains one shared mask while the selected print opens. An enlargement cue crosses both white gutters at their intersection.

Size the opening and adjust the intersection, gutter, crop centers and button size. Activate any quadrant with pointer or keyboard.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Select a crop to expand it. The round enlargement control opens the active print or returns to the contact sheet. Use Escape to close.
- The sheet holds up to four images. Each crop has an independent horizontal and vertical focal point in the 0 to 1 range.
- For a connected caption or external controls, listen for plate:change on the mount. It reports detail.index (zero based) and detail.open for each user change. Dispatch plate:seek with detail.index and optionally detail.open to present an item without echoing the event. Set openLabel, overviewLabel and missingLabel to the language of the host.

## What to preserve

Several separately cropped images meet behind a large circular opening. Broad pale gutters form a cross close to the right of center. A small round play control sits over an image at the junction.

## Implementation

Define an oversized rectangular collage independent of its circular clip. Lay out a dominant left-hand frame, a narrower right rail and a shared row boundary. Place the focal point of each image within its visible circular segment by testing the corner distances. Let one chosen frame expand under the same mask on activation. For video keep playback user-initiated and remember the previous focus on closing.

## Brand and content controls

Expose media, focal points, split positions, scene aspect ratios, gutter width and color, aperture size, active item, playback action and captions.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Arrange studio setup, lens and final print footage inside a camera-lens sized preview with a warm paper gutter.

## Acceptance check

Inspect small and wide circular cuts. Ensure the main subject survives, the control remains accessible, and paused videos retain useful poster frames.

## Reference

[Waymo](https://waymo.com/safety/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Wolken · Durchlicht

One shared circular field for four sky photographs. Opening a quadrant updates its Latin name and description.

Supply four separate focal points, crop the halo near 61 percent of the frame and set the opening cue to pale blue. Send plate:seek with the name button index, then handle plate:change to synchronize the name and matching notes.

Someone comparing four kinds of veil can select a quadrant, use a named button or navigate with the arrow keys. Escape returns to the shared view.
