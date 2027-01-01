---
name: separated-map-data-layers
description: "Build an independent data using separated map data layers. Project all data through one shared geographic extent."
---

# Separated map data layers

## Use the working template

A street model, a weighted neighborhood field and its source readings are projected as three separated planes. The upper two are rebuilt from the same sensor data.

Select a plane or a label to emphasize that layer. Change the measured points, tilt, turn, scale of influence, layer separation, grid or colors.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The surface sums radial contributions weighted by count. It illustrates the distribution of sample points. Its colors are relative to the strongest cell.
- Keep exactly three names for the geometry, interpolated layer and observations.
- The San Francisco basemap uses the U.S. Census Bureau [street network](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer) and [water features](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer). It ships in the module with no runtime map calls.
- To replace the area, provide geoJSON as a serialized FeatureCollection with a west, south, east, north bbox. Each LineString or MultiLineString is a road. Mark larger roads with properties.major. Polygon and MultiPolygon draw water. Place overlays using x fractions from west to east and y from north to south.

## What to preserve

A thin square map appears in a glassy inset. Its base stays dark while green patches and a sparser set of points lift above it in flat, parallel sheets.

## Implementation

Project all data through one shared geographic extent. Draw the base linework into a dark, lightly beveled square, the density field into a transparent middle plane and discrete measurements into a third. Tilt the group together and move layers along the local surface normal. Project leader endpoints after the lift to keep their labels level.

## Brand and content controls

Accept rasters or geometries per plane, a continuous value scale, layer names, projection angle, gap and marker thresholds. Determine the gap from the number of layers and available height.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Show a campus footprint below a coral heat survey and stations that measured afternoon temperatures.

## Acceptance check

Toggle each plane independently. Verify that a known landmark aligns through the stack when collapsed and that missing samples remain transparent.

## Reference

[Inversa](https://inversa.com/) · [Awwwards](https://www.awwwards.com/sites/inversa) · [Recording](https://www.awwwards.com/inspiration/map-data-layers-inversa) · Site of the Day · Dec 30, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Traverse Atlas · Stationen

Street geometry, relative station density and the actual positions separate in projection. Select a layer or change the station interval.

Send the local geoJSON and normalized sensors. Weight each station by one, grouping consecutive entries only above 80 marks. Set grid, offset and softness. Send map:spread with detail.progress on the host. A quiet visit shows the three layers apart.

Compare where regular spacing places stations on a bent line before downloading every coordinate.
