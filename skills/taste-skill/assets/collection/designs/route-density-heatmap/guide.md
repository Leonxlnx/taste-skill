---
name: route-density-heatmap
description: "Build an independent data using route density heatmap. Project aggregated public route segments into the same local coordinates as a subdued basemap."
---

# Route density heatmap

## Use the working template

A heat field adds trip counts on coincident edges. Two blur radii distinguish broad corridors from their narrow, high-intensity cores. Both time windows use the same color key.

Change the active time slice. Edit endpoint locations, route pairs, counts and label positions. Adjust the resolution, heat radius, palette and saturation ceiling.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each from and to value indexes a crossing, starting at zero. Phase zero is morning and one is evening. Route weights here are synthetic, not traffic counts.
- Use one maxLoad for comparisons. An entry with weight zero contributes no heat. Share aggregate statistics without individual travel histories.
- The Washington, DC basemap uses the U.S. Census Bureau [street network](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer) and [water features](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer). It ships in the module with no runtime map calls.
- To replace the area, provide geoJSON as a serialized FeatureCollection with a west, south, east, north bbox. Each LineString or MultiLineString is a road. Mark larger roads with properties.major. Polygon and MultiPolygon draw water. Place overlays using x fractions from west to east and y from north to south.
- Locations and data are illustrative. The offline graph follows connected street segments in both directions. It does not account for permitted travel modes or actual road conditions.

## What to preserve

A pale street network carries bands of lavender, turquoise and yellow. Dense central corridors have warm cores, with smaller branches fading toward blue. Place labels sit on top of the color field.

## Implementation

Project aggregated public route segments into the same local coordinates as a subdued basemap. Accumulate weighted strokes with rounded ends in an offscreen intensity buffer. Smooth by a few display pixels and sample a ramp that holds pale violet for low-use streets, crosses cyan and reserves warm cores for the upper tail. Composite the labels last with a contrast halo. Keep the mapping scale consistent across compared areas.

## Brand and content controls

Accept anonymized segment weights, extent, kernel width and palette stops. Let a time filter recalculate weights while retaining the same legend.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

A bike-share report can compare weekday and weekend corridors with a cream map and indigo-to-orange density.

## Acceptance check

Check alignment at junctions after zooming. Exclude low-sample routes before plotting and provide a text summary of the busiest corridors.

## Reference

[Strava](https://press.strava.com/en-gb/articles/strava-expands-mapping-tools-with-night-and-weekly-heatmaps)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
