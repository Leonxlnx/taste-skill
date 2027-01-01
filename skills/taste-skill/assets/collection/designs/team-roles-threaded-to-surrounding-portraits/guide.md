---
name: team-roles-threaded-to-surrounding-portraits
description: "Build an independent data using team roles threaded to surrounding portraits. Measure the label boxes and pack them into a compact, slightly irregular cluster."
---

# Team roles threaded to surrounding portraits

## Use the working template

Nine works from a museum collection form an irregular ring. Their makers’ names share a compact central index. Each portrait has a separate crop and a connection to its name.

Point to a name or portrait to follow the same thread. Change each crop, move a name to another position in the index, and tune the ellipse, rotation and stem weight.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The member order controls the portrait sequence. The label field determines its reading order at the center. Supply a separate entry if one person has several roles.
- Crop center coordinates are fractional image positions. A zoom of one fills the portrait with the largest usable region.

## What to preserve

Individual portraits sit at varied heights on an irregular oval. Small role names occupy a tight central area. Long, fine curves weave between that group of words and the photos with several visible crossings.

## Implementation

Measure the label boxes and pack them into a compact, slightly irregular cluster. Distribute associated portraits around the cluster by angular position, nudge colliding rectangles apart and terminate each line on the nearest photo edge. Give the curves broad tangents and route around the label bounds. Keep one selected connection and its endpoints fully visible while lowering the others.

## Brand and content controls

Accept records containing a portrait, crop, name, role and relationship. Allow multiple roles per person, ellipse ratio, seed, line width, label density, ink, active accent and keyboard order.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Reveal a museum's conservation team around their specialisms, with the people who share a discipline highlighted together.

## Acceptance check

Test long job titles, missing photos and very small teams. Replace tangled links with stacked labeled portraits below the minimum readable width.

## Reference

[Microsoft AI](https://microsoft.ai/careers/) · [Mobbin](https://mobbin.com/sites/sections/59550074-9135-4a3c-b4b8-b95d49275590)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
