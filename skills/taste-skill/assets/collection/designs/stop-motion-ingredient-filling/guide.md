---
name: stop-motion-ingredient-filling
description: "Build an independent effect using stop-motion ingredient filling. Shoot a locked sequence of a clear vessel at successive fill levels, retaining the same camera and softbox positions."
---

# Stop-motion ingredient filling

## Use the working template

A stop-motion sequence stacks orange and lemon slices behind a transparent bottle. The studio render stays registered as the recipe changes. The export includes editable glass and cap geometry for Blender.

Scrub horizontally to set the fill. Slide vertically to change how tightly the slices pack. Control the lens crop per ingredient, stack count, tint, dwell time and glass shine.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace image with a transparent vessel and profile with its inner contour in a 1000 by 1000 coordinate system. The alternative supplied jar has its own profile in the ingredient-pattern example.
- For each fruit give x and y as fractional positions, and radius as a fraction of the image’s shorter side. Use circular cross-sections with little background around the edge.
- For another glass finish, open the export and run the Blender command in THIRD-PARTY-NOTICES.txt. Keep the final crop at 0.76 width to height.
- Registered mode reveals an existing transparent product image in steps from fillStart to fillEnd. Reverse these heights to fill from the foot. For a page timeline set follow to false and speed to zero, then dispatch image:seek on the container with a fraction. Pass null to release it.

## What to preserve

A transparent bottle alternates between empty, partially filled and packed with distinct red, yellow and green layers. Its cap, glass highlights and position stay registered while the ingredients change in conspicuous steps.

## Implementation

Shoot a locked sequence of a clear vessel at successive fill levels, retaining the same camera and softbox positions. For a layered build, trace the inner contour and stack ingredient cutouts from the bottom. Shape each top edge around individual pieces. Keep reflections, shoulder distortion and the cap on a common foreground plate. Advance by whole frame indices and dwell on the complete mixture.

## Brand and content controls

Accept ordered ingredient layers, an interior mask, a stable reflection pass, fill stops and hold times. Size larger ingredients to fit the narrowest occupied part.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Pack a glass tea caddy with citrus peel, rose petals and rolled leaves in five steps.

## Acceptance check

Compare the cap position at every step. Provide an ingredients list and a still final frame when motion is reduced.

## Reference

[Bucks Sauce](https://buckssauce.com/) · [Awwwards](https://www.awwwards.com/sites/bucks-sauce) · [Recording](https://www.awwwards.com/inspiration/bottle-stop-motion-animation-bucks-sauce) · Site of the Day · Jul 3, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Zisch · Drei Schichten

Reveal the surfaces of a single striped ice pop from its rounded tip to its base.

Set registered true, steps to three and give the start and end heights in fractions of the cutout. The stick stays visible. Host pages set image:seek with a normalized fraction.

Each stop exposes the next ingredient and remains aligned with the text cutout.
