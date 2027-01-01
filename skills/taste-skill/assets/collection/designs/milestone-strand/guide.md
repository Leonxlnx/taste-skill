---
name: milestone-strand
description: "Build an interactive progress path with a cord under tension, selectable beads and separate completion state."
---

# Milestone strand

## Use the working template

A suspended strand marks the stages of a journey. Small glass links follow the curve, the selected bead pulls the cord down and completed milestones keep their checks.

Select a bead or slide across the strand. Use arrow keys, Home and End on the keyboard. Longer journeys show previous and next controls. Selection leaves the completion count unchanged.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set the one-based starting point and the number of completed steps separately. Listen for milestonechange on the container to connect the selected milestone to your page.
- Toggle names and values below each bead, add a caption above the strand or show only the marks. Supply an optional image for any point. Enable a transparent background to place it over your own surface.
- The three bead colors represent completed, selected and upcoming steps in that order. Change the materials, link dimensions, lighting, tilt and tension for your site.

## What to preserve

The observed strand bends back toward an open center. Repeated translucent joints follow its turns. Larger, softly colored beads catch the same light and stand apart from the smaller links.

## Implementation

Suspend the path between opposite edges. The default is just the strand and short names. Leave room above it when a selected caption is requested. A uniform load bends the cord into a shallow arc. Add a point load at the selected bead. Solve for sag at a fixed total length and interpolate the new load with a damped spring. For reduced motion, set the final weights directly.

Sample the cord by distance before laying out the glass joints. Keep the fittings tangent to the cord at each side of a bead. Use the same light and shadow for the entire object. A small highlight, broad reflection and darker edge should still show at phone size.

Keep selection and completion independent. Let visitors click or tap the bead or its label, drag across the strand, use the arrow keys or jump to either end. Maintain one tab stop in the milestone group. Move the visible window on longer paths and expose previous and next buttons. Fit the title and detail into the opening above the curve. If labels would collide, show the selected name below the strand or in the optional caption.

## Brand and content controls

- Supply up to 28 `items` in order. Each accepts `name`, `value`, `detail`, `size` and an optional `src`. Use a brief title, a short value such as a date or duration and one sentence of detail. Values can be omitted. Artwork replaces the mark inside the bead. Use a transparent symbol or a closely cropped photograph.
- Set `first` to a one-based position and `completed` to the number of finished milestones from the start. Use `checks` for completed marks and `marks` for numerals. Toggle `names` and `values` for the captions beneath the strand.
- Leave `showCaption` off for the compact strand. Turn off `names` and `values` for marks alone. Enable `transparent` to remove the paper background. Use a frame around 1080 × 350 or 390 × 210 for a labeled strand. The marks-only layout also works at 320 × 114.
- Enable `showCaption` for an integrated title and detail. Allow more vertical space for this option. The short sample captions were checked at 320 × 280.
- Localize the group label, step count, completion state, previous and next actions and empty state. Set `arrows` to keep navigation visible on short journeys. Disable `drag` for tap-only pointer navigation.
- Tune `tension`, `load`, `tilt` and `spring` together. Zero spring removes motion. Adjust `pitch`, `width` and `roundness` for the links and `beadSize` for overall scale. The item's size is a visual adjustment.
- Set the two fonts and the three bead colors in completed, selected and upcoming order. Choose pearl, glass or metal for the primary and upcoming finishes. Balance the ink and accent against the paper. Keep the selected color distinct from the completed color.
- Listen on the mount element for `milestonechange`. The event detail contains the zero-based `index`, `name`, `value`, `detail` and `completed` flag. Opening a milestone never marks it complete.

## Example adaptation

Map five photography lessons to beads. Mark the first two as complete. Select the third and use its change event to show the lesson in the surrounding page. Enable the caption to show the duration and objective within the strand instead. For a garden journal, replace the numbers with sprout, leaf, flower and fruit artwork and use observation dates. For parcel tracking, use the shipment events and dates from the order.

## Acceptance check

Choose each milestone at 320 pixels and at full width. Check label clearance, wire length, keyboard focus, touch, reduced motion and first and last stops. Try a long path, a single item and an empty collection. Verify completion remains unchanged while browsing. Dispose of the animation frame, listeners, image references, material textures and observers when unmounting.

## Reference

[Glyphic Biotechnologies](https://www.glyphic.bio/) · [Awwwards](https://www.awwwards.com/sites/glyphic-biotechnologies) · Site of the Day · Nov 27, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Course progress

Five selectable stages without a caption or step names. The page can provide the lesson heading.

Use accessible names for the actual lessons. Set first for the selected item and completed for the number already finished.

Leave the selected step visible on the surrounding page. The milestonechange event provides its name and position.

### Garden record

Each point carries an icon and date. Choose one to display the note from that day.

Set four or five memorable moments. Keep the subject of each icon near the middle of its transparent image.

Replace the garden dates and details with real entries. Try a short sequence before enabling a long scrollable record.

### Parcel route

An ordered route shows a current stop, completed stages and the next destination.

Use the completed value from the order history. Looking ahead to a stop never marks it complete.

Replace the sample arrival notes with accurate information. Keep long stop names in the detail line on phones.
