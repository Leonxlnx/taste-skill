---
name: a-continuous-wire-path-through-an-isometric-cube
description: "Build an independent artwork using a continuous wire path through an isometric cube. Start with three basis vectors for an isometric lattice."
---

# A continuous wire path through an isometric cube

## Use the working template

A photographic print lab folds into a plum wire cube. A strand traces the film, printer, splitting prism and camera in sequence before sweeping around an aperture.

Tilt the drawing to inspect a crossing. Edit level heights, route points and inline symbols. Reverse the light along the same path or replace individual symbols with transparent images.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Route coordinates use the same units on all axes. Level chooses a height from the Levels list, starting at zero. Channel and Opacity color the outgoing section.
- Count route segments from zero. Place a station between zero and one on a straight segment. Set Face to wall or roof and choose camera, film, printer or prism. An image replaces the selected outline.
- Keep the angle near 45 degrees for equal space on both faces. Gap controls the clearance under a crossing. Use Speed zero to hold the pulse at the selected Phase.

## What to preserve

The top of a transparent cube turns into a sweeping arrow. Fine paths travel between its faces, passing a cloud, cog and lock. The lines briefly disappear at crossings, with brighter edges pulled forward.

## Implementation

Start with three basis vectors for an isometric lattice. Route a continuous path between a few meaningful stations in three dimensions. Project both the line and any symbols with the same basis so corners stay consistent. Split overlaps at the exact intersection, sort by depth and open a small gap in the lower segment. Round bends locally and carry the brightest stroke through the active route. A small moving marker can traverse the path by physical distance.

## Brand and content controls

Accept route points or a list of connections, level count, icon files, face assignment, gap length, elbow radius, accent colors, line weight and travel direction.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Thread a parcel between drawing, printing and finishing stations in an isometric print workshop, using a single ink line on plum.

## Acceptance check

Check the projected path against the underlying connectivity. Keep unrelated crossings separate, paired endpoints readable and a static alternative available.

## Reference

[1Password](https://1password.com/developers) · [Mobbin](https://mobbin.com/sites/sections/98769065-437c-4aec-a6f9-ba422a7f6b59)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
