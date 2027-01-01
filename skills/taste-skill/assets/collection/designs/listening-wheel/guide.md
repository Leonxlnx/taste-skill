---
name: listening-wheel
description: "Build a listening wheel for a short record, sample pack or spoken guide. Use the fixed circle as the common player and give each title a replaceable recording."
---

# Listening wheel

## Use the working template

An arc of album covers keeps the chosen track level with a single circular player. Change the recordings, artwork, track details and spacing independently.

Select a recording or swipe along the list. Play, pause, skip, scrub or save the current recording. Use Up, Down, Home and End inside the list. Nothing plays on entry.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use your own cover photos and WAV or MP3 clips. Choose the starting track with First. Set a typeface for the track names and one for the playback clock.
- The list accepts between 1 and 36 items. A trackchange event reports the index, name and label. A track without a recording is still selectable and does not play simulated audio.

## What to preserve

The logo at Link faces a curved rail of names. One item sits level with the logo. Distant pairs retain their horizontal alignment while moving away from that anchor. Here the anchor is a single player and the rail is the queue. Keep the current title readable in the middle and the skip controls stationary.

## Implementation

Use one audio element for the entire instance. A selection made while paused stays quiet. After someone presses play, a new track takes over from the previous one. Stop on the last sample of a recording. Supply a working save link if redistribution is appropriate. Surface real playback errors. Respect reduced motion and make the title, elapsed time and native range independent of the transition.

## Brand and content controls

Replace items with 1 to 36 records. Each needs a name, a short label, a square or center-safe src image and an audio URL. Leave the audio empty for a listed recording without a preview. The bundled audio contains original, locally synthesized four-bar excerpts from Tally Radio. Studio and the agent tool accept WAV and MP3. A browser may require a playback gesture. In a hosted app, use a stable audio URL with byte-range support. Turn off showDownload for licensed tracks without a download. This changes presentation only.

Use first to choose a one-based starting point. Set visible to 3, 5 or 7 for a quiet or busy rail. Set bow to zero for a straight column. Adjust artwork and spacing before increasing size. Pair the headline font with a clock face that has tabular figures. Check paper, ink, accent and buttonInk at the final contrast. Use the bubbling trackchange event to update any adjacent notes. Its detail carries a zero-based index, name and label.

## Example adaptation

For an exhibition guide, use a crop of each artwork and put the room number under its name. Lead with the piece in the visitor’s room. Selecting a different object can switch a transcript alongside the player.

## Acceptance check

Keep the controls reachable on a phone. Try the first and last item, a long title, a track without audio and one without a cover. Verify pause, seek, download, swipe cancellation and keyboard focus. Confirm a change of album stops the previous recording, including after unmount. Offer a transcript next to spoken content.

## Reference

[Link](https://link.com/de)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
