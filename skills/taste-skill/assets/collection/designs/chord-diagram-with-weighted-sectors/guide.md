---
name: chord-diagram-with-weighted-sectors
description: "Inspect weighted flows between named stops in an interactive chord chart and read the selected totals."
---

# Chord diagram with weighted sectors

## Use the working template

A directed chord chart maps trips between six stops. Each end of a route takes a slot in its own sector. A pointed end indicates arrival, and a short readout reports the selected total.

Point to a sector to bring linked trips forward. Use the arrow keys to visit a stop and Home to show the network. Change the flow data, colors, direction indicators, gaps, arc depth and curvature.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Each flow uses zero-based from and to indexes and an amount above zero. Values count both ends when measuring a sector. A trip back to the same stop occupies two slots of that sector.
- Supply routes in a consistent unit. The demonstration uses fictional trip counts. The direction switch hides or shows the tips without changing the order of the links.
- Font sets the stop names around the ring. Caption font sets the summary below the chart, including the selected stop’s totals.

## What to preserve

Colored arcs surround one circle. Interior ribbons curve between particular arcs, growing broader wherever a group occupies more of the outer circumference. Short labels follow the outer edge.

## Implementation

Build a flow list from zero-based stop indexes and positive amounts. Each route occupies a slot at each end. The optional tips identify arrivals. Select a stop on the ring or use the arrow keys to isolate its routes. Home returns to the combined total. The lower summary reports the selected stop’s outgoing and incoming counts.

## Brand and content controls

Supply stops, a directed edge list and a shared unit. Set the stop names in the main font and the changing summary in the caption font. Edit arc depth, gap, bend, color, direction indicators and emphasis.

Use one unit throughout. Reconcile the network total with the sum of all route amounts. A self-link contributes once to departures and once to arrivals.

## Example adaptation

Show exchanges between departments in a shared materials library, letting a reader compare returns with loans from any one workshop.

## Acceptance check

Check a self-link, a return trip and a disconnected stop. Confirm the selected summary matches the data and stays readable at phone width.

## Reference

[Flourish](https://flourish.studio/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
