---
name: a-drawn-timeline-with-nested-repeats
description: "Build an independent data using a drawn timeline with nested repeats. Choose a common integer time base."
---

# A drawn timeline with nested repeats

## Use the working template

A silent five-lane sequence diagram shares a frame ruler. A clip is stored once and repeated at its own interval. The playhead can cross clipped waveforms, level envelopes and markers. The score layout maps timed events to the illuminated keys below their lanes, drawing on the pitch positions in Google Chrome Music Lab and the performance cues in the Alan Menken site.

Scrub the position, click Play or rewind. Change each interval, offset, visible span, signal samples and mode. All lanes share the step count and the playback clock. For a listening page select Piano roll. Send a timeline:seek event on the host with detail.seconds from the recording.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use cells, wave, line or hits. Enter normalized samples as comma- or space-separated numbers. Offset, period and size use the same integer ruler, and size is limited by the period.
- The visual samples are synthetic. This component has no sound generator or playback dependency.
- With layout set to Piano roll, put timestamped MIDI note numbers in notes, for example 0:48+60 0.5:67 1.5:65. Set runtime, playhead and lookAhead in seconds. The distance between successive attacks controls mark length. The view omits notes outside lowNote and highNote. Set split at the pitch where the second ink begins. Use dark ink for accidentals in colors[2].
- Use one time source. With autoplay enabled, reduced motion holds the playhead. To change to an external transport send timeline:notes with detail {notes, length, seconds} where notes is an array of [seconds, [pitch, pitch]] records. Then send timeline:seek with detail {seconds}. Send {seconds, driven:false} to give the clock back. Keep the audible player in your page.
- The pitch study draws on [Chrome Music Lab](https://musiclab.chromeexperiments.com/Piano-Roll/) and the [Alan Menken site](https://www.awwwards.com/sites/alan-menken). The event visualization runs locally.

## What to preserve

A line drawing of four horizontal tracks contains repeating bars, short waveforms and a thin envelope. Small keys identify the rows at the left. The top strip subdivides the full composition into much smaller intervals.

## Implementation

Choose a common integer time base. Give each track its own event type and draw intervals before filling them with a tick sequence, envelope or min–max trace. Repeat only the stored source interval and trim the final repetition at the track boundary. Draw a heavy outline around the whole score and use hairlines for internal steps. Let a single indicator run across all tracks.

## Brand and content controls

Provide duration, track names, signal or event data, repeat period, per-track ink, optional key glyph, label face and playhead. Keep it a playback diagram.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Show how a looping light show lines up the façade lights, overhead beams and house lights over a single cycle.

## Acceptance check

Try unequal repeat lengths and an empty track. Aggregate events when ticks become subpixel, and expose start, end and repeat counts as text.

## Reference

[teenage engineering](https://teenage.engineering/products/ep-133)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Goldberg · Klaviatur

Read the pitch and onset of the notes of all eight pieces, in the same lanes on a full width piano keyboard. The source clock switches from a muted study to the selected performance.

Set layout to Piano roll. Enter time and MIDI pitches in notes, specify the two outer white keys and split the voices by register. Send timeline:notes with an array, length and seconds for a whole recording. Drive timeline:seek from currentTime during playback.

The short preview cycles silently. Once a measure is selected, the keys stay tied to that instant. Looking ahead by twelve seconds shows the space between the first two phrases.

### Doubletake · Tonspur

Follow the pitched attacks of the current arrangement on a live piano roll. The display reads the same bass, chords and bell events as the audio worker.

Use the Piano roll layout with autoplay off, runtime 19.2, lookAhead 4.8, keyboard 0.29 and pitches 30 to 87. Build notes from the same score as the audio worker. Send timeline:notes after a station change and timeline:seek with the current tape time. Include the first 4.8 seconds again after the end only for the visual lead.

Hear the difference between the three arrangements and see when each pitched instrument enters.
