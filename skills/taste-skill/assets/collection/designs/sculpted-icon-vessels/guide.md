---
name: sculpted-icon-vessels
description: "Build an independent artwork using sculpted icon vessels. Design each illustration on a square artboard with the same optical footprint."
---

# Sculpted icon vessels

## Use the working template

The insert and glazed vessel are separate assets. Four new porcelain models use the same camera and light rig. Each has a transparent front plate so an uploaded object can settle inside the opening.

Select an insert to pull it up. Change the model per item with Form (0 folder, 1 envelope, 2 speech bubble, 3 tray), swap its contents and rotate or resize it. Adjust the whole set with the column and light controls.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start with a high-quality cutout. The cavity and lip images must match. See models/pockets.py for the four modeled pieces and the render passes. Match their square crop and camera if using a custom vessel.

## What to preserve

Sixteen pale emblems have a common sculptural language. Each outer shape describes a container such as a folder, envelope or speech bubble. Colored objects sit inside, tuck behind edges or reach over the rim.

## Implementation

Design each illustration on a square artboard with the same optical footprint. Split the shell into back, shallow inner cavity and overlapping front lip. Render broad matte white bevels under a shared light. Place two or three saturated inserts at different depths, clipping the lower ends behind the lip. Add contact darkness where inserts touch the shell and a separate diffuse shadow underneath.

## Brand and content controls

Provide shell paths, cavity masks, insert geometry, accent materials and overlap depth. Keep one recognizable contour per topic and a consistent viewing angle.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Give a cooking school white ceramic vessels holding a checked napkin, citrus wedges or a folded recipe slip.

## Acceptance check

Inspect the family at 64 pixels. Remove fine decorations before shrinking structural rims. Verify each silhouette on both ivory and dark surfaces.

## Reference

[Microsoft](https://microsoft.design/articles/embracing-vibrant-universality-in-fluent-illustrations/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Relay · Dateimappen

Select one of four real folder inserts to save the icon, wordmark, link card or launch screen independently of the ZIP.

Use the same folder backImage and frontImage for the four items. Supply a preview derived from each output with form 0. Set columns and phoneColumns to 2. Adjust insertScale per file and set tilt, angle, scale and travel for the handoff. Bind the chosen item to the individual PNG export.

Make the contents of the eight-file kit recognizable and let the visitor keep just one result.
