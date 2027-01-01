---
name: a-photo-column-bends-out-of-an-index
description: "Build an independent gallery using a photo column bends out of an index. Treat the image centers as evenly spaced samples of one curve."
---

# A photo column bends out of an index

## Use the working template

A column of architecture prints bends away from a two-sided project index. Pictures travel at equal spacing measured along the moving line.

Move across the frame to steer the bend, choose an index entry or swipe to scroll through the prints. Use the arrow keys to advance. Set the offset, pace and image dimensions.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The active photograph is larger and takes the center position. The accompanying dates and names stay aligned to their original rows.
- Set speed to zero to let the pointer supply the movement. Use fewer labels on tall, narrow screens.
- Use fixedIndex for a short ordered catalogue. Select a row by number with index:select and a zero-based detail.index. Listen to index:change on the mount for the same index, name and year.
- A labelWeight of zero keeps the original title and caption weights. Use one weight to bring both columns into the same identity.

## What to preserve

A vertical column of small covers sits between two lists. The sequence leans into a diagonal chain, changes direction and returns to a straight column while the adjacent type moves aside.

## Implementation

Treat the image centers as evenly spaced samples of one curve. Move the top and bottom anchors independently, then bow the two middle controls in opposite directions. Reparameterize by distance after each change. Keep pictures nearly upright, reducing their size as the chain becomes crowded. Anchor any labels to the original untransformed order.

## Brand and content controls

Supply the image sequence, resting pitch, end offsets, number of visible items, bend direction and active item. Tie the curve to the host's gallery transition progress.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Turn the scans from a stamp collection into a narrow spine between issue date and printer, then arc it toward the selected impression.

## Acceptance check

Preserve sequence order when swapping views. A keyboard selection must resolve to the same image, including while the curve straightens.

## Reference

[Mario Roudil](https://marioroudil.com/) · [Awwwards](https://www.awwwards.com/sites/mario-roudil) · [Recording](https://www.awwwards.com/inspiration/list-transition-mario-roudil) · Site of the Day · Apr 10, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Elfer · Modellregister

Hold all eight periods still while the strip of images bends toward the chosen car. Open its second view or the source photograph.

Order items by year, with src, name and year per item. Fix the rows with fixedIndex and disable wrap. Match bend and ratio to the photos. Select with index:select and use index:change for the descriptive panel.

A visitor can use a finger, keyboard or the list to inspect a whole generation before choosing its second view.
