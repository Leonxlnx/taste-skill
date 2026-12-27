# Sandhill cranes

This React 19 study lets a listener find, replay and annotate short passages in a 24-second field recording. Each illustrated crane stands for one of 15 listening windows. A window can contain several overlapping voices. The illustration does not estimate a bird count or reconstruct the flight path of the recorded flock.

## Integrating the scene

Render the default export from `Example.tsx` or use the named `Flock` export from `Flock.tsx`. The latter imports `flock.css`. Both files use strict TypeScript and standard browser APIs. The only runtime package is React.

The example expects `./sandhillcrane.mp3` on your own site. Supply the original recording credited below. The package includes no audio. `WithResult` in `Example.tsx` includes the loader and a session notebook. The host can replace `readAudio(name, signal)` with a stable function reading a file from its own collection. Return a **fresh** ArrayBuffer each time. Decoding consumes the bytes. A different recording needs new cue times, peaks, illustration and credits.

```tsx
import { Flock, type FlockObservation } from './Flock'
import { readAudio } from './Example'

const notes = new Map<number, FlockObservation>()

export function Study() {
  return (
    <Flock
      src="./sandhillcrane.mp3"
      readAudio={readAudio}
      onSave={note => { notes.set(note.call, note) }}
    />
  )
}
```

`onSave` accepts a `FlockObservation` and may return a promise. For the initially selected passage, saving the edited label “Rolling trill” yields the following value.

```json
{
  "recording": "./sandhillcrane.mp3",
  "call": 9,
  "start": 11.38,
  "end": 13.11,
  "peakTime": 11.81,
  "peakHz": 766,
  "label": "Rolling trill"
}
```

Times are seconds from the beginning of the file. Call numbers start at 1. The demo keeps edits and saved notes in memory until the view is unmounted. A rejected save keeps the draft intact. Hosts can implement durable storage through the callback.

## Reading the scene

- I chose listening windows around visible bursts in the recording. The peak measurements use an 8 kHz analysis copy, a 512-sample Hann window, 10 ms steps and the strongest spectral bin from 430 to 2,300 Hz. Frequencies are rounded to the nearest hertz, with a spectral resolution of about 16 Hz. The strongest bin can represent a harmonic.
- Peak time sets each bird’s horizontal position. Stronger peaks produce larger unselected birds. Flight height, wing strokes, the hills and the editable descriptions are illustrative. On small screens nearby birds move aside as the selected crane comes forward.
- The strip below the sky is a spectrogram of the fetched recording. Brighter marks represent more energy. Frequency increases upward from about 300 to 2,600 Hz. Its 1,200 columns span the recording. A browser without 8 kHz offline rendering uses a 2,048-sample transform at 44.1 kHz.
- Play a crane to hear the unfiltered recording within its time window. Brief fades at the edges suppress clicks. Repeat replays the selected window only. Playing the full recording follows the windows in sequence. Playback always requires a user gesture.

## Verification flow

1. Load the example with the MP3 available. Confirm that there is no autoplay. The large crane starts at call 9 of 15, with “Loudest passage”, 11.38–13.11 s and a peak near 766 Hz.
2. Select **Play selected clip**. A narrow playhead should cross the highlighted interval and stop after approximately 1.73 s. Enable **Repeat selected clip**, start again and let it wrap. Pause and resume midway.
3. While a clip is playing, choose another bird. The old voice should stop, the sun should move to the new crane and only the new interval should play. Turn repeat off.
4. Choose **Play all 24 s**. The selection should follow the recording. Pause and resume. Drag the frequency strip near 15.41 s. Playback should stop and the view should select call 11, 15.10–15.78 s, near 688 Hz.
5. Tab to the selected bird, press Home, then End and Left. Expect calls 1, 15 and 14. Enter or Space plays the focused call. Arrow keys also step through calls when the frequency strip has focus.
6. Select call 9, replace its label with “Rolling trill” and press Enter. Verify the callback payload above and the saved dot. Navigate away and back. Edit again and press Escape to restore the saved text. A rejected callback should show an error and retain the draft.
7. At 320 px, pan the sky horizontally, tap a bird and use the previous and next controls. The rest of the page should stay within the viewport. In reduced motion mode the birds remain still, selection changes are instantaneous and playhead feedback remains available.
8. With a missing recording, verify an accessible error. Restore the file, use **Retry** and play again. For a race test, delay the MP3 response, select two different birds and release the response. Only the later choice should sound.

## Recording credit

[Sandhill Cranes](https://www.nps.gov/yell/learn/photosmultimedia/sounds-sandhillcrane.htm), Yellowstone National Park, May 17, 2007. Recorded by Shan Burson for the National Park Service. The original mono MP3 is public domain according to the accompanying NPS sound library credits. The illustration, labels and listening windows are original example material.
