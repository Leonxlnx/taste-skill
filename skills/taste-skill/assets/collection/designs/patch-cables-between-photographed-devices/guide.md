---
name: patch-cables-between-photographed-devices
description: "Build an independent artwork using patch cables between photographed devices. Give each replaceable cutout normalized port coordinates and an outward tangent."
---

# Patch cables between photographed devices

## Use the working template

A copper patch lead connects two pieces of recording hardware. The sockets, collars and attachment tangents rotate with each device. A moving loop sets the slack.

Adjust device width, rotation, socket coordinates and cable color, then drag the loose part of the cable. The included model exports a matching mixer and sample pad.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the entire image extent to measure each port, including any transparent border. The ordered points describe the slack between the two plugs and can be added or removed.

## What to preserve

Two overhead photographs connect the same compact mixer to different devices. A cable exits its port straight, curves through an ample loop in the available space and then runs into the other plug. A soft contact shadow sits just below it.

## Implementation

Give each replaceable cutout normalized port coordinates and an outward tangent. Transform both when the device is resized. Start and end the cable with short straight sleeves that follow those tangents. Use cubic segments for the body, reserving a clear area for an adjustable loop. Draw a blurred offset shadow, a darker sheath and a narrow highlight. At crossings, redraw only the forward segment with a separate contact shadow beneath it. Seat connectors above the sheath and below the nearest port lip.

## Brand and content controls

Expose device assets, port positions, tangent angles, loop handedness and radius, slack, strand width, lighting and surface color.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Connect two field recorders to a portable power pack, giving the short line a shallow bend and the longer one a stored coil.

## Acceptance check

Move every endpoint and swap aspect ratios. Check plug angles, cable crossings, minimum bend radius and device clearance.

## Reference

[Teenage Engineering TX-6](https://teenage.engineering/products/tx-6)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
