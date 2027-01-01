---
name: relief-map-with-miniature-landmarks
description: "Build an independent data using relief map with miniature landmarks. Project roads, water and building locations into the same local coordinate system."
---

# Relief map with miniature landmarks

## Use the working template

A movable bayfront model with brass selection pins, cast shadows and architectural silhouettes drawn over an embedded street survey.

Select a tower with a click, tap or arrow key. Change the viewing angle, foreshortening, label size or camera travel and supply a silhouette for each site.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The three sites reference the locations of the [Transamerica Pyramid](https://legacy.seaonc.org/structure/transamerica-pyramid/), [Ferry Building](https://legacy.seaonc.org/structure/ferry-building/) and [Salesforce Tower](https://mapcarta.com/W431972186). Heights and silhouettes are illustrative.
- Use pyramid, round, clock or block for the footprint. A transparent elevation in src replaces the procedural model and should touch the bottom of its image.
- A placement is measured on the map before projection. A close crop can deliberately push a site beyond the frame. Use the arrow keys to visit it.
- The San Francisco basemap uses the U.S. Census Bureau [street network](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer) and [water features](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer). It ships in the module with no runtime map calls.
- To replace the area, provide geoJSON as a serialized FeatureCollection with a west, south, east, north bbox. Each LineString or MultiLineString is a road. Mark larger roads with properties.major. Polygon and MultiPolygon draw water. Place overlays using x fractions from west to east and y from north to south.

## What to preserve

A dark road network cuts across a silver coastline. A few buildings stand upright in miniature, each shadow touching the map. Suspended spheres and small flat labels sit above the models as the view travels along the coast.

## Implementation

Project roads, water and building locations into the same local coordinate system. Lay simplified polygons and thin road lines on a matte plane. Extrude only the selected landmarks, preserving their characteristic roof profiles. Use a low side light with soft shadows. Project each model’s highest point to screen space for its circular marker and upright caption. Move the camera and target together between stops.

## Brand and content controls

Accept vector boundaries, road classes, building footprints, optional custom meshes and a route order. Choose separate values for land, water and structure highlights.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Present six waterfront concert venues as porcelain miniatures on an indigo harbor map.

## Acceptance check

Resolve label collisions in screen space, retain a keyboard-accessible place list and jump directly to stops under reduced motion.

## Reference

[Sobha Privy Collection](https://sobha-privy-collection.com/) · [Awwwards](https://www.awwwards.com/sites/sobha-privy-collection) · [Recording](https://www.awwwards.com/inspiration/3d-webgl-map-sobha-privy-collection) · Site of the Day · Sep 23, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
