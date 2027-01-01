---
name: timeline-on-a-receding-spiral
description: "Build an independent data using timeline on a receding spiral. Build an Archimedean spiral with an offset increasing slightly each turn."
---

# Timeline on a receding spiral

## Use the working template

A studio chronology recedes toward a point just off center. Years sit in gaps in the stroke. Activating a milestone gently reframes the spiral and updates the caption.

Enter the dates and milestone names in your desired reading order. Change handedness, amount of projection, turns or focal shift. Hover the years, or use Left and Right.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The labels follow equal travel along the projected curve. This is a sequence of events rather than a quantitative time scale.
- Use a short month or compact number in year for a calendar. Set pointLabel for the screen reader and showFoot to false if another panel carries the label. Listen to spiral:change and dispatch spiral:seek on the mount, each with a zero-based detail.index. clickOnly disables hover selection.
- Points have equal visual spacing along the path. Do not present this as elapsed time or a proportional chart. Use a linear control beside the spiral if time intervals matter.

## What to preserve

Tiny years follow a thin spiral that appears flattened into a wide ellipse. The outer turns sit well apart and successive turns collect around an off-center point as the view approaches.

## Implementation

Build an Archimedean spiral with an offset increasing slightly each turn. Apply a shallow vertical projection to the coordinates before measuring the curve length. Sample milestone positions by distance or date. Set all labels upright and reserve a short interruption of the line under each one. Pan the center toward the active year while preserving adjacent values.

## Brand and content controls

Expose dates, named milestones, direction of travel, depth ratio, number of turns and active offset. Calculate the label radius from the longest year. Use an ordered list to supply the accessible timeline.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Arrange 18 issues of a journal along three and a half turns in ink with the latest release highlighted in vermilion.

## Acceptance check

Validate that the years increase along the route, hide secondary ticks on small screens and provide direct keyboard travel by milestone.

## Reference

[18 years of Büro](https://18.burocratik.com/) · [Awwwards](https://www.awwwards.com/sites/18-years-of-buro) · [Recording](https://www.awwwards.com/inspiration/timeline-intro-animation-18-years-of-buro) · Site of the Day · Sep 17, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Falcon 9 · Prüfzeit

A dated spiral links the two launch dates through the intervening months.

Supply a short date for each endpoint and the first day of each month between. Send spiral:seek from the reading position. The total (356 days) remains typeset separately.

The interval includes the recovery, engine tests and return to flight.
