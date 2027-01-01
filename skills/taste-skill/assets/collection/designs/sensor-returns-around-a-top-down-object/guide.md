---
name: sensor-returns-around-a-top-down-object
description: "Build an independent data using sensor returns around a top-down object. Take polar returns as angle, distance, channel and optional intensity."
---

# Sensor returns around a top-down object

## Use the working template

Two intermittent polar scans surround a top-down vehicle model. A revolving band of denser returns leaves an adjustable afterglow, with an explicit sample-data label.

Use a transparent image of a vehicle or instrument. Move its origin, adjust the scan channels or load measured polar returns to replace the simulated points.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Switch source to Observed and enter rows as angle,distance,channel,intensity separated by semicolons. Use degrees clockwise from the positive x axis, a one-based channel index and intensities from 0 to 1. No points are added to observed data.
- Range determines the outer frame. Shift values move the picture relative to the origin by fractions of its width. Set speed to zero to compare static returns.

## What to preserve

A small vehicle is seen directly from above. Its center anchors two thin, incomplete rings of blue speckles. Density changes around the circumference and the strongest group sits toward the upper right.

## Implementation

Take polar returns as angle, distance, channel and optional intensity. Normalize the projected range around a clearly marked sensor origin in the supplied overhead image. Draw compact point clusters with opacity proportional to intensity. Leave unobserved angular sectors empty. For a live sweep, decay earlier returns independently and restrict the sweep to the measured aperture. Expose a clearly labeled synthetic option for decorative use.

## Brand and content controls

Offer top-view image, sensor offset, rotation, measured returns or seed, channel scales, sector limits, point size, persistence, palette and labels.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Explain how a museum scanner samples the rim of a ceramic vessel, marking zones where there was no reading.

## Acceptance check

Compare known angular and radial test points. Avoid implying measured accuracy for decorative data. Provide a motionless view of one complete scan.

## Reference

[Waymo](https://waymo.com/waymo-driver/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
