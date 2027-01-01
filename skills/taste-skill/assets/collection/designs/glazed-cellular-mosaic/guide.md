---
name: glazed-cellular-mosaic
description: "Build an independent background using glazed cellular mosaic. Generate Poisson-distributed seeds with a local spacing range of roughly 1 to 2.2."
---

# Glazed cellular mosaic

## Use the working template

A tessellation of hand-rounded shapes shares a warped grout network. Cobalt pigment pools among bottle-green cells. A shallow wash catches two patches of light across the joints.

Change cell size, lead line width, porosity, relaxation and glaze density. Regenerate the cuts with a seed and optionally let the light move over the fixed tiles.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The cell perimeter is built from shared bisectors. Increased relaxation gives more regular hexagons.
- For hand-stained tiles, combine a small curve with high jitter and fleck. The first six colors define the pigment range.

## What to preserve

Teal and lapis cells fit tightly around irregular cream seams. Broad translucent bands cross the joints, and small inky specks, softened edges and faint brush texture vary from piece to piece.

## Implementation

Generate Poisson-distributed seeds with a local spacing range of roughly 1 to 2.2. Relax once, compute Voronoi polygons, then subdivide and gently perturb shared edges before shrinking each polygon for grout. Round corners slightly. Sample a low-frequency pigment field at cell centers and vary opacity per tile. Layer directional dry-brush grain, a few dark inclusions and two large transparent washes across neighboring cells to bind the surface.

## Brand and content controls

Control cell scale relative to the shorter side, grout color, curvature, pigment pools and the percentage of translucent pieces. Derive swatches from a supplied landscape.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

For a coastal bathhouse, pool pale celadon around a cobalt spring and increase the tile size toward the shore.

## Acceptance check

Check three-way junctions for pinholes. Keep grout above one device pixel and let some cells pass fully beyond each crop.

## Reference

[Anthropic](https://www.anthropic.com/research)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
