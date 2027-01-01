---
name: stippled-gear-train
description: "Build an independent artwork using stippled gear train. Draw one tooth with a narrow crown, repeat around a pitch circle and offset the smaller gear by half a tooth."
---

# Stippled gear train

## Use the working template

The two bevelled wheels use a shared tooth pitch and half-tooth offset. A ribbon travels on a second plane above them from a driving hub to an independent return pulley.

Drag or use the keyboard to turn the drive. Choose the ratio with two tooth counts, move the return axle, set the thickness, screen angle and belt width, then recolor the two materials.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start between 12 and 22 teeth. The pulley uses the same radius as the big hub for constant belt travel. Set an angle that separates its silhouette from the idler.

## What to preserve

A copper belt loops over two blue hubs in front of a pair of meshed gears. Coarse stipple breaks up the shadows on the teeth and a second strip curls away from the lower pulley.

## Implementation

Draw one tooth with a narrow crown, repeat around a pitch circle and offset the smaller gear by half a tooth. Extrude both faces a little less than one tooth length. Route the belt between two raised hubs using their exterior tangents and complete the loop with arcs. Tilt the entire assembly under an orthographic camera. Threshold fine noise against the diffuse shading to separate three ink tones on each material.

## Brand and content controls

Expose tooth pitch, diameter ratio, belt thickness, viewing angle and two spot colors. Emboss a small client symbol on a pulley face.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Use petrol gears and a saffron belt for an automated bookbinding service, with a folded leaf on the drive wheel.

## Acceptance check

Check meshing from above, even contact at the pulleys and distinct teeth at icon size. Keep grain stable when resizing.

## Reference

[Kit](https://kit.com/) · [Mobbin](https://mobbin.com/sites/sections/405dbbde-53fe-4ea6-ae74-65860c3b8534)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
