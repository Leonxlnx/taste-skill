---
name: route-index
description: "Build an interactive route index for an image collection. Each labeled stop selects a complete image, with an ordered index for keyboard and small-screen browsing."
---

# Route index

## Use the working template

Colored routes lead to a single selected image. Each stop in this collection opens a public domain poster. The lines gather behind the work and separate again on either side.

Choose a stop, swipe the artwork or use the arrow keys to visit the next work. Open the index to see every route in order, including full titles.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Put each item on a lettered line. Items on the same line follow their order in the list. A blank detail falls back to the stop name.
- On a phone, choose a line by letter. Use the index for a complete ordered view and to change lines.
- A routechange event reports the original item index, line, name and current position.

## What to preserve

The reference uses the difference between a small station and a transfer ring to guide the eye. Several lines bend toward a common point, pass behind a foreground object and reappear. Keep the image legible and show exactly which stop owns the current image.

## Implementation

Group the items by route. Place real buttons over the rails and use the same order for a text index with thumbnails. Reserve the middle of the stage for a full image. Allow for its rotated bounds before fitting it into the available space. Use the background to separate converging lines. On narrow screens show one line of stops beneath the artwork, with route letters beside the lines where space permits.

Left and Right follow the reading order. Up and Down change lines on the map. Home and End reach the first and last stops. Use Enter to choose an index entry or Escape to return to the map. Swiping the artwork also changes the selection. Disable the entrance motion when reduced motion is requested.

## Brand and content controls

Supply one to four `routes` with a name and a color. They correspond to A through D in order. Set each item's `line` to one of these letters. An unavailable line uses the first route. Supply up to 36 items with a short `name`, a complete `src` and an optional `detail` for the title and alternative text. Use `selected` for a zero-based position in the original item array.

Control the type, paper and ink, line diameter, corner rounding and stop scale. Set `tilt` and `shadow` to zero for a straight photographic display. On selection, listen for `routechange` on the parent. Its detail includes the zero-based source `index`, one-based reading `position`, `line` and `name`.

## Example adaptation

Organize a print archive into travel, wildlife and plant subjects. Give each poster a short stop name and put its catalog title in the index. A product collection can use the same routes for families of finishes, with a transparent cutout at each stop.

## Acceptance check

Compare a vertical poster, a horizontal photograph and a transparent product at phone and desktop sizes. Check keyboard navigation through a long route and ensure the complete name remains available in the index. Test an unreadable image, forced colors and removal during a selection change.

## Reference

[Apple Wallet](https://www.apple.com/wallet/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Traverse Atlas · Straßenblätter

Each city sample has five point details. A stop brings forward the matching street crop and selects the corresponding point on the common-scale plan.

Give each item its letter, name and locally drawn PNG. Bind routechange to the index in the comparison. Change diameter, station, tilt and scale with the available paper. A new city rebuilds the five crops using its own three local layers.

Check a named point at street scale before switching the working city.
