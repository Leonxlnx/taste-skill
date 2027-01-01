---
name: signal-comparison
description: "Build a paired amplitude viewer with a central crossing, calibrated loop heights, recent contours and a scrubbable timeline."
---

# Signal comparison

## Use the working template

Two channels share one amplitude scale. Each loop’s height follows the current measurement. Finer contours retain earlier samples. The trace below shows both channels across the full recording.

Drag or tap the timeline to compare an instant, or play through the samples. Arrow keys move one sample. Home and End reach the limits. Space starts or pauses the visual sequence.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Enter time, left and right for each sample. Values are nonnegative amplitudes in the same unit. A negative or absent value marks a missing measurement. Zero is a flat trace.
- The time axis uses the supplied spacing. Duplicate times keep the last pair. Playback traverses that span in the chosen duration and produces no audio.
- The example is a pair of illustrative calibration signals. A ceiling of zero fits the largest measurement. A positive ceiling sets a minimum for the common upper bound.

## What to preserve

The observed graphic has nested figure eights, a shared crossing and a quiet horizontal axis. Foreground contours remain stronger than the dotted approaches. Keep the precise central meeting point and the difference in emphasis between the selected reading and its history.

## Implementation

- Accept up to 240 paired amplitudes with numeric time positions. Sort by time and use the last record at duplicate positions. Use the same scale for both channels across the whole recording.
- Draw each half with horizontal displacement proportional to the sine of the parameter and vertical displacement proportional to the sine of twice that parameter. Traverse zero to π. Both halves start and end on the same origin. Each vertical extent uses its own reading divided by the common maximum.
- Keep the selected contour and its endpoint prominent. Use progressively narrower contours for previous samples, retaining their true heights. A measured zero rests on the horizontal axis. Leave a missing trace open and interrupt its line on the timeline.
- Draw the lower traces at their actual time positions. Use a solid line and circular marker for the left channel and a dashed line and diamond for the right. Bind the readouts, absolute difference and keyboard slider value to the same selected sample.
- Advance only after a playback request. Select the most recent sample at each elapsed instant. Stop at the last reading. Tapping or dragging takes control immediately. Use discrete readings with reduced motion.

## Brand and content controls

Set leftLabel and rightLabel, a shared amplitude unit and a time unit. Use a text face and a numeric caption face with the necessary glyphs. Set first to the one-based starting sample. Use precision to match the supplied instrument. Duration sets the playback time in seconds independently of the recording length.

Adjust reach, height, line widths, opacity and guide visibility to suit the frame. Use contrasting traces on a quiet background. Reduce history to simplify a compact graphic. The default fits 390 by 205 pixels. Keep endpoint names short at that height.

## Example adaptation

Compare simultaneous vibration measurements from two motors on the same test bed. Supply peak amplitudes in the same units at each elapsed time. Set the ceiling to the instrument range and choose a sample near the largest observed separation.

## Acceptance check

Compare loop heights against a known pair such as 33 and 99. Their ratio should be one to three. Test measured zero against a missing channel, unequal time intervals, duplicate times, a single pair and an empty array. Check drag, touch, arrow keys and cleanup during playback.

## Reference

[ElevenLabs](https://elevenlabs.io/music) · [Mobbin](https://mobbin.com/sites/sections/0c79a452-e986-4568-93ac-5b83766edea8)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Left and right

The two channels of the actual stereo loop in 100 ms windows.

Each point gives the root mean square amplitude of 2,400 samples multiplied by 1,000. The original loop runs at 24 kHz. A value of 1,000 represents full scale.

Keep one amplitude scale for both channels. The animated pointer is a visual readout, with no audio attached.
