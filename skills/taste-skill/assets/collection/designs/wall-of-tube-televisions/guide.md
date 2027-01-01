---
name: wall-of-tube-televisions
description: "Build an independent gallery using wall of tube televisions. Model a family of deep boxes with inset rounded screens."
---

# Wall of tube televisions

## Use the working template

A functioning stack of seven CRT monitors. Each channel has its own phosphor tint, bezel, placement and scan timing. Lighting follows the selected channel.

Select a television to bring up its picture. Adjust each set’s center, case width and rotation. Change the picture curvature, scan contrast, saturation, grain and spacing.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- X and y are fractions of a fixed scene, so cases meet in the same place at tablet and phone sizes. The last item sits closest to the viewer.
- Use stills with clear light and dark shapes. Set speed and scanline to zero for a display without a moving scan beam.

## What to preserve

An uneven stack of six dark televisions displays different monochrome pictures. Several have thick rectangular housings while the smallest foreground monitor has rounded corners. Their lit screens cast faint pools onto a dark floor.

## Implementation

Model a family of deep boxes with inset rounded screens. Bow each screen gently outward and surround it with a stepped charcoal bezel. Pack a lower row of varied widths on a common floor, then place smaller units on supported spans. Pull one compact set forward. Map independent stills onto the glass, clamp bright values, and add subtle scan lines and a low-frequency reflection. Use a weak light spill under the brightest units.

## Brand and content controls

Accept media, shell dimensions, screen curvature, monochrome tint and a designated lead channel. Choose crops around each subject before fitting the glass.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Display field footage from a night railway survey on blue-gray sets with one amber signal feed.

## Acceptance check

Check that every case rests on a surface and no screen is fully obscured. Offer a clean selected view with text alternatives.

## Reference

[basement studio](https://basement.studio/) · [Awwwards](https://www.awwwards.com/sites/basement-studio-3) · Site of the Day · Apr 25, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
