---
name: portrait-roster
description: "Build an expandable portrait roster. Move names around the portraits, preserve complete names on narrow screens and let viewers open the full image."
---

# Portrait roster

## Use the working template

An artist index opens a portrait in the space between parts of a name. The selected row expands and shows the title of the work. On phones the portrait moves to the start of the row and the name wraps beside it.

Select a portrait or a row. Use the arrow keys, Home and End or swipe horizontally. Scroll vertically for a longer list. Select the active close-up again to view the full portrait.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set the name, portrait, description and optional year in each item. Choose a foreground and background for the selected row.
- Auto uses a close crop only when the image matches sourceSize. Use whole to show the entire image. Choose detail and set focusX, focusY and zoom to frame a different portrait.
- The layout measures your font and gives long names room to wrap. Set duration to zero for instant switching.
- Dispatch profile:select with detail.index (zero-based) on the mount element to match an external profile. Listen for profilechange to update connected materials.
- Enable twoLines to measure long names as a pair of balanced lines in the compact portrait list. The minimum readable font size takes priority over this target. Give unusually long labels enough height and space.

## What to preserve

The portrait occupies an actual space between words. As that space opens, the surrounding letters move with it. Each name stays readable in ordinary, selectable text. Keep the face clear of the type and retain a way to see the whole photograph.

## Implementation

Use a sized parent and one ordered list of people. Three to five rows work well in a compact directory. A longer list scrolls vertically. A single portrait moves above its caption on a narrow phone.

Measure the chosen typeface after it loads. Leave a gap for the portrait, bring the two parts of the name up to that opening and adjust the type as the row expands. If there is no natural word boundary or the screen becomes narrow, move the photograph beside the whole name. Allow the row to grow when a name needs another line.

Keep the selected portrait in the keyboard tab order. The arrow keys change the selection. Home and End reach the first and last entries. A horizontal swipe changes one person. Vertical gestures still scroll the list. Listen for `profilechange` on the parent to update a longer biography elsewhere. The event carries `detail.index` starting at zero, `detail.name`, `detail.role` and `detail.year`.

## Brand and content controls

- Supply `src`, `alt` and `name` for each portrait. Use `role` for a short job title or work title. The optional `year` can hold another short label. Keep the identifying name in `name`.
- Start with `framing` set to `whole` for unfamiliar images. For a close portrait, switch to `detail`, place `focusX` and `focusY` near the eyes and raise `zoom` gradually. Both coordinates are fractions of the uncropped image measured from its top left.
- Use `auto` and record the intrinsic pixel dimensions in `sourceSize`, for example `1200x1600`. The close crop applies when those dimensions match. A replacement with different dimensions appears in full. Two files can share dimensions, so inspect every replacement. Clear `sourceSize` to apply the same crop across consistently framed headshots.
- Select an active close-up again to see the full artwork. Select it again or press Escape to return. Translate `fullLabel`, `detailLabel` and the group `label` for the target audience.
- Set `first` starting at one. Use `expansion` to reserve additional space for the active row and `duration` for the transition in seconds. Use `font`, `captionFont`, `weight`, `tracking`, `typeScale` and the type size limits to match the host.
- The global `paper` and `ink` style resting rows. Each entry has its own selected `paper` and `ink` pair. Choose colors with clear contrast against one another.

## Example adaptation

For a conference roster, replace each painting with a speaker portrait. Use the speaker’s full display name, put the talk title in `role` and use the small date field for the session time. Update the session description from `profilechange`.

## Acceptance check

Try a single word, an accented surname, a long unbroken name and a different writing system. Check the first and last names after selecting every portrait and after changing fonts. Verify the eye line on a phone. Open the full portrait, navigate with the keyboard and repeat with reduced motion. Check that the selected row stays visible when the list scrolls.

## Reference

[terradactyl](https://terradactyl.xyz/) · [Awwwards](https://www.awwwards.com/sites/terradactyl) · [Recording](https://www.awwwards.com/inspiration/team-carousel-terradactyl) · Site of the Day · Sep 25, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Staircase credits

The names of four photographers open into their architectural studies.

Keep the photographer’s own display name. Replace a year with a plate number when the date is unknown.

Use the most legible part of the frame inside the moving slot and preserve the original aspect ratio in the expanded view.

### schnute · Fragebogen

An expanding list of portraits passes its current name to a printable sheet.

Give each record a name, whole portrait, role and age. Match font and captionFont to the page. Pick an active paper with enough contrast for every name and allow a larger selected line on the phone.

Use profilechange to prepare the new document. Send profile:select from the other gallery only when the index changes. Keep the link back to the full biography near this list.

### Pavé · Reihenfolge im Ziel

Expand a podium row to identify the rider and team. Selecting the active portrait again opens the wider race photograph.

Supply items with name, role, src, alt, framing set to detail, focusX, focusY and zoom. Set first, expansion, duration, maxType, minType and typeScale. Use twoLines for the balanced names on narrow screens. Keep weight and captionWeight in the reading cut. Match activeInk and activePaper to the race bib.

Hold all three places together and let a reader inspect each rider without losing the finishing order.
