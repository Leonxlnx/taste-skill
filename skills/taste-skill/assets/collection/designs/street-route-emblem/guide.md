---
name: street-route-emblem
description: "Build an independent artwork using street route emblem. Fit a simple original outline over a licensed street network."
---

# Street route emblem

## Use the working template

A heart follows the connected streets of central Washington, DC. The street grid and water come from the U.S. Census Bureau. This decorative course is a drawing, with no travel directions.

Move horizontally or press the arrow keys to trace the course from its start. Edit the outline or supply a GeoJSON street network to calculate a new path.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a GeoJSON FeatureCollection with a west, south, east, north bounding box and connected LineStrings. A shared point at a crossing is essential. The route follows the largest connected local street graph.
- Place outline points and names as fractions of the map from its top left corner. Leave room for several intersections across narrow indentations. Finish with the close switch to join the last point to the first.
- The stock names and park washes describe Washington. Replace the names if you use another city. Park washes disappear on a custom map.

## What to preserve

A red course traces a recognizable angular mark across a pale city map. Small stepped jogs describe the actual city blocks along its diagonal edges. The corners follow the local streets.

## Implementation

Fit a simple original outline over a licensed street network. Rotate it to align its longest edge with a local avenue. Pick nearby intersections for the corners, then connect successive waypoints along street segments using a cost that penalizes perpendicular deviation from the target line. Inspect the result for backtracking. Draw the final course over a desaturated, low-contrast basemap with round joins and a clear start marker.

## Brand and content controls

Offer a location, vector outline, simplification tolerance and route color. Increase the target footprint until narrow internal gaps span several streets.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

A book festival can trace a stylized open book across the blocks surrounding its library.

## Acceptance check

Check that the silhouette reads at thumbnail scale and that intersections register at every zoom. Label decorative routes explicitly when they have no verified travel directions.

## Reference

[Strava](https://stories.strava.com/articles/how-hard-is-it-to-make-strava-art)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
