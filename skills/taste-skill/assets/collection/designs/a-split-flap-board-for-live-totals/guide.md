---
name: a-split-flap-board-for-live-totals
description: "Build an independent data using a split-flap board for live totals. Allocate columns by measuring formatted values, grouping marks and the longest label."
---

# A split-flap board for live totals

## Use the working template

A departure board cycles through a supplied sequence of grouped readings. Each changing cell folds through two clipped faces while stable characters and reserved slots sit still.

Change rows, values, reserved columns, type, hinge and stagger. Click to advance to the next reading. Set speed to zero to use only manual updates.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a vertical bar between successive values for grouped figures such as 12,300 | 12,415. Otherwise a comma separates successive states.

## What to preserve

A row of small dark split cells carries each letter or numeral. Short category names sit flush left and pale grouped numbers line up on the right. The middle seam of each cell crosses the printed character.

## Implementation

Allocate columns by measuring formatted values, grouping marks and the longest label. Draw the upper and lower halves of a single typeset glyph against the same cell origin. For a changed character, fold the old upper flap down and follow it with the lower face of the new one. Defer the next update until the two halves match. Preserve the glyph grid when a value gains a digit.

## Brand and content controls

Expose record labels, formatter, glyph repertoire, cell pitch, reserved digits, hinge width, lighting, cadence, color and font.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Show departures, platform changes and remaining tickets on a four-row cinema program display.

## Acceptance check

Test carry propagation, right-to-left labels and rapid updates. Read out each value once and replace animated changes with a direct update when motion is reduced.

## Reference

[Railway](https://railway.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
