---
name: waveform-with-measured-phase-intervals
description: "Move an event along several waves and compare the intervals on either side."
---

# Waveform with measured phase intervals

## Use the working template

A sliding phase marker measures several time spans at once. Each channel has an independently adjustable frequency, phase and amplitude over the same timeline.

Enter event positions as fractions, choose a primary wave and scrub or use the keyboard to reposition the selected guide. Adjacent labels update in time units.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Events are sorted. The active event stays within its two neighbors and the other events remain fixed. A minimum spacing keeps short intervals from crossing.
- Font sets the time below the selected event. Caption font sets the intervals above the curves. Home and End move the selected event to the nearest allowed positions beside its neighbors.
- With fixedEvents on, the event positions represent observations. A separate probe travels across them and leaves the time spans intact. Use axisLabel for a localized slider name. Dispatch a CustomEvent named phase:seek on the mounting element with detail in axis units to move the probe. Use a finite time bounded by length.

## What to preserve

Several continuous curves cross a dim square grid. Dashed vertical guides align selected samples with a round marker on the lower axis. Small dimension lines show distances between events above the waves.

## Implementation

Enter each wave as cycles, amplitude and phase in degrees. Place the events as fractions of the shared duration. The active event is counted from one after sorting. Drag its guide or use the arrow keys to move it. Home and End take it to its allowed endpoints. The selected time and the adjacent intervals use the same duration and unit.

## Brand and content controls

Choose the wave definitions, time unit, duration, event positions, active marker, grid and stroke. Set the selected time with the main font and the upper interval labels with the caption font.

Change the duration when converting units. The sample labels use one decimal place for the selected time and whole units above the waves.

## Example adaptation

Compare tidal height at two inlets and measure the delay between the crest at one and the crest at the other.

## Acceptance check

Press Home and then Right, followed by End and then Left. Each arrow should move the active guide immediately unless the neighboring events leave no room. Check the displayed time against the accessible reading.

## Reference

[Endel](https://endel.io/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Nazaré wave period

Read a seventeen-second interval on a diagram lasting thirty-seven seconds.

Divide the elapsed times by the window duration for events. Set cycles to the window divided by the period.

Keep fixedEvents on when displaying measurements. Pass updates from the timeline into the caption.
