---
name: pulling-back-from-one-unit-to-a-full-array
description: "Build an independent effect using pulling back from one unit to a full array. Use one base model or consistent multi-angle cutouts."
---

# Pulling back from one unit to a full array

## Use the working template

A production batch of six-channel mixers appears as the camera withdraws. Eight registered views share the same footprint and the strip light follows the front row.

Scrub the camera path, edit the number of banks and rows and set each aisle. Replace the angle list with your own registered views or use a single transparent image.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply left to right angle samples in order. With the supplied models, each view occupies a 2.43-unit square. Set contact to place the mixer feet on the ground, then tune the pitch and lift together.
- For a quantity that needs to be counted, set inventory above zero. Set lanes to the maximum number across, drag right to include every unit and let the view arrange the rows at the available width. With inventory at zero the original lanes and rows fill the fixed plane. Use a straight front view at the middle of the angle sequence and a transparent foot at contact.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.
- In a counted inventory Featured picks one item by number, starting at 1. It stays in the foreground as its neighbours appear. Reserve a straight view for it and keep the remaining angles left to right. At zero all items use the shared views. Use Near scale 1 with Cutout on for a match to another full-size transparent image. Zero restores the standard starting distance.

## What to preserve

An isolated row of equipment fills the dark foreground. A wider view reveals evenly spaced banks stretching toward the horizon. A bright strip of floor beneath the closest row makes the depth of the set clear.

## Implementation

Use one base model or consistent multi-angle cutouts. Give the primary item a stable world position and derive neighboring positions from the actual footprint and aisle widths. Fit the opening camera to the front face. Pull it backward and raise it slowly while pitching toward the same floor point. Fade distant rows into haze and spread a low area light along the first row. Save geometry with instances or render three clear camera positions for a lightweight crossfade.

## Brand and content controls

Accept custom objects and dimensions, column groups, row counts, gaps, exceptions, spotlight position, exposure, floor material, camera path and scrub progress.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Show how an outdoor concert system grows from one modular cabinet into a complete, evenly spaced speaker installation.

## Acceptance check

Verify the visible unit count against the supplied data. Check for floor intersections and camera jumps. Keep a complete overhead view available without animation.

## Reference

[ON Energy](https://www.on.energy/) · [Awwwards](https://www.awwwards.com/sites/on-energy) · Site of the Day · Mar 9, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### mitgriff · Zwanzig Kisten

The center product holds its pose across the cut from the preceding film. The camera pulls back far enough to count a whole delivery.

Keep identical lens and scale across the angle views. Set featured to the one-based number of the head-on image, inventory to a positive count and nearScale to one. Drive distance via image:seek.

Allow fewer columns when width runs out. State the actual count and total as text and expose the whole order in the static view.
