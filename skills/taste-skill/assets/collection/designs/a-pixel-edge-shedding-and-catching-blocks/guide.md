---
name: a-pixel-edge-shedding-and-catching-blocks
description: "Build an independent effect using a pixel edge shedding and catching blocks. Snap a divider to an integer grid."
---

# A pixel edge shedding and catching blocks

## Use the working template

An integer grid turns a solid divider into a live edge. Each square that leaves the skyline opens a matching hole in the fill. The solid base stays usable as part of the next surface.

Drag across the surface to free and recapture blocks. Set the pitch, quiet area, release height, density and accent frequency. Reverse the edge or leave the empty areas transparent.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- When the edge joins two sections, set the fill to the next section’s exact color. Set accent to zero for a two-ink result. Keep the lower quarter free of holes.

## What to preserve

The top edge of a solid mint strip steps up and down in square units. A few dark holes open just below it and isolated small mint cells jump above it. The field changes locally without disturbing its solid base.

## Implementation

Snap a divider to an integer grid. Generate a low, continuous skyline with a seeded sequence of small height steps. Pick a sparse set of surface cells near the pointer or active index. Temporarily remove each from the solid shape and draw it one to three rows higher, then ease it back into the vacated position. Keep the upper travel lane free of content.

## Brand and content controls

Expose colors, cell pitch, base height, noise seed, number of active columns, burst radius, jump height, delay and focus position. Allow horizontal or vertical attachment to an existing surface.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Make a pixelated shoreline that lifts near a highlighted coastal measurement and settles after the value changes.

## Acceptance check

Check for fractional seams at different zoom levels. Keep a solid base at every frame and provide a static edge without pointer activity for reduced motion.

## Reference

[Walrus](https://walrus-new.webflow.io/) · [Awwwards](https://www.awwwards.com/sites/walrus) · [Recording](https://www.awwwards.com/inspiration/interactive-header-walrus) · Site of the Day · Sep 18, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Taste · Übergang

Turn the Site of the Day pixel boundary into an independent transition controlled by the chosen palette.

Set pitch, height, density and roughness according to the size of the break between two sections. Shift base to move the boundary without changing the block size. Use reverse or transparent when the adjoining surface supplies a fill.

Carry the selected brand color through the last edge of the gallery.

### sprung · Abrisskante

A row of small square perforations leaves the green desk and resolves into the dark proof surface. The transition keeps every QR module outside the moving field.

Match the upper and lower colors to adjoining sections. Reserve at least six rows of square cells in the height.

Turn off pointer following and let the existing ambient cycle run only while the edge is visible. The client can go straight to the working code with an anchor.

### Voxtral · Le papier

The dark sound field ends where the pale paper of the transcript begins. A few orange cells carry the light from the station.

Select the page surface above as the base and the colour of the next section as the dominant square fill. Reserve the second tone for occasional cells.

Give the edge a short, wide strip. Use sufficiently coarse cells at phone size and test the join with the next section when movement stops.
