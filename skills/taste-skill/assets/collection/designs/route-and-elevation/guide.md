---
name: route-and-elevation
description: "Build an interactive route map and elevation profile with the same numbered checkpoints, distance scale and keyboard itinerary."
---

# Route and elevation

## Use the working template

Select a checkpoint on the map or the elevation profile. Its number, route distance and height update together. The complete route fits at the default zoom, including the first stop and finish.

Tap a map marker, drag across the elevation profile or use the previous and next buttons. Arrow keys move one stop at a time. Home and End go to the first stop and the finish.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each stop’s at value is a fraction of cumulative route length. Stops are sorted and the finish is appended. The profile contains equally spaced heights in elevationUnit. Set distanceFactor to convert meters to distanceUnit.
- Turn off snap for precise coordinates. Zoom above 1 to follow the selected checkpoint while keeping the complete profile in view. The sample elevations and checkpoint names are illustrative.
- The San Francisco basemap uses the U.S. Census Bureau [street network](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer) and [water features](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer). It ships in the module with no runtime map calls.
- To replace the area, provide geoJSON as a serialized FeatureCollection with a west, south, east, north bbox. Each LineString or MultiLineString is a road. Mark larger roads with properties.major. Polygon and MultiPolygon draw water. Place overlays using x fractions from west to east and y from north to south.
- Locations and data are illustrative. The offline graph follows connected street segments in both directions. It does not account for permitted travel modes or actual road conditions.
- With profileOnly enabled the chart fills the container. Enter the full span in profileDistance and the axis units in distanceUnit. Supply equally spaced measurements, including the first and last. Use columnProfile with a nonnegative scale for amounts or grades sampled at equal distance. In this mode a measurement holds up to the following sample. Missing samples should be dealt with at the source.
- Add up to 63 checkpoints and a finish. Hide showReadout only when providing matching external buttons and values. Send a route:select CustomEvent to the mount element with detail.index starting at 0. Listen for route:change there to get the same index, name, at fraction, distance and current value.

## What to preserve

The observed route has orange street geometry and blue station symbols repeated on an elevation graph. Zooming into a station leaves the whole distance profile available. Preserve the correspondence between map, profile and selected station in the new design.

## Implementation

- Compute cumulative distance over the final polyline after optional snapping. Interpolate each checkpoint at its fraction of total distance, including when a route doubles back. Interpolate its height at the same fraction of the equally spaced profile.
- Fit the projected route bounds to both map dimensions. Reserve room for the largest marker and focus ring before calculating the scale. A change to the selected checkpoint only changes the camera above 1× zoom.
- Match the numbered markers, selected color and finish flag in both views. Spread colliding labels with leaders that point back to the real coordinate. On a dense profile, leave the selected leader and a row of smaller station targets.
- Keep the numeric readout separate from the drawing. Expose a labeled slider with distance and elevation in its value, a distance-ordered text itinerary and previous and next controls. Retain the current station during a resize.

## Brand and content controls

Supply 2–120 route coordinates and up to 14 stops. Use normalized x and y values inside your basemap. Set a stop at 0 to label the start. The component adds one finish and sorts stops before applying the one-based focus. Choose short visible names. The accessible itinerary includes the complete text.

Provide up to 3,200 signed heights. An empty profile has its own message, a single reading is treated as constant and zero is a measured value. Use distanceFactor for horizontal units and convert height samples separately. Provide localized labels and a font with the necessary numerals and accents.

Use the five palette positions for the route, station markers, land, streets and water. Keep enough contrast between the route and the ground. Use a frame at least 320 by 280 pixels. Short wide frames place the chart beside the map.

## Example adaptation

Map a festival walk with an arrival gate, two performance stops and a finish. Use a licensed local street extract, recorded heights and cumulative route distances to locate the gates.

## Acceptance check

Compare the start, an intermediate station and the finish against the input distances. Test a route that returns to the start, a flat profile and an absent profile. At 1× zoom check the full marker outlines in wide and narrow frames. At higher zoom, reach an offscreen point from the chart or buttons. Confirm the same values by touch and keyboard.

## Reference

[Strava](https://stories.strava.com/ea/articles/new-share-detailed-interactive-route-embeds-directly-on-your-site)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Pavé · Streckenprofil

Select a sector along the measured profile and read its distance, grade and inclusion on the printable sheet.

Enable profileOnly and columnProfile. Set profileDistance to the full course length and supply profile samples at equal distances. Give each stop a name and a distance fraction in at. Set focus in riding order and append finish. Replace showReadout with the linked buttons and values. Send route:select and handle route:change with a zero-based index.

Preserve the long run-in and every gap between sectors. Provide exact lengths even when a short sector occupies one pixel.

### Traverse Atlas · Uferprofil

Nine checkpoints follow the measured line. The profile samples the horizontal gap to the nearest mapped bank at 129 evenly spaced positions. A checkpoint locates its exact distance in the field book.

Use profileOnly, line, profileDistance, distanceUnit and elevationUnit. Supply shore gaps in profile and the first eight fractional stops. R109 supplies the finish. Connect route:change to Locate in field book. Resample after changing the projection, point order, measurement mode or unit.

Read a bank distance at a named leg without introducing imaginary elevation data.
