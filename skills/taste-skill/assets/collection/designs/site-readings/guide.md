---
name: site-readings
description: "Build a map of linked site readings, with upright markers and a time series for each location."
---

# Site readings

## Use the working template

Each pin shows a reading at its actual position. Pick a site to inspect its history. Choose a time to update every pin and the surface. The garden example uses illustrative air temperatures.

Select a site using touch, click or arrow keys. Slide across the history to compare times. Use the arrow keys, Home and End inside either group. Drag vertically on the relief to change the viewing angle.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set normalized x and y from the top left. For each site, supply values in time order. Use null for a missing reading. Set the unit once.
- Without an image the surface interpolates between the supplied readings. A plan image keeps its aspect ratio and pins sit directly on it.
- For a calibrated elevation image, use black for low and white for high. The pin readings come from the image. This mode shows a single survey.
- The first site and time indices start at one. Use short names. Dense groups use an indexed list so every site remains available.

## What to preserve

Fine rows of shading describe hills on a white surface. Thin black stems with upright labels rise from scattered positions as the view tips from a low angle toward a plan view.

## Implementation

In Studio choose Place sites. Move a point on the grid, upload a floor plan or set elevationImage before placing points on a grayscale height map. Each point keeps its own time series when moved. A new point starts at zero until you supply its measurements. Choose the active site and time before applying changes.

Use one projection for the drawing and every pin foot. Choose the surface from the supplied data.

- For a series of measurements, interpolate between sites with inverse distance weighting. Keep the same minimum and maximum across times. Use shading and dotted rows to convey changes in slope. Show observed values directly at their coordinates. The surface between them is an estimate.
- For a plan or base map, fit the image without stretching or cropping. Transform each normalized point into this exact rectangle. Leave it flat.
- For a grayscale elevation image, sample its brightness at each coordinate with bilinear interpolation. Map black and white to the two calibration endpoints. Apply this same calibration to the relief. Display a single survey.

Lay out the label buttons in screen space, checking both sides of each anchor. Avoid collisions with neighboring labels and pin feet. If space runs out, use numbered markers and a scrollable site index. Keep the selected row visible.

Selecting a site updates its history. Selecting a time updates every pin and the surface. Keep missing samples out of the interpolation and break the history line around them. Preserve zero. Let pointer and touch users scrub the history and tap labels. Offer arrow keys, Home and End inside each group. Use a native time selector when full labels would crowd each other.

## Brand and content controls

- Set `label`, `unit`, `precision`, `times` and up to 35 `items`. Each item carries a short `name`, normalized `x` and `y` from the top left and up to 48 numeric `values` in time order. Treat each time as one equally spaced observation.
- Leave the image fields empty for the interpolated surface. Supply `image` for a plan. The optional `elevationImage` takes precedence over both, with `low` and `high` in the specified unit. Use an opaque grayscale raster registered to the site coordinates.
- Set one-based `first` and `time` indices. Adjust `stem`, `tilt`, `relief`, `lines`, `contrast` and interpolation `power`. Set `drag` to false if vertical gestures should scroll the page.
- Edit `font`, `captionFont`, `ink`, `paper` and the two colors for the selected site and shaded surface. Localize the group names, missing value and empty state.

## Example adaptation

Compare air temperatures at five garden locations from morning to evening. Select the pond and move through the observation times to see how its readings compare with the plaza. For a building survey, supply an architectural drawing and locate the measurements at the windows or entrances.

## Acceptance check

Compare a calibrated ramp at the endpoints and midpoint. Verify that every point stays attached while changing tilt and host size. Test adjacent sites, missing and zero readings, short histories, long lists, changed fonts and a replacement plan. Check keyboard focus, touch, reduced motion and repeated disposal. Release image references, listeners, observers and drawing surfaces when unmounting.

## Reference

[Hut 8](https://www.hut8.com/) · [Awwwards](https://www.awwwards.com/sites/hut-8) · [Recording](https://www.awwwards.com/inspiration/hut-8-location-map-hut-8) · Site of the Day · Oct 28, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Façade study

Three points attach to a historic elevation drawing. The percentage readings are illustrative.

Upload a plan you can reproduce. Use Place sites to match each marker to a real part of the drawing.

Enter readings in a consistent order, confirm the units and choose the time and point to show first.
