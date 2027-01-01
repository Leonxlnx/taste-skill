---
name: raw-route-and-street-matched-path
description: "Build an independent data using raw route and street-matched path. Accept two independent polylines, the sample points and their correspondence to route segments."
---

# Raw route and street-matched path

## Use the working template

A comparison of isolated fixes and a route over Washington streets. High-contrast dashes show the straight jumps. A timed cursor travels along both versions at once.

Scrub horizontally with the pointer or arrow keys. Change the raw fixes, times, allowable gaps and line styles, compute a network path locally, or supply an independent matched track.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each fix is a fractional x, y and a time in the selected unit. Set duration to the total time shown. The playback position is a fraction between zero and one.
- Turn off autoMatch and fill matched with one x,y,time line per sample, in increasing time order. Connections with a time gap greater than maxGap are deliberately left open.
- The Washington, DC basemap uses the U.S. Census Bureau [street network](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer) and [water features](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer). It ships in the module with no runtime map calls.
- To replace the area, provide geoJSON as a serialized FeatureCollection with a west, south, east, north bbox. Each LineString or MultiLineString is a road. Mark larger roads with properties.major. Polygon and MultiPolygon draw water. Place overlays using x fractions from west to east and y from north to south.
- Locations and data are illustrative. The offline graph follows connected street segments in both directions. It does not account for permitted travel modes or actual road conditions.

## What to preserve

A pale broken line links several blue fixes across a street grid. A much stronger green path follows roads between them, showing how the connected sequence differs from the direct jumps. A duration is inset in the corner.

## Implementation

Accept two independent polylines, the sample points and their correspondence to route segments. Project the complete set once. Draw the matched line with rounded joins and stable width, then the original line with a fine contrasting dash. Place sample markers above both. During inspection, use the same time parameter to highlight a segment of each path, interpolating by the supplied timestamps. Leave a break across long missing intervals instead of suggesting a path.

## Brand and content controls

Expose location and time arrays, basemap, route geometry, marker symbols, line weights, gap threshold, time unit, viewport padding and comparison position.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Explain a field team’s actual walking route alongside the path suggested by intermittent check-ins on a custom campus plan.

## Acceptance check

Test repeated visits to the same point, a loop and a lost signal. Ensure each displayed duration comes from timestamps and labels remain accessible without dragging.

## Reference

[Mapbox](https://www.mapbox.com/navigation)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
