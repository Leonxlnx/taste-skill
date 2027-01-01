---
name: daylight-dial
description: "Build an independent background using daylight dial. Place a marker at radius 38 percent of the shorter dimension."
---

# Daylight dial

## Use the working template

A thin clock marks the sun’s position across a sky wash. Time, weather colors and editorial labels can be fed by the host. A short arc follows the hand and becomes warm near dusk.

Drag around the rim or use arrow keys to scrub the sky. Supply local time, set a phase or let a fictional day roll by. Toggle the caption and change its typeface.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Local time uses the device clock. A manual selection takes precedence. A host timeline can dispatch daylight:seek with a decimal hour, including values after midnight. Pass null to resume the clock. Set interactive to false when the page drives the dial.
- Labels are keyed to a 24-hour day. The nearest name takes over halfway between the adjacent keys. Speed advances the day only when local time is disabled.
- Use minuteStep 15 to snap the sun to quarter hours. Zero means continuous dragging. Set timeLabel for the accessible name. Manual changes emit daylight:change with detail.hour, minutes and action. The daylight:seek command is silent, so it can synchronize another view without a feedback loop.

## What to preserve

A bright point moves along a thin circle over a changing sky. A small section of the circle around the moving point becomes more visible. The horizon takes on a warm color as the point nears the bottom.

## Implementation

Place a marker at radius 38 percent of the shorter dimension. Derive a normalized turn from local time or a supplied phase. Sweep a short bright arc with a soft end cap centered on that angle. Interpolate sky, horizon and lower bounce stops independently between keyed palette samples in a perceptual color space. Change the center caption at the midpoint between stops.

## Brand and content controls

Supply time and label pairs, an orientation, horizon height, arc span and the brand's sky palette. Let a range control or the arrow keys move the marker.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

For a ferry site, map five tide stages to slate, sea green and apricot skies.

## Acceptance check

Check midnight wrap and the near-white arc at noon. Freeze the sky during keyboard selection when motion is reduced.

## Reference

[Inkwell](https://inkwell.tech/) · [Awwwards](https://www.awwwards.com/sites/inkwell) · [Recording](https://www.awwwards.com/inspiration/micro-interaction-on-headline-inkwell) · Site of the Day · May 26, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Fern · Tageslicht

Move the time of day in quarter-hour increments. The sky, the listeners' photograph, wind and bird gain share the selected hour.

Set hour and minuteStep. Arrange colors for night, dusk and daytime. Supply timeLabel and localize labels. Send daylight:seek with hour and listen for daylight:change. Bind the same hour to sky, photo luminance and audio balance. Always keep a keyboard or labeled button alternative.

Choose a time of day for the current landscape. Ordinary vertical scrolling must leave the time alone.

### Zisch · Über Nacht

The sky turns from dusk through midnight to daybreak around the frozen pop.

Hide the caption and pointer controls. Send daylight:seek with the hour on a continuous 24-hour scale. Midnight wraps naturally.

The image conveys a night of freezing. There is no timer to set.

### Nebenzeit · Tagesuhr

The rim of the 24-hour dial edits the actual meeting. Its daylight colors distinguish morning from evening. They do not predict astronomical sunrise.

Set zone to the first city and minuteStep to 15. Use daylight:change to choose an available time and daylight:seek for the resolved local hour. In a skipped or repeated hour keep the explicit UTC offset from the native list.

Compare 01:45 and 03:00 on the spring clock change. Offer both choices for the repeated hour in autumn.
