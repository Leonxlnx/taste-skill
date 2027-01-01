---
name: an-illuminated-patch-moving-over-a-route-map
description: "Build an independent effect using an illuminated patch moving over a route map. Bake a neutral street layer and a brighter line pass from a shared set of paths."
---

# An illuminated patch moving over a route map

## Use the working template

A lit region passes between user waypoints across an embedded San Francisco basemap. Its central falloff is continuous while square fragments of road fade in and out along the perimeter.

Move the light in two dimensions. Rename or move the stops, set the radius and fringe scale, or replace the road and water geometry with local GeoJSON.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The default stops are illustrative positions. They do not represent real traffic or measured routes.
- The San Francisco basemap uses the U.S. Census Bureau [street network](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer) and [water features](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer). It ships in the module with no runtime map calls.
- To replace the area, provide geoJSON as a serialized FeatureCollection with a west, south, east, north bbox. Each LineString or MultiLineString is a road. Mark larger roads with properties.major. Polygon and MultiPolygon draw water. Place overlays using x fractions from west to east and y from north to south.

## What to preserve

A patch of intense blue moves across a dim street map. Rectangular fringes catch the light as the center travels between labeled locations. The other routes stay visible in the shadows.

## Implementation

Bake a neutral street layer and a brighter line pass from a shared set of paths. Calculate a radius of influence in canvas space and sample it once per square tile around the edge. Stagger brightness by tile distance and hold the newest cells for a short trail. Use a separate continuous falloff at the center. Project every label in the same camera transform after compositing light.

## Brand and content controls

Accept map or custom network paths, places, keyboard stops, cell size, falloff, glow palette, trail lifetime and a selected focus point. Supply a preset path for demonstrations.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Explore the footpaths connecting concert halls by moving a pool of warm lamplight from venue to venue.

## Acceptance check

Compare at two zoom levels, move directly from the first to last stop and tab through the labels. Do not encode distances or importance with the moving light.

## Reference

[Hubtown](https://hubtown.co.in/) · [Awwwards](https://www.awwwards.com/sites/hubtown) · [Recording](https://www.awwwards.com/inspiration/mouse-reveal-interaction-hubtown) · Site of the Day · Jun 10, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Traverse Atlas · Kartenausschnitt

The inspection light follows up to twelve positions from the drawing across its own local street network. Move the light with the pointer or arrow keys.

Pass the city geoJSON, normalized items and label. Keep angle at zero. Set radius, fringe, pitch and speed for a soft moving edge. The empty drawing uses real district labels from the same extract.

Inspect coverage and the limits of the Census layers without a remote tile server.
