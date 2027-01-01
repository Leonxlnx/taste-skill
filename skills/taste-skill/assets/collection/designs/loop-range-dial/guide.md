---
name: loop-range-dial
description: "Select a time interval on a circular waveform. Two accessible handles trim a glowing portion of the trace and report the resulting start, end and duration."
---

# Loop range dial

## Use the working template

A waveform wraps around a time dial. Two handles bound a luminous slice of the signal. The center shows its duration and both endpoints.

Drag a handle to trim the selection. Drag the lit waveform or the center readout to shift both endpoints. Use Tab to select a handle and the arrow keys to step through tenths of a second.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set Duration in seconds. Loop Start and Loop End are fractions of the full track.
- Replace the example signal with your own normalized points and listen for loopchange on the parent. The dial selects a range without playing sound.

## What to preserve

The source uses one quiet trace with a brighter section inside an illuminated mark. The two strokes meet at the same coordinates on both sides. Preserve this continuous trace and the local bloom. Here the two endpoints of a time selection define a sector of a dial.

## Implementation

- Give the dial a bounded host. Start with a square of at least 320 pixels. The instrument fits the shorter side and keeps its labels upright.
- Sort the supplied points by time. Each horizontal coordinate maps to an angle and each level changes the radius. Keep the time spacing intact when smoothing the curve. Use one cached path for both passes so changing the selection never shifts the waveform.
- Draw the subdued pass first. Clip the colored trace and its bloom to the active sector. Place the two moving handles above both guide lines. Separate the handles radially when the time span is too narrow to show them side by side.
- Expose two native range inputs in start-to-end tab order. Keep the allowed limits synchronized. Arrow keys move one tenth of a second, Shift with an arrow moves one second and Page Up or Page Down takes a larger step. Home and End reach each handle’s current limits.
- A drag on the lit waveform translates the range by angle. A horizontal drag across the center translates it by distance. Hold the interval length fixed at the track edges. Escape during a drag restores its starting values. Otherwise Escape restores the configured range.

## Brand and content controls

Set `duration` and `minLength` in seconds. Use fractions from 0 to 1 for `loopStart` and `loopEnd`. The control sorts the initial endpoints, resolves the minimum duration and rounds edits to tenths of a second. Choose a meaningful minimum for the material.

Pass 2 to 512 normalized `points`. A point's `x` is elapsed time divided by total duration. The level `y` runs from 0 to 1, with 0.5 on the centerline. Use representative peaks and troughs from a longer source. Replace the illustrative sample before presenting a recording. The example runs without an audio source or playback controls.

Use the four `colors` in order across the selected interval. Tune `luminance` for bloom, `stroke` for line thickness, `height` for amplitude and `smoothing` for curve shape. Match `divisions` to convenient time increments. The `gap` is the unoccupied angle in degrees. Keep `speed` at zero for a stationary selection. A positive value sweeps a highlight across the interval, with motion disabled when reduced motion is requested.

Choose `font` for the duration and `captionFont` for the timestamps. Keep `label` short and localize both `startLabel` and `endLabel`. Listen on the parent for the bubbling `loopchange` event. Its detail contains `start`, `end` and `duration` in seconds. Pass those values to your application’s playback or clipping logic. Call the returned cleanup function before remounting.

## Example adaptation

Select a short section of a field recording for a listening exercise. A student can move the same interval across the track, then adjust one endpoint to isolate a sound.

## Acceptance check

Drag either handle toward the other and verify the minimum length. Translate the whole span against both track edges. Check a short selection on a long track, a new signal, keyboard focus, touch cancellation and reduced motion. Verify the reported duration against the visible timestamps.

## Reference

[Linear](https://linear.app/) · [Mobbin](https://mobbin.com/sites/sections/d503d4d3-2098-4d36-a2bd-f274666d2942)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Two bars

Set an excerpt on the actual 19.2-second loop.

The line follows the higher absolute peak across the two channels, normalized to the highest peak in the loop. The opening selection spans two bars at 100 beats per minute.

Drag both ends to mark an excerpt. Connect the selection event to a player if you want to hear it.
