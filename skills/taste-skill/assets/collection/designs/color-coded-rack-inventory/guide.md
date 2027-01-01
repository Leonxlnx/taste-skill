---
name: color-coded-rack-inventory
description: "Build an independent data using color-coded rack inventory. Draw a reusable two-to-one unit with one recessed line and a status pin."
---

# Color-coded rack inventory

## Use the working template

A color key filters a fleet of illustrated rack units. A staggered square surround leaves a quiet gap around the chassis.

Assign your own state codes and rack names. Hover a legend entry or touch a slot to isolate that state and read the actual matching count.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Enter one character per tier, top to bottom. Dots reserve empty slots. Keep codes unique. Every key entry counts the visible inventory, including uneven columns.
- Choose a warm enclosure and cooler status inks, or tune the circuit opacity down to zero to place the chassis over another background.

## What to preserve

Seven narrow racks contain nine tiers of tiny red and blue devices. A slot and a small indicator distinguish each device. A miniature color key sits above the white enclosure, surrounded by warm yellow squares and thin corner connections.

## Implementation

Draw a reusable two-to-one unit with one recessed line and a status pin. Build columns with an inner gap of one-fifth the unit height and twice that between columns. Preserve the topology of the actual inventory when assigning states. Place the key just above the enclosure. Fade the last row slightly for a continuing illustration, retaining full opacity for counted units. Give peripheral annotations thin right-angle leads and clear terminal dots.

## Brand and content controls

Accept rack and tier identifiers, state swatches, icon, key text and optional capacity labels. Keep state color independent from the surrounding artwork.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

A bike-share operator can show docks by station, using teal occupied slots and amber slots with an open notch for availability.

## Acceptance check

Check slot counts against the dataset. At compact widths preserve column order and expose status through a pattern and a text summary.

## Reference

[Mistral AI](https://mistral.ai/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
