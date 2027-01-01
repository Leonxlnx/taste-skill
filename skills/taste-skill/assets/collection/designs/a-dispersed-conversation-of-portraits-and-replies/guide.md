---
name: a-dispersed-conversation-of-portraits-and-replies
description: "Build an independent effect using a dispersed conversation of portraits and replies. Supply a real sequence of short messages and sender pictures."
---

# A dispersed conversation of portraits and replies

## Use the working template

A group chat arches over a meeting line. Little replies point toward the center and switch sides where the text would otherwise hit the edge. Portrait-only beats keep the arc open.

Scrub through the conversation. Set the curve and the text clearance, edit portrait crops and write or remove replies one by one.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Give each person a close crop. Keep the longest replies near the ends of the arc, and use portrait-only pauses between them. The message layer measures text in your chosen typeface.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.

## What to preserve

Small circular portraits arc across the empty area above a statement. Some have a short reply attached on the inside, some stand alone and one appears mid-conversation at the upper edge. Each pair takes a slightly different angle.

## Implementation

Supply a real sequence of short messages and sender pictures. Define a curved path outside the protected copy area. Place the portraits by distance along it, measuring each actual bubble before assigning its side. Flip the tail toward its sender and bias the group toward the inner half of the host. Alternate a few portrait-only pauses with visible replies. Stagger entrances by conversational order and pause the sequence when the region loses visibility.

## Brand and content controls

Set participants, messages, optional translations, reading direction, font, path control points, bends, portrait size, exclusion rectangle, spacing and reveal speed.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Thread greetings contributed by an international studio through the open space above a project credit.

## Acceptance check

Test right-to-left messages, repeated contributors and one unusually long reply. Preserve sender order in a text list and let the scene freeze with every key reply visible.

## Reference

[WhatsApp](https://www.whatsapp.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
