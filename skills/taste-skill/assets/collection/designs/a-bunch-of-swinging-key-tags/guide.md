---
name: a-bunch-of-swinging-key-tags
description: "Build an independent effect using a bunch of swinging key tags. Make a stationary ring with a row of closely spaced attachment points along its lower arc."
---

# A bunch of swinging key tags

## Use the working template

A rendered steel clip carries print-ready tags. Each tag swings around a separate point on the small ring. A weighted pendulum gives longer pieces a slower return, and dragging a piece brings it to the front.

Grab a tag or use the arrow keys to select and swing it. Change the lettering, photographs, material colors, shape and length of each tag. The included clip can be remade in Blender.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Per tag, set Face to Pass, Rounded, Point or Medal. Leave Src empty for a typographic piece. Width, length and the wire drop are fractions of the composition.
- Set Running off to start still. Arrow controls and manual movement stay available. Supply an alternative clasp at a 3:5 ratio with its lower ring in the last third.
- Inscribed medals keep the name under a small symbol. For a round tag use equal length and breadth. Disable Interactive where this is a passive lanyard. Set Running off and send tags:push on the mount, with detail.velocity in radians per second, for a single physical swing.

## What to preserve

A fixed clasp carries a cluster of printed tabs and two broad yellow charms. The long tags swing independently, exposing different markings as their order changes.

## Implementation

Make a stationary ring with a row of closely spaced attachment points along its lower arc. Place each tag by its eyelet, deriving its center of mass from the outline. After a drag, integrate its angle as a damped pendulum with a fixed time step. Use a little angular separation around the resting pose so some of every tag is visible. Draw a front lip of the ring over the holes.

## Brand and content controls

Accept the clasp, labels, two-sided art, outline and eyelet per item, spacing, material, gravity and damping. Offer an untangled still pose.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Hang trail permits and two stamped metal tokens from a climbing hook for an outdoor club.

## Acceptance check

Try dragging at the eyelet, releasing at either limit and tapping a hidden label. Keep a keyboard path to each full tag.

## Reference

[Wildy Riftian Portfolio](https://www.wildyriftian.com/) · [Awwwards](https://www.awwwards.com/sites/wildy-riftian-portfolio) · [Recording](https://www.awwwards.com/inspiration/interactive-keychains-wildy-riftian-portfolio) · Site of the Day · Sep 12, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### schnute · Hundemarke

The inscription follows the current portrait. The same small emblem appears in the metal and on the introductory photograph.

Choose Medal, use the actual brand font and set inscribed. Use a short label inset enough to accommodate the longest name. Reduce ringSize to make room for the name and the hole.

Set interactive and running off. Apply a short tags:push with signed velocity when the visitor changes direction. Keep the name in the heading, even when the object is still.
