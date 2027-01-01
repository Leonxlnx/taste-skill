---
name: round-trips-on-unequal-signal-paths
description: "Build an independent data using round trips on unequal signal paths. Use one shared start and two labeled endpoints on an axis."
---

# Round trips on unequal signal paths

## Use the working template

A shared simulation clock drives pulses on a pair of curved distance guides. The demonstration uses fictional relay times and gives each route its own line so simultaneous returns stay visible.

Scrub, pause, replay or jump to the beginning. Supply up to three route names, travel durations and independent distances. Tune the sight lines, pulse shape and glow trail.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the same time unit for start, maximum and every duration. Each duration is a full round trip. Span measures the fraction of the display taken by the outward journey.
- All paths in this example are schematic. Don’t imply that pixel position measures real altitude.

## What to preserve

Two dotted arcs sit at very different distances from the edge of a globe. A fine line extends from one side to the other with a bright point on it. Above the line a small readout compares elapsed time and completed trips.

## Implementation

Use one shared start and two labeled endpoints on an axis. Give each route an outward and return phase from its own supplied duration. Derive counts from the same clock that positions the pulses. Use an endpoint arc to distinguish short travel from long travel and keep the counters in a fixed position above the drawing. Indicate explicitly if distances are schematic.

## Brand and content controls

Provide endpoint names, duration and unit per route, time scale, distance mapping, pulse shape, trail length, guide intervals and color. Support pause, restart and direct time selection.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Compare the paths between a newsroom and two regional render servers using measured job times from the same file.

## Acceptance check

Check the instant before and after each return. Keep both paths discernible when travel times are almost equal and show a static count comparison in reduced motion.

## Reference

[Starlink](https://starlink.com/de/technology)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
