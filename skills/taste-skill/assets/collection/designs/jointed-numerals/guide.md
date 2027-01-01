---
name: jointed-numerals
description: "Build numbers from colored arcs, change individual digits, show time at a location or count down to a real event."
---

# Jointed numerals

## Use the working template

Colored bends and straight pieces snap together into a number, a clock or a countdown. Each change moves just the pieces of the affected digits.

Set a number or send a counterset event from the page. Enter a countdown target with a time zone, or select Clock and enter a city’s time zone. Countdown emits timerend at zero.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Number accepts digits, spaces, a plus or minus, comma, period, slash, colon and percent. For a clock set zone to local or a city such as Asia/Tokyo.
- Use a full date with UTC or a time zone offset, such as 2028-01-01T09:30:00+01:00. A countdown stays at zero after that moment.

## What to preserve

Der Baukasten connects colored quarter turns into a family of different characters. Preserve the thickness relationship and tangent at each joint. Maze’s Disco Conf page separates the countdown by interval. The Rains launch places the intervals directly over a photograph.

## Implementation

Start with Number and replace value. Give the value enough room for the widest expected digit including punctuation. The component draws each digit from a small set of straight and curved pieces. The pieces hinge at a fixed end and settle into place. When a number changes, the digits that remain keep their positions.

For a real-time figure, send a CustomEvent named counterset to the mount element with detail containing value and an optional accessible label. To repeat the entrance animation send replay set to true. Use an actual time zone when switching mode to Clock, such as America/Chicago. A local clock follows the device settings.

## Brand and content controls

Set the color order, number of bands at each bend, gap between units, thickness and paper. Two inks work well on a busy page. A transparent background shows the image behind the digits. Use a dark or light backing if the subject competes with the numbers.

Choose Countdown only for a real scheduled date. The target must include the UTC marker or time zone offset. Studio’s example points to the start of 2028 in UTC. Localize the unit labels together. The counter shows zero at the end and emits timerend once. Use that event to open the next state on the page. A script-driven clock should have a written start time nearby.

## Example adaptation

Show the year on a festival poster. To announce the exact start of the event, switch to Countdown. Once the event begins, show a live local clock.

## Acceptance check

Compare 1, 2, 4, 7 and 8 at phone width. Test a new target date, one expired date and a zone with a half-hour offset. Verify the transition to zero, a return from a hidden tab and quiet mode with duration set to zero.

## Reference

[Der Baukasten](https://www.der-baukasten.com/) · [Awwwards](https://www.awwwards.com/sites/der-baukasten) · [Recording](https://www.awwwards.com/inspiration/footer-animation-der-baukasten) · Site of the Day · Sep 23, 2025

[Maze event countdown](https://mobbin.com/sites/sections/f1932dd7-d181-45e1-a395-1b42541895d6) · [Rains early access](https://mobbin.com/sites/sections/6efdded0-c82c-47c3-b304-4cba52056fb6)

The number shapes, paper colors and moving joints are independent adaptations. No original illustration, brand mark or event copy is included.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### New year countdown

Four time intervals count down to midnight on January 1, 2028 in UTC.

Set target to the exact start of the event. Include its UTC offset. Enter the names of the four units in the language of the event.

Use the automatic layout for narrow screens. When the countdown reaches zero, the page can listen for timerend to change what comes next.

### Kathmandu time

A clock uses Nepal’s time zone. Only the changing digits pivot.

Replace the zone with a named region such as Europe/Berlin. Leave seconds on to see the motion or turn them off for a quiet office clock.

Choose inks that stand out from the paper. Keep the city name beside the clock on a page that shows several places.

### Share of a total

A two-ink percentage sign and a changing figure for a result or a progress count.

Pass the actual formatted percentage as value and describe what it measures in the label. The default percentage is a sample.

When a filter changes the result, send the new number with a counterset event. Keep the same slot width if the surrounding text should stay still.

### Nebenzeit · Ortszeit

One instant is read in each selected city. Only the affected groups of colored strokes turn when the visitor switches location.

Set mode to Number and supply the padded local string. Send counterset on the mounted root with the next value. The four colors are reused for the work rules, meeting, exceptions and calendar. Leave entrance off so the time is useful on the first frame.

Check a fractional UTC offset. A change of viewing city must never move the event.
