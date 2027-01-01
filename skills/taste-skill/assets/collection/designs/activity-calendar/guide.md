---
name: activity-calendar
description: "Build a daily activity calendar with a short date strip, a weekday grid, a weekly heatmap, local time conversion and an accessible day inspector."
---

# Activity calendar

## Use the working template

Inspect a single day, a short run of dates or a full year of activity. The same count scale follows the data from a labeled strip into a weekly heatmap. Outlined squares mark missing records.

Hover or tap a day, drag through the grid or step through the dates with the buttons. The arrow keys follow the grid. Home and End jump to the bounds. Page Up and Page Down move four weeks.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Daily counts begin on startDate. Negative counts mark unknown days. Set levels to ascending thresholds for the colors after the zero fill.
- Timestamps override daily counts. Enter an ISO timestamp and optional count on each line, separated by a comma. Times without an offset use UTC. Date-only values keep their calendar day.
- The first local timestamp starts the series unless useStartDate is enabled. Repeated dates are summed. Empty days between records count as zero. Each view holds up to 732 days.

## What to preserve

The observed calendar uses seven rows of tiles. A gray-to-green wave crosses the field from right to left as each tile briefly turns edge-on. Keep the final values legible with motion disabled.

## Implementation

- Generate one record per calendar day. Convert timestamped observations into the chosen time zone before counting. Move between dates by calendar-day indices to avoid daylight-saving shifts.
- Keep the total and focused date in an independent header. Show one through seven dates in a strip with printed counts. For eight through 49 days, start each row on Monday, place its date in the margin and put counts in the cells. The first row can begin with blank spaces before the data starts.
- For longer runs use seven rows per band, weekday guides and month labels. Wrap the weeks to preserve the available tile size. Show year hints for extended histories.
- Use the same thresholds and missing-data outline in every layout. Narrow each tile horizontally, switch palettes at its narrowest point and expand again. Respect reduced motion and leave the full chart interactive throughout.

## Brand and content controls

Provide a comma-separated daily series, a start date and a unit. Set the singular label if the unit needs one. A negative daily count signals missing data. For event logs provide one ISO date or timestamp per line, optionally followed by a comma and its count. Empty lines and invalid dates are ignored. The earliest local date starts the event series by default. An invalid time zone falls back to UTC.

Choose a locale for dates and number formatting, a text face and a caption face. The first palette color represents the lowest band. Supply ascending positive thresholds, up to eight, with a matching ramp. Calibrate levels to the real distribution. Test the outline against both the background and the darkest tile. Use a frame at least 320 by 280 pixels.

## Example adaptation

Track daily bike repairs across a season. Sum each shop’s local timestamps, use a pale amber ramp for busy days and leave a missing daily inventory sheet outlined. For a service report covering three days, reuse the strip and its exact counts.

## Acceptance check

Compare the header with the sum of known counts. Check one, three and seven days, a midweek start, a year boundary, a daylight-saving change and an all-missing series. Confirm the same date and value with touch and keyboard. Keep the date list available to assistive technology even when a history is dense.

## Reference

[Carter Ogunsola](https://carterogunsola.com/) · [Awwwards](https://www.awwwards.com/sites/carter-ogunsola) · [Recording](https://www.awwwards.com/inspiration/about-telemetry-carter-ogunsola) · Site of the Day · Nov 19, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
