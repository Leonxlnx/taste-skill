---
name: luminous-particles-along-solid-edges
description: "Build an independent artwork using luminous particles along solid edges. Prepare a small family of meshes using the brand's actual geometry."
---

# Luminous particles along solid edges

## Use the working template

A family of acoustic structures appears in amber light on blue black. The grains lie on a common staggered lattice, with bright seams resolved from the visible faces of each mesh.

Drag or use the arrow keys to orbit the set. Adjust the grain, turn a single shape into a standalone emblem, or paste the vertices and faces of a small OBJ model into any mesh field.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use Frame for an open armature, Louvers for horizontal fins, Wells for a two-way grille and Steps for a diffuser. Parts changes the number of repeated elements. Wall is the fraction of a unit occupied by a rib.
- A custom OBJ takes precedence over the built-in form. Supply v and f records only. Use consistent winding, positive indices and up to 3,000 triangles.
- Choose inks from dimmest to brightest. The sample count controls the lattice across each structure. Turn the model slowly to check that front edges conceal rear edges.
- For a scroll-controlled turn, set follow to false and send image:seek to the root. Give detail.x a number between 0 and 1 for the orbit. Set detail.y for the elevation. Release with null. Keep speed at zero for a held pose.
- To use your own models, put Wavefront OBJ text with positive indices into each item's mesh. Keep below 3000 triangles and 5000 vertices per item. The optional solid.mjs tool in the workbook builds compatible meshes from measured parts.

## What to preserve

Four different geometric primitives share the same scale of glowing grain. Their edges read as bright lines while the faces recede to sparse green points. The hollow one remains legible even next to much denser forms.

## Implementation

Prepare a small family of meshes using the brand's actual geometry. Unitize their projected diagonals, extract silhouette and crease edges, then scatter a denser band of samples along those lines. Apply a second, coarser pass by triangle area. Test samples against a depth buffer and dim occluded ones. Accumulate light in linear color and keep dot centers sharp in the final blur pass.

## Brand and content controls

Supply mesh list, view angle, crease threshold, seed, edge budget, fill budget, hue stops, background, spread and spacing. Permit one standalone object as well as a row.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Represent an acoustic block, a perforated screen and a diffuser with three levels of yellow grain on ink blue.

## Acceptance check

At thumbnail size check that holes stay open and faces keep distinct values. Normalize brightness as pixel density changes.

## Reference

[Modal](https://modal.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Grok · Project objects

Three objects stand for the example notebooks. A ray of light catches the camera body, the handrail and the open laptop as they turn.

Use solid.mjs to assemble an object from boxes, rounded plates, rings and measured beams. Pass Wavefront OBJ text with positive indices as mesh. Start with the silhouette and verify the material at phone size.

Set phoneColumns to 1 to make a vertical list. For linked scroll, turn off follow and speed, then supply a normalized orbit and elevation with image:seek. Preserve the captions and links outside the canvas.
