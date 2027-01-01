---
name: travel-time-islands-around-multiple-origins
description: "Compare travel-time regions on a shared street map and switch the highlighted origin by touch or keyboard."
---

# Travel-time islands around multiple origins

## Use the working template

Four Boston origins use one distance budget. Color shows the neighborhoods reached along connected roads, with a lightly feathered edge. Optional supplied polygons replace calculated estimates for actual accessibility data.

Select a letter or use arrows. Edit the origins, minutes, travel rate, names and map appearance. To show measured regions, supply normalized polygon rings per point.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The default display is a stylized distance study, not verified journey times. It ignores crossings, road direction and travel restrictions. Changing the mode label alone does not change the rate.
- The polygons field accepts JSON keyed by marker name. Each value is an array of closed rings containing [x,y] pairs on the same map. Use nested rings for holes. Imported areas remain fixed until replaced.
- The Boston basemap uses the U.S. Census Bureau [street network](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer) and [water features](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer). It ships in the module with no runtime map calls.
- To replace the area, provide geoJSON as a serialized FeatureCollection with a west, south, east, north bbox. Each LineString or MultiLineString is a road. Mark larger roads with properties.major. Polygon and MultiPolygon draw water. Place overlays using x fractions from west to east and y from north to south.
- Locations and data are illustrative. The offline graph follows connected street segments in both directions. It does not account for permitted travel modes or actual road conditions.
- The map fits the visible regions and their markers together. Keep supplied rings and origin coordinates within the same unit square. Selection changes the emphasis without shifting the map.

## What to preserve

Four lettered markers sit inside irregular, color-coded regions on a dark street map. Each region follows a different outline. The example offers travel modes and time intervals above the first marker.

## Implementation

Use the bundled street network for an illustrative estimate or supply normalized polygon rings keyed by location name. The same transform places the basemap, masks and markers. When the regions extend beyond the viewport, fit their visible bounds together and leave room for marker heads, the header and the note. Keep the viewport steady as selection changes.

## Brand and content controls

Supply origins, map data, reach estimates or normalized polygon rings. Use one map scale for streets, regions, pins and touch targets. Leave room for the name and note. Keep the viewport fixed when the selected origin changes.

Keep the coordinates between zero and one. A supplied region stays fixed until its data changes. Replace it when the travel assumptions change.

## Example adaptation

Compare the areas reachable by bicycle from four community workshops using a supplied routing data export and a restrained two-tone street plan.

## Acceptance check

Check a phone and a wide viewport with regions at both edges. Test a detached island and a hole. All markers and visible parts of each supplied region should fit, with the same positions after a change of focus.

## Reference

[Mapbox](https://www.mapbox.com/navigation)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
