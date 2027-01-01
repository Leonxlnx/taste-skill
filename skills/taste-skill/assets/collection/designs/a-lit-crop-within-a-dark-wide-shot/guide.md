---
name: a-lit-crop-within-a-dark-wide-shot
description: "Build an independent gallery using a lit crop within a dark wide shot. Project the image once using its focal coordinates."
---

# A lit crop within a dark wide shot

## Use the working template

A room photograph and its light box share the same crop. The lit square moves with the pointer and the next detail appears just before its surroundings.

Point to move the light, select a side to advance or swipe through interiors. Change the frame proportions, dimming, follow distance and type placement.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Place the initial center at the architectural detail you want to show. The letter size is relative to stage height. Empty names remove the title.
- The bright crop stays registered as the image changes. A sequence of related interiors makes it easier to follow the incoming picture.

## What to preserve

Interior photos cover a wide frame under a dark veil. At the center, one bright near-square detail aligns with the image behind it. Large project lettering crosses the lower edge.

## Implementation

Project the image once using its focal coordinates. Apply an even dark layer with a rectangular cutout in the center. For the next item, prepare an independent media and mask pair so the incoming crop can lead the surrounding photo by a few frames. Anchor the title baseline to the lower edge of the lit area.

## Brand and content controls

Expose focal point per photo, detail aspect, width, tint, project name, tracking and delay. Adjust the visible area for near-square media so the inset retains the main subject.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Show the difference between natural and lit stone in a quarry survey, with small location names across the lower seam.

## Acceptance check

Check both sides of the cutout for precise registration and keep the heading legible against either exposure. Offer a motionless change.

## Reference

[Andrea Diego](https://www.andreadiego.es/) · [Awwwards](https://www.awwwards.com/sites/andrea-diego) · [Recording](https://www.awwwards.com/inspiration/projects-gallery-andrea-diego) · Site of the Day · Apr 26, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Gegenzug · Restlicht

Follow one dancer through a moving strip of light.

Use a single portrait with the dancer and shadow inside the frame. Retain the tonal range behind the light.

Move the lit area from the shadow toward the dancer as the image crosses the viewport. Leave the original still intact in reduced motion.
