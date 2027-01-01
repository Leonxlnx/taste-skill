---
name: connection-recipes-drawn-from-shared-parts
description: "Build an independent data using connection recipes drawn from shared parts. Represent an arrangement as a list of reusable, original equipment drawings with named sockets plus a list of connections."
---

# Connection recipes drawn from shared parts

## Use the working template

A catalogue of four recording chains reuses the same six instrument drawings. Connections share lanes above the devices for monitoring splits. The current signal is picked out in copper.

Select a row, choose a connection or import a replacement device cutout. Edit the ports, shift the labels and use comma-separated source and destination pairs to wire the equipment.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The available drawings are mic, rec, keys, deck, laptop, box and cans. Replace any with src to show an image. Input and output heights are measured from the middle in units of device height, from −0.4 to 0.4.
- Each source and destination pair uses one-based positions. For a branch from the first source to both outputs, use 1-2,1-3. Keep each chain to six devices or fewer.

## What to preserve

Several small signal chains repeat a microphone, computer and other peripheral silhouettes. A minimal black line links their edges. The same object keeps the same proportions and fine details as the configuration changes.

## Implementation

Represent an arrangement as a list of reusable, original equipment drawings with named sockets plus a list of connections. Arrange consecutive signal stages in columns and align repeated devices to a consistent row in adjacent arrangements. Route horizontal runs through clear lanes, applying as few right-angle bends as possible. Keep endpoints on the object outline and allow several devices to join a shared bus. Normalize the drawing scale across arrangements before fitting the entire atlas.

## Brand and content controls

Supply symbols, dimensions, ports, direction, branch spacing, wire style, equipment labels, active route and logical reading order.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Show three ways to connect a rooftop sensor to a receiver, adding a relay and then a backup link while keeping the sensor fixed.

## Acceptance check

Validate port references, repeated components and every branch connection. On mobile keep each complete arrangement intact and pair it with a short text recipe.

## Reference

[Teenage Engineering CM-15](https://teenage.engineering/products/cm-15)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
