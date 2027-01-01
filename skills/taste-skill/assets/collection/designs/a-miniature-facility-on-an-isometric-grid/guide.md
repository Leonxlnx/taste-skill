---
name: a-miniature-facility-on-an-isometric-grid
description: "Build an independent artwork using a miniature facility on an isometric grid. Map the real facility to a small integer footprint."
---

# A miniature facility on an isometric grid

## Use the working template

A printing workshop replaces the reference plant. Successive print heads, a shared transport bed, paper feed, a maintenance rail and a moving overhead carriage all use one spatial scale.

Select a press with the pointer or arrow keys to lift its cover and see the cylinders. Edit the number and order of inks, the spacing between units, assembly height, grid, outlines, tilt and travel rate.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use one entry per physical station, in paper order. Choose one saturated color for each ink. Keep frame, service rails and sheet stock neutral. The number of stations controls every dependent length, including the beam and base.
- Check the far rail against the tops of the presses before increasing elevation. Use one narrow stroke across the machinery to keep its tiny joints legible. Remove the grid on a printed page with its own ruling.
- The scene is an illustrative installation with manually grouped parts and orthographic projection. It is not a manufacturing or safety diagram. Replace station names with short nouns that also make sense to a keyboard user.

## What to preserve

A production line is built from detailed machines, a rail, a gantry and small maintenance platforms on a pale isometric grid. The open front reveals the equipment inside. Small warning colors appear on a few moving parts.

## Implementation

Map the real facility to a small integer footprint. Leave one side open. Establish a shared scale for walkways, platforms and handrails. Place the main equipment before adding pipes, service runs and fasteners. Align connection ports in three dimensions. Use two or three flat materials per assembly, with just one consistent shadow direction. Give the primary operation the strongest contrasting finish and keep the structure quieter.

## Brand and content controls

Allow a footprint, units with port positions and heights, path list, selected operation, safety color, line weight, grid opacity, view elevation and export size. Supply a simpler level of detail for small placements.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Build a miniature letterpress workshop where the plate maker, ink station and drying racks are linked by the real paper path.

## Acceptance check

Check clearance for one operator along the main route, disconnected ports and the direction of shadows. Retain the identity of each station at half size.

## Reference

[Illoca](https://illoca.unseen.co/) · [Mobbin](https://mobbin.com/sites/sections/a67bb39c-e43c-4fac-abbf-7032b9bcde3c)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Stackprint · Druckwerk

Four ink stations move over a common paper feed alongside the local processing and source details.

Use one units entry for each illustrated ink with paint and plates. Set paper, ink, colors, station, angle, elevation, scale, grain, speed and extraLift. Keep gantry and rails on. Switch grid and lettering off. Use an inert drawing next to the real information and links.

Bring the inks of the finished poster back into view while explaining the local file boundary.
