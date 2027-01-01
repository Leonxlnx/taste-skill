---
name: a-mark-woven-from-columns-of-tiny-symbols
description: "Build an independent artwork using a mark woven from columns of tiny symbols. Use an alpha silhouette for coverage and optional vector paths for local direction."
---

# A mark woven from columns of tiny symbols

## Use the working template

An orbital seal is typeset from tiny travel marks. Solid strokes carry the long runs. Arrows, forks and stars turn at the edges of the planet and circulate around its border.

Sweep across the seal or use the arrow keys to advance the current. Move vertically to turn the stamps. Space pauses the travel. Replace the silhouette, change the alphabet and choose a single ink for print.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a closed path for each stamp. Point its tip upward. Each outline is measured before fitting it into a cell. The first stamp sets the body of the runs and the next stamps articulate the edges.
- Choose Guided and position line segments in the unit square around the seal. A guide’s reach controls how far its bearing extends. The border has its own clockwise direction.
- Reduce the column count for a coarse print. A direct rendering of the parent mark takes over below the detail cutoff so the small version keeps its open counters.
- Set Mode to Text for editable letters. In Image mode choose Alpha for transparent logos, Dark for dark marks on white or Light for reversed marks. Tune the threshold to keep counters open.

## What to preserve

Small white arrows in closely spaced columns form a square border, eye shapes and a curved mouth on black. The direction of the marks changes between parts of the drawing.

## Implementation

Use an alpha silhouette for coverage and optional vector paths for local direction. Fit a grid using actual symbol bounds. Evaluate coverage at several points per cell. Choose a continuous run of stamps for thick regions and a sparse run for thin diagonals. Rotate each stamp along a nearby guide path or alternate by semantic region. Keep small gaps between cells so the individual symbols remain identifiable.

## Brand and content controls

Supply the parent mask, stamp alphabet, orientation fields, spacing, threshold, alternating color, grid offsets and motion direction. Allow one-color print output.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Build the outline of a courier's postage seal from small travel marks following separate inbound and outbound lanes.

## Acceptance check

Check at full and quarter size. Preserve holes and corner turns, remove isolated noise and switch to the mark itself at sizes where stamps would disappear.

## Reference

[FREITAG](https://freitag.ch/) · [Mobbin](https://mobbin.com/sites/sections/e4bb7848-25ac-40bd-9669-d8abf35b983c)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
