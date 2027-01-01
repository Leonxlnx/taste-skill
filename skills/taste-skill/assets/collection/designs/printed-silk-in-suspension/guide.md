---
name: printed-silk-in-suspension
description: "Build an independent artwork using printed silk in suspension. Start with a square mesh and preserve rest-space UV coordinates."
---

# Printed silk in suspension

## Use the working template

The scarf uses a museum textile, a new nested stripe repeat and an optional central mark. Print, highlights and hem follow the same projected surface with two crossing waves and a lifted corner.

Upload a square design and an optional transparent mark, set the repeat, dye the hem and change the angle, fold amplitude, camera pitch and sheen. Drag to redirect the air flow.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start with a seamless pattern. Use one repeat for a centered illustration. Keep your artwork away from the border if you also want the rolled edge.
- To let a scroll position lift the fabric, turn follow off and set speed to zero. Dispatch image:seek with detail.x and detail.y between 0 and 1 on the mount. Release with null detail.

## What to preserve

A square scarf hangs diagonally in open space. A dark border follows its gently curled corners. Added illustrations and a fine repeating pattern follow the same cloth folds and pass through the same bands of reflected light.

## Implementation

Start with a square mesh and preserve rest-space UV coordinates. Apply two low, crossing ripples and slightly lift one corner. Paint a base dye, fine repeat, original central motifs and an inset border into a single texture. Sample it on both faces. Use directional sheen, subtle weave normals, a thin rolled hem and a broad shadow on a neutral plane below.

## Brand and content controls

Provide artwork layers, repeat pitch, border width, cloth dimensions and weave direction. Size the border in fabric coordinates so perspective naturally compresses the far edge.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Print an orchard’s seasonal pears and leaf studies over a fine green trellis.

## Acceptance check

Verify the border stays continuous at the corners and the print stays attached when folds change. Supply a flat proof for inspection.

## Reference

[Gucci](https://foulards3d.globaltech.gucci/) · [Awwwards](https://www.awwwards.com/sites/the-art-of-silk) · [Recording](https://www.awwwards.com/inspiration/foulard-creation-the-art-of-silk) · Site of the Day · May 18, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Kante · Fensterkaro

A large square of windowpane check rises and settles across the page as the heading joins above it.

Replace printed artwork with one scan and use a narrow hem from its border yarn. Drive image:seek from section progress. Use a single pose for reduced motion.

The coloured threads remain visible as the surface curves, illustrating the warp and weft.

### Relay · Stoffmuster

Turn a moving piece of linen carrying the current single-ink print and app name. Change the threshold to update the fabric and the transparent file.

Give image the local linen and centerImage the current print with its app name. Use repeat 1 and set the colors for the hem. Tune angle, elevation, scale, speed, folds, swell, light, weave and grain. Reprint when the threshold, ink polarity, name or color changes.

Show how the same one-color graphic will read on a physical surface.
