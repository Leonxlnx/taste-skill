---
name: grouped-port-labels-under-a-pair-of-views
description: "Label related ports across scaled device views and highlight each group from a socket or its caption."
---

# Grouped port labels under a pair of views

## Use the working template

Two elevations share one horizontal scale. A collector line joins adjacent sockets with the same label. When labels compete for space, the longer leader moves down a lane.

Select a socket or label to light its group. Edit the positions, types, descriptions and widths. Replace either drawing with a straight-on photo for your own panel.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Group the ports by giving adjacent ones the same label. Put x between zero and one and choose jack, slot, switch or dial. Register custom views to the horizontal centerline of their image.
- View widths are in relative physical units. Keep the two view widths equal for a reversible panel.
- Font sets all port labels. The spacing accounts for the heavier text of the selected group.

## What to preserve

Two face-on product views share a horizontal center. Individual hairlines descend from a power or output port to a label. Six inputs on the other view join a single collector above their shared description.

## Implementation

Use straight-on image crops with ports near the horizontal centerline. Give the views relative physical widths and each port a horizontal fraction. Adjacent ports with the same group share a collector and label. Measure both font weights before assigning label lanes. Narrow containers stack the views.

## Brand and content controls

Set the shared font for the port labels. Each view has a name, relative width, image and list of port groups. The accessible reading includes the view name. Measure the label in both its regular and focused weights before choosing a lane.

Use short group names that remain distinct when spoken with the view name. Check all groups with the keyboard after adding or removing a port.

## Example adaptation

Explain the edge of a camera dock, grouping two charging sockets and independently labeling the card bays and microphone input.

## Acceptance check

Replace six inputs with one and resize until the views stack. Use the arrow keys to visit each group and check that the focused weight fits the same lane.

## Reference

[Teenage Engineering TX-6](https://teenage.engineering/products/tx-6)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
