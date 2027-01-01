---
name: illustrated-characters-entering-through-objects
description: "Build an independent artwork using illustrated characters entering through objects. Start with original character drawings, a foreground rim and a separate rear cavity for each prop."
---

# Illustrated characters entering through objects

## Use the working template

A photographer dives through a yellow camera lens and appears in an instant print, holding a smaller print aloft. Turning bands recede into both openings while separate rims crop moving legs and sleeves at their actual points of contact.

Move horizontally or press arrow keys to pass through the lens. Change the cast and inks, show either side alone or reorder the two scenes. The small photograph accepts your own image.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replacement figures should have transparent backgrounds. Center the waist just above the lower edge so the portal can mask it naturally.
- Choose a single scene for a square host. Two scenes stack in tall areas and play side by side in landscape.

## What to preserve

Two whimsical figures seem to pass through physical devices. On the left a pair of legs sticks through an open machine. On the right a face emerges through a small rectangular aperture beneath another figure. The drawing style and restricted palette unify both ends.

## Implementation

Start with original character drawings, a foreground rim and a separate rear cavity for each prop. Define an entry plane and an occlusion mask aligned with the actual opening. Split the figure at its contact with the plane so the nearer limbs can break the edge while the hidden part stays clipped. Add an inset shadow and a narrow contact shadow under the visible limb. Use matching line weights and lighting across poses. Drive an optional entrance along the opening’s normal.

## Brand and content controls

Expose characters, props, entry masks, limb order, opening angle, pose, palette, reveal depth, alignment and idle motion.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Illustrate a printmaking program with a paper bird stepping out from beneath the platen and a second figure lifting a trimmed sheet.

## Acceptance check

Check occlusion at half emergence and the final pose. Keep each scene usable independently, with a single still pose and a descriptive text alternative.

## Reference

[Sentry](https://sentry.io/welcome/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
