---
name: one-continuous-illustration-across-two-devices
description: "Build an independent artwork using one continuous illustration across two devices. Draw the environment once in a coordinate space containing both displays."
---

# One continuous illustration across two devices

## Use the working template

A sunset over a teal bay continues behind a desktop window and a phone. A young whale peeks over the first frame and its flukes curl around the second.

Move horizontally or use the arrow keys to slide the phone across the bay. The shoreline, sun reflections and foreground waves stay aligned through the overlap.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Case files use a transparent opening. For a different frame, enter its width divided by height as aspect and measure x, y, width and height in fractions of the outer image. Radius uses the full height.
- Every display samples a single shared world. Draw scene details in that common space before clipping to a screen. Photo mode uses the same registration for your own landscape.
- Whale uses an original split illustration. Choose Images and replace the two transparent assets with the leading and trailing parts of a brand motif.

## What to preserve

A large desktop window and a smaller phone overlap. Purple hills align across both displays, while parts of a vivid orange character appear at the outer edges. The frame change is visible without interrupting the landscape.

## Implementation

Draw the environment once in a coordinate space containing both displays. Store the visible rectangles and bezel radii as fractions of the composition. Derive a crop matrix for each display from that same environment so the landscape stays registered as the phone moves. Render the far device first and the front device at a slightly different tint or magnification. Split a brand detail into foreground and rear masks so it disappears behind one bezel and reappears beyond another.

## Brand and content controls

Supply display outlines, screen bounds, overlap, focal point, master artwork, background layers, edge details, tint and optional continuous motion.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Continue a train line across a dispatch monitor and a traveler’s watch with an original train front and tail visible on opposite edges.

## Acceptance check

Measure the line at both sides of the overlap on resize. Keep front and rear masks in the right order and avoid scaling interface text independently of its device.

## Reference

[Firefox](https://www.firefox.com/en-US/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
