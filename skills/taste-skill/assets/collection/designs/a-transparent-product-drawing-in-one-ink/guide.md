---
name: a-transparent-product-drawing-in-one-ink
description: "Build an independent artwork using a transparent product drawing in one ink. Begin with accurate, authorized product geometry or an orthographic illustration."
---

# A transparent product drawing in one ink

## Use the working template

A single ink traces visible contours and faint interior lines. The built-in twin-lens camera works without assets. Supply a small Wavefront OBJ to project your own product with the same interaction and palette.

Move horizontally or use the arrow keys to rotate the drawing. Move vertically to inspect its upper and lower surfaces. For external controls, set follow to false and dispatch image:seek on the mount container.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The viewing lens sits above the taking lens. Keep their axes aligned when revising the mount. The interior suggests the film path and mirror without modeling fasteners inside the shutter. Fine knurling and gear teeth simplify on narrow screens.
- Set drawing to inline OBJ text, with Y up and +Z facing the observer. Use indexed triangles or convex planar faces (f) for occlusion and polylines (l) for deliberate details. Keep the mesh light. Empty text restores the camera.
- For an OBJ, bearing sets the centre view and turn sets the full sweep in degrees. The built-in camera uses its narrower original range. Use interior 0 to hide occluded segments. Set label to a short accessible description.
- Dispatch a CustomEvent named image:seek with detail { x, y } on the element passed to mount. Both values run from 0 to 1. The optional y defaults to pointerY. A single number sets x. Passing null resets both axes. Use lag 0 to synchronise with another control.

## What to preserve

The same orange line describes the outer form of a robot, the joints, the internal mechanisms and even the ridges of the flexible cable. A pale ground shows through the shell, while the nearer edges carry the most weight.

## Implementation

Begin with accurate, authorized product geometry or an orthographic illustration. Choose a view that separates the functional groups. Classify edges into silhouette, visible seam, concealed detail and surface hatching. Give each class a consistent stroke width and opacity in the same ink. Draw hidden detail first and interrupt it at strong front contours. Build tone with short hatching following changes of curvature. Pair repeated details into families and remove subpixel lines in the smaller rendition.

## Brand and content controls

Allow a source drawing or model, view angle, layer visibility, line widths, hidden-line tint, hatch spacing, paper, ink and a highlighted subassembly.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Present the winding drum, carriage and cover of a small portable typewriter in oxidized blue ink on an ivory background.

## Acceptance check

Compare the result to the source object for geometric accuracy. Inspect dense regions at mobile width and keep an explicit list of omitted details.

## Reference

[Fauna Robotics](https://faunarobotics.com/) · [Mobbin](https://mobbin.com/sites/sections/557e481e-5a8b-4a0c-b5b2-32882c749f9e)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Kipp 40 · Projektion

The two curved steel arms resolve into a single silhouette in profile. The projection uses a simplified line model of the actual product.

Export the profiles and sweep centre lines as a Wavefront OBJ. Provide its text as drawing. Set the path from an elevated front view to a level side view using image:seek.

The front and side views explain where the two supports attach to the same pivot.
