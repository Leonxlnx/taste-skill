---
name: connected-point-cloud
description: "Build a rotatable three-axis point cloud with linked data records, projected labels, keyboard selection and a readable measurement inspector."
---

# Connected point cloud

## Use the working template

Explore a track collection by tempo, warmth and energy. The wireframe, data points and relationship lines rotate together. The selected track exposes its measurements and highlights the tracks linked to it.

Drag the plot to rotate it. Tap a dot or its label, choose a record from the list or follow a connection. With the plot focused, use the arrows to change records, Shift and the arrows to rotate, and Escape to restore the view.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply records with unique IDs, names and numeric x, y and z coordinates. Give each axis a name, unit, low and high bound. Equal bounds fit the observed range. Values outside a fixed range remain visible beyond the cube.
- Each link joins the IDs in from and to. Connections are undirected. Missing endpoints, self-links and duplicates are ignored. The example uses illustrative audio features and supplied listening suggestions.
- Select any record from the list when two points coincide. Use short visible names and change the three axis labels and units with the dataset.

## What to preserve

The observed graphic places mint and gray data points inside and outside a pale wireframe cube. Some pairs connect across the silhouette. The perimeter changes emphasis on hover. Keep the shared projection and the distinction between the wireframe, secondary links and active relationships.

## Implementation

- Normalize each supplied coordinate against its own axis bounds. Project the eight cube corners, axis markers, data points and relationship endpoints through one orthographic camera. Fit the frame to both the cube and any points outside it.
- Draw a quiet reference plane, dotted secondary links and the selected point’s projection onto that plane. Use a ring for the selected point, solid dots for direct neighbors and outlined dots elsewhere. Emphasize only the selected point’s direct connections.
- Place the selected name first. Reserve space for axis labels and the camera reset control. Check candidate positions against other labels, points and active lines. Use a short leader when the nearest placement is occupied.
- Treat a tap or click as selection. Wait for a drag threshold before changing the view. Keep the chosen point and camera angle through a resize. Support record selection, dragging, keyboard rotation, a reset action and a full list of records with values and connections.

## Brand and content controls

Supply up to 130 items, each with a unique id, a name and numeric x, y and z measurements. Missing coordinates and duplicate IDs are skipped. The three axes correspond to x, y and z in order. Each axis accepts a name, unit, low and high bound. Equal bounds enable automatic scaling. A constant series sits at the midpoint. Set first to the one-based starting record.

Supply up to 420 links using the two item IDs in from and to. Include an empty array when there are no links. Choose colors in order for the selected point, neighbors and other records. Tune the angle, tilt, scale, label budget, stroke and dot radius together. Replace the track-specific copy, the main font and the axis font for another collection.

Use a frame at least 320 by 280 pixels. Short wide frames place the inspector on the right. Small frames prioritize the selected record, the axes and nearby linked names. The record menu remains available when labels are crowded.

## Example adaptation

Map material samples by length, depth and weight. Use centimeters for the first two axes and grams for the third. Supply matched alternatives as ID pairs, then select a sample and follow a link to compare its exact measurements.

## Acceptance check

Rotate the plot by dragging and using Shift with the arrows. Confirm every highlighted endpoint remains centered on its dot. Compare the values before and after a camera reset. Check a point beyond the bounds, overlapping coordinates, a disconnected point, a single record and empty input. Ensure the menu, links and accessible list agree.

## Reference

[Supabase](https://supabase.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
