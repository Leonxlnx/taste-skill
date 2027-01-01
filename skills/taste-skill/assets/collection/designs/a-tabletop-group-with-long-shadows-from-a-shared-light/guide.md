---
name: a-tabletop-group-with-long-shadows-from-a-shared-light
description: "Build an independent artwork using a tabletop group with long shadows from a shared light. Set a plane in real units, place a main object near its top and protect an empty area below it."
---

# A tabletop group with long shadows from a shared light

## Use the working template

A mixing desk, two sample pads and a pair of machined dials surround a pool of open tabletop. Each cast shadow expands from the same low light above the desk.

Move the light across the table with the pointer or arrow keys. Watch the long shadows move in different directions while the contact shadows stay put.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- A transparent WebP or PNG works best. Outer transparent pixels are measured once at load time. Keep real contact shadows out of the source image.
- The first item occupies the head of the table. The other objects sit on an arc in list order, with tilt measured in degrees and size measured against the table width.
- Elevation multiplies the cast distance. Increase softness for a broader light and reduce cable count for an unconnected object.

## What to preserve

A hub at the top is surrounded by four smaller controllers. Seen from overhead, the objects form a loose circle around a patch of open table. Their long shadows fan out from a common light above the hub.

## Implementation

Set a plane in real units, place a main object near its top and protect an empty area below it. Arrange the secondary objects along an adjustable arc, pointing related details inward. Use shallow geometry or a depth image for each object. Project the top contour away from a single low area light, widening the penumbra as the shadow leaves the base. Keep a tight, darker contact pass and let the large shadows run out of frame. Reserve a path for cables if present.

## Brand and content controls

Supply object masks, dimensions, elevations, angles, arc extents, floor finish, light position and size, center clearance and optional labels.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Assemble a tabletop field recording kit with a recorder at the head and microphones, headphones and a windscreen below it.

## Acceptance check

Change the object count from two to six. Check contact, shadow direction and the protected center at both square and wide sizes.

## Reference

[Analogue](https://www.analogue.co/3d)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Ofen Drei · Six toppings

Move the light across six ingredients seen from overhead.

Keep the middle of the counter open for a title. The tomato, herbs, cream cheese, radishes, fig and butter belong to three recipes.

Set the object scale and shadow length as a group. The light crosses the food as the next serving suggestion enters the page.
