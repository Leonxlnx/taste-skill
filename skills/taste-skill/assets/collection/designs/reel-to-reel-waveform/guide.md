---
name: reel-to-reel-waveform
description: "Build a playback control with two changing reels and an editable waveform. Load a short recording or supply measured audio peaks for longer material."
---

# Reel-to-reel waveform

## Use the working template

Two slotted aluminum reels frame the oscilloscope of a field recorder. The winding radii change with position. At phone widths the transport moves below the reels.

Play, pause or seek in the recording. Replace the included excerpt with your own audio or import a peak envelope for a silent visualization.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace the demo with a WAV or MP3. Short local recordings use automatic waveform analysis where Web Audio is available. You can also paste your own comma-separated peak amplitudes.
- Enable playback with a press. A missing recording produces a silent timeline. The loaded recording supplies the actual duration. For recordings over 15 minutes, provide peaks directly.

## What to preserve

Two fine-line tape reels flank the audio signal. Three spokes and small hub details make the rotation legible. A contrasting playhead advances as remaining time decreases.

## Implementation

Use the audio clock as the source of truth. Reduce peak amplitudes into equal time bins, then draw the signal around a horizontal baseline. Keep the two spool centers fixed and let tape move between the hubs. Show a single column on a narrow phone. When playback is unsupported, the control offers a recording download. Include audio with permission to share it.

## Brand and content controls

Replace the recording, title and index together. The example uses a ten-second original excerpt from Tally Radio. Use WAV or MP3 and clear the old envelope when replacing the track. Automatic analysis is available for embedded clips up to 15 minutes in browsers with Web Audio. For remote, longer or unsupported recordings, set peaks to a comma-separated series of normalized amplitudes. Keep recording empty for a silent visualization. Set playhead as a fraction of duration. Choose independent faces for the time and caption, ink, reel color, cue and paper.

## Example adaptation

Present oral histories from a train station. Keep the same transport for each speaker and replace the signal, caption and transcript together.

## Acceptance check

Require deliberate playback and a keyboard seek control. Hide reel motion for reduced motion while retaining time feedback. Verify seeking to the end and restarting, changing the recording and removing the player during playback. Supply an accessible transcript alongside spoken audio.

## Reference

[Fiddle.Digital Design Agency](https://fiddle.digital/) · [Awwwards](https://www.awwwards.com/sites/fiddle-digital-design-agency) · [Recording](https://www.awwwards.com/inspiration/a-record-fiddle-digital-design-agency) · Site of the Day · Mar 3, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Tally master tape

The three-minute programme envelope on a two-reel tape deck.

These settings store the duration and peak samples. The standalone preview is a silent timing study until a recording is assigned.

The website synthesizes and attaches the track. Use the audio clock as the only playhead when replacing it.
