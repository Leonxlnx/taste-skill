---
name: inclined-orbits-with-transparent-beads
description: "Build an independent artwork using inclined orbits with transparent beads. Create circular tracks on a tilted plane and position each object by phase along its own radius."
---

# Inclined orbits with transparent beads

## Use the working template

Kiln-colored beads ride a tilted system of foils and fine tracks. Their rim light, reflections, soft cores and transmission come from a shared glass study. The broad foreground foil and individual collars pass around the beads in depth.

Sweep horizontally to advance the orbital phases or vertically to tilt the plane. Edit the glass colors, sizes, elevation, pace, speck count and collars. A transparent image can sit on any bead.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Track indices start at zero. Use −1 to hold a bead at the origin. Radius is measured against the scene width and Lift offsets a bead along the plane normal.
- Choose Ember for a luminous center, Glass for a clearer body, Band for a striped shell and Opal for a satin finish. The light source is shared across the collection.
- Clearance checks pairs over a full orbit. A later bead can shrink or move to the nearest free phase. A coincident stationary duplicate is omitted. Use zero to keep deliberate overlaps.
- Set a collar above 1.15 for a visible ring, or use zero to remove it. Fit caps the magnification to keep each bead and its collar in frame for a full turn.

## What to preserve

A large translucent red orb leads several smaller colored bodies against a pale ground. Thin ellipses, specks and one or two wider rings cross the view on a tilted axis.

## Implementation

Create circular tracks on a tilted plane and position each object by phase along its own radius. Split the tracks at intersections with the spheres so hidden portions disappear. Keep a single directional light for all bodies. Add colored transmission at their centers and a small shared reflection near the lit rim. Thin out distant specks in screen space.

## Brand and content controls

Choose the number and sizes of bodies, track elevation, material tint per group, symbol decals, angular velocity and which bodies carry rings. Reject size combinations that overlap for most of a turn.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Give a glass studio one central amber piece surrounded by cobalt, olive and rose samples.

## Acceptance check

Check depth order through a complete revolution and preserve at least one unobstructed view per object in a still.

## Reference

[The Monolith Project](https://themonolithproject.net/) · [Awwwards](https://www.awwwards.com/sites/the-monolith-project) · [Recording](https://www.awwwards.com/inspiration/intro-the-monolith-project) · Site of the Day · Nov 26, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
