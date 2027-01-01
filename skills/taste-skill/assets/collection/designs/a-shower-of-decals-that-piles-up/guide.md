---
name: a-shower-of-decals-that-piles-up
description: "Build an independent effect using a shower of decals that piles up. Trace a small convex collision hull or a compound of circles for each transparent image."
---

# A shower of decals that piles up

## Use the working template

A small rigid-body solver drops sea creatures around editable type. Each has a separate contact profile, mass and spin. The simulation comes to rest and can be replayed or disturbed by hand.

Grab and release an animal to move it. Tap empty water or press Enter to replay. Set the word, species list, sizes, fall rate, gravity, bounce and contact shapes.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply transparent pictures with a little breathing room. Shape accepts round, wide, tall or diagonal. Size is a multiplier for the individual image.
- Densely packed bins use smaller pieces so the line of text stays visible. Both reduced motion and initial position use a precomputed slice of the same simulation.

## What to preserve

Illustrated pieces fall from the top over a large number, turn as they collide and settle along the floor. Individual pieces have different profiles, including rings, a wedge and a flower.

## Implementation

Trace a small convex collision hull or a compound of circles for each transparent image. Spawn above the viewport with seeded horizontal offsets, angular velocity and short intervals. Integrate in fixed steps, enable moderate friction at the floor and put slow bodies to sleep. Stop births as soon as the pile reaches a protected area.

## Brand and content controls

Supply decal files, approximate hulls, scale distribution, wind, gravity, restitution, seed and maximum pile depth. Use visual mass when choosing body weights. Leave most of the headline unobstructed.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

For a listening club, drop record labels, ticket stubs and adapter rings from the upper corners onto the bottom tenth of the stage.

## Acceptance check

Keep the simulation bounded after tab suspension and after resizing. For reduced motion lay out a fixed pile with the same seed.

## Reference

[Ctrl](https://ctrl.xyz/) · [Awwwards](https://www.awwwards.com/sites/ctrl) · [Recording](https://www.awwwards.com/inspiration/sticker-rain-ctrl) · Site of the Day · Aug 27, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
