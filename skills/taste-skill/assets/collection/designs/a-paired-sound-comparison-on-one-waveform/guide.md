---
name: a-paired-sound-comparison-on-one-waveform
description: "Build an independent data using a paired sound comparison on one waveform. Load two user-provided recordings of the same event or equivalent aligned measurements."
---

# A paired sound comparison on one waveform

## Use the working template

Two sample arrays share a centered envelope and a calibrated horizontal scale. A dim outline keeps the previous condition in view. The readout reports a relative signal ratio instead of an unsupported decibel claim.

Switch conditions, select peak or RMS, paste measurements or change the shared time interval. The ratio is first over second, calculated before visual tapering. In Takes mode, a row selects its recording on the common time axis. Cue lines are specified in the same units as the recording lengths.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Input samples should cover the same duration with a common reference level. Use a normalized amplitude series in each field.
- Selecting a trace emits waveform:change on the mount point with detail.index (0 or 1) and detail.label. Send waveform:select with detail.index to select silently. Send waveform:position with detail.fraction in [0,1] to move the playhead within the visible window. Use null to clear it. Supply your own accessible transport controls. No audio is played by the component.
- For a chart without a numeric ratio turn showReadout off. Use it when comparing performances with different attack, tempo or duration. Identify the shared horizontal scale and the amplitude unit in adjacent text.
- Takes puts both signals on a shared time axis with two clickable rows. Supply firstLength and secondLength for the visible windows in the same unit. Enter optional cue positions measured from each window start in firstMarks and secondMarks. Space or comma delimiters work. Set locale for the time labels. Use waveform:position with a normalized fraction for the selected take.

## What to preserve

A warm waveform tapers toward the edges on a dark ground. A measured sound difference shares its frame with two selectable listening conditions underneath. One condition is visibly active.

## Implementation

Load two user-provided recordings of the same event or equivalent aligned measurements. Use one time axis and one amplitude scale for both. Calculate the same peak or average measure for each interval, drawing the selected envelope around the centerline. Keep a faint comparison trace if it improves legibility. Switching sources should hold the playhead at the same sample time, with a short crossfade. Show a decibel claim only when a separately supplied, calibrated measurement supports it.

## Brand and content controls

Configure source labels, recording files or sample arrays, unit and method, time window, bins, baseline, comparison color, waveform thickness and end falloff.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Compare two recordings of rain from either side of a studio window with the same microphone settings, using a clear transcript of the audible difference.

## Acceptance check

Never start sound before explicit playback. Check rapid switching, unequal clip durations, unavailable audio and silent intervals. Offer a text or static chart alternative.

## Reference

[Quiet Cubes](https://quietcubes.com/) · [Awwwards](https://www.awwwards.com/sites/quiet-cubes) · Site of the Day · Dec 6, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Goldberg · Aria da capo

Two audible takes with separate bar lines and one common scale in seconds. On switch, continue in the corresponding bar.

Choose Takes. Sample both recordings with one gain. Supply length and bar marks for each trace in seconds. Use waveform:change to select the recording and waveform:position for its progress. Match the fraction of the current measure before resuming the other take.

Both endings sit on the same axis. Switching takes retains the musical position even though the two recordings run at different speeds.

### Speech turns

Measure two people separately on one shared timeline. This preset contains their envelopes only.

Use the same number of windows per voice. Keep each silent section at zero, even when comparing very short phrases.

Draw the cursor with waveform:position and detail.fraction. Follow waveform:change to play just that set of windows.

### Tally Radio · Glockenpaar

The same bell phrase plays at two pitches. A cue crosses the actual recording for the selected take.

Use layout Takes and mode peak. Reduce each stereo excerpt to peak magnitude per millisecond. Set firstLength and secondLength to 2.5 seconds and mark .625 and 1.09375 on each. Send waveform:select and waveform:position from the audio clock. Bind waveform:change to the matching clip.

Compare the first and last tracks without moving the station playhead.

## In a page

With `layout` set to `Takes`, use `waveOnly` only when real text and controls outside the canvas identify the active take. Keep elapsed time and playback state tied to the same transport.
