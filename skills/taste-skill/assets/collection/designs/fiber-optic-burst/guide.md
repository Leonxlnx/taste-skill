---
name: fiber-optic-burst
description: "Build an independent effect using fiber-optic burst. In a clipped canvas put the origin slightly below the midpoint of the bottom edge."
---

# Fiber-optic burst

## Use the working template

Individual luminous fibers spread from a blue-green root. The fan’s spread and endpoint brightness respond separately to the pointer, keeping the longest tips distinct at the apex.

Steer and bend the fan with the pointer or arrows. Set the number of strands, fan angle, terminal glow, length, illumination and seed.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the first color for the dim ambient pool, the second and third for the filaments and the last for hot points. Choose a dark paper color.
- With fewer rays, increase width slightly. The underlight is rendered separately so the glow need not disappear.
- On white or light paper turn pigment on and use a pale first stop. The fibers multiply into the surface, retaining the brand hue.

## What to preserve

A violet pool of light at the lower edge fills with hundreds of fine white fibers. The visible lengths and bright tips vary from frame to frame. Closely packed roots merge into white while individual endpoints remain distinct.

## Implementation

In a clipped canvas put the origin slightly below the midpoint of the bottom edge. Distribute ray angles across the upper half circle with seeded jitter. Multiply horizontal extent by about 1.2 and vary each length from a quarter to the full radius. Give each line a small bright terminal bead, a fading shaft and a separate phase for extension and dimming. Paint a fixed radial underglow behind the changing geometry.

## Brand and content controls

Expose beam density per unit width, maximum reach, color stops, tip size and phase spread. Limit brightness at the root by compositing the bloom only once.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

A planetarium marks a new observing season with pale gold fibers on midnight teal.

## Acceptance check

Reserve headroom for the longest tip. Under reduced motion render a fully populated static frame and stop the drawing loop.

## Reference

[Stripe](https://stripe.com/de)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Taste · Funken

Open a fan of fine strands from below. In daylight the same fibers mix like ink instead of emitting light.

Set rays and length according to the final resolution. Use width to distinguish individual strands. Keep energy and halo low near the text and move the origin using pointerX and pointerY. Turn on pigment for a light background.

Concentrate fine motion along the lower edge as the visitor approaches the preview.
