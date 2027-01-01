---
name: integration-hub
description: "Build a selectable integration diagram that illuminates the route between a product mark and one of its partners."
---

# Integration hub

## Use the working template

A raised glass hub links a product mark to a set of named partners. The selected route lights the cable, its socket and the hub in the partner’s color. Every other mark and connection stays visible.

Choose a partner with a click, tap or arrow key. Change the central mark and partner artwork, set the order and tune the viewing angle, spacing and light.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Transparent marks work best. Switch on light for dark partner art, or centerLight for a dark hub mark.
- Automatic placement spaces the sockets around the hub. Choose manual to position them in a projected lattice. Reverse sends the light from the hub to that partner.
- Set speed to zero to freeze the light along the selected cable.

## What to preserve

The Spline reference uses a projected plane with small partner marks and illuminated connections to a translucent center. The hierarchy comes from scale, material and direction. Keep the product mark prominent. Every partner and its connection must still read when the light stops moving.

## Implementation

Ask for a product mark, a short name and a list of supported partners. Use transparent, licensed artwork. Name each partner and give it a distinct route color. Keep the labels outside the artwork so a viewer can identify unfamiliar marks. Confirm any product relationship before publishing an example.

Project each socket with a shared vertical scale. Model the center as a raised cylinder with a dark base, an emissive ring and a clear upper shell. Shade the rear and front separately. Place the hub mark where a rim cannot obscure it. Retain the supplied mark colors. Switch to a light surface when a dark mark would disappear against graphite.

Trace one curve per partner behind the physical sockets. Pair the selection color on the cable with the same light at the rim and hub. Cache the static material layers and composite the moving highlight over the exposed section of cable. In a motion-reduced view, use the same illuminated route and selected label.

## Brand and content controls

- Set `centerImage`, `centerName` and `centerLight`. Supply one to eight `ports` with `name`, `src`, `color` and `light`. An unavailable image uses the first character of its name. Square marks with transparent margins work well. Keep the bundled license notices when using the sample artwork.
- Use `first` for the one-based starting selection. A port’s `reverse` flag sends the traveling light outward. The default direction is toward the center. Set `speed` to zero for a still. Choose a readable `font`, an `ink` color for names and a dark `paper`. The three shared colors control highlights, rails and socket surfaces.
- In automatic layout, the array fills left and right columns in reading order. Edit `spread` for spacing. In manual layout, `x` minus `y` shifts a socket horizontally. Their sum shifts it vertically, scaled by `pitch`. Start from the four example positions and make small changes. Positions that would obscure another control or the hub fall back to automatic placement.
- Adjust `hub` for the center size, `iconSize` for partner artwork, `signal` for cable thickness, `grid` for the ground pattern and `brightness` for the light spill. Use the actual target dimensions when checking alignment. Long names truncate on the surface and remain available to assistive technology.

## Example adaptation

A development team presents a build tool in the center and four frameworks around it. Selecting a framework lights its path and the glass chamber in that framework’s accent color.

## Acceptance check

Choose each partner by pointer, touch and keyboard. Tab should land on the current partner. Arrow keys move through the list and Home and End reach the extremes. Verify that every original mark, name and rail remains identifiable with speed at zero. Try one, five and eight partners, a dark replacement logo, blank image fields and overlapping manual coordinates. Check touch targets at the narrowest size. Call the returned cleanup function before remounting.

## Reference

[Spline](https://spline.design/3d-design)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
