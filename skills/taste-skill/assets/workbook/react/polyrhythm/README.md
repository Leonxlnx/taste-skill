# Nocturne

A stag beetle plays three low drum strokes against four dry woodblock notes from a moth. Follow the three spots on the beetle’s shell and the four eyespots on the moth’s wings through a twelve-step loop. The beetle snaps its jaws, then opens its shell during the low note’s decay. The moth folds and spreads its wings with the shorter wooden click.

## Integrate

Keep `Polyrhythm.tsx` beside `polyrhythm.css`. The component imports its styles. `Example.tsx` is a React 19 host with local state. Nocturne retains the same API as Peck! so the host can use either scene with the same phrase.

```tsx
import { useState } from "react"
import { Polyrhythm, initialPhrase, type PeckPhrase } from "./Polyrhythm"

export default function Music() {
  const [phrase, setPhrase] = useState<PeckPhrase>(initialPhrase)
  return <Polyrhythm value={phrase} onChange={setPhrase}/>
}
```

Omit `value` to let the scene manage the phrase. `defaultValue` supplies the starting local phrase and the target of **Reset**. The optional `className` styles the container. Set `--pk-height` to change the default minimum height of `100svh`. Allow short pages to scroll.

Every edit returns a complete phrase through `onChange`. `three` and `four` are ordered tuples of boolean accents. `shift` offsets the moth by 0, 1 or 2 twelfths of a cycle. `bpm` counts woodblock beats in the range 56–156. The default 96 BPM gives a 2.5-second loop. The host chooses how to store or share the phrase. Muting and playback remain local.

The art is original inline SVG. Two sets of synthesized resonances run through a low-gain Web Audio output. Audio starts only after a playback or preview gesture. The score continues visually without audio support. Hiding the tab pauses playback, and unmounting clears the timers and closes the audio context.

## Check

1. Start silent. Tap any spot to preview that note. Tap elsewhere on an insect to step through its notes. The matching symbols light together and a short line traces the pair. Press Play to hear both parts. Pause between two notes and resume.
2. Select a note while paused to preview it. Look for a star on the insect and the selected note. Check the matching boolean in the host result. Select again to remove the accent. Keyboard focus outlines the spots of the selected insect, or just the matching spot for an individual note.
3. Use **Shift moth** three times. The two parts meet on steps 5, 9 and 1. Left and Right on that button work in both directions. Use Tab, Enter and Space for the remaining controls.
4. Change tempo and mute during playback. Motion should continue while muted. **Reset** stops playback and restores the starting phrase while retaining mute.
5. Test at widths of 1440, 390 and 320 pixels. With reduced motion enabled only the spots and score should mark strikes. Switch tabs and unmount during playback to check cleanup.

## References

The [Oxford University Museum of Natural History](https://oumnh.ox.ac.uk/stag-beetle) informed the beetle’s paired jaws. The [University of Florida’s luna moth account](https://ask.ifas.ufl.edu/publication/IN737) informed the four eyespots and long hindwing tails. The ink colors, markings and percussion gestures are artistic choices.

[Ableton Learning Music](https://learningmusic.ableton.com/make-beats/make-beats.html) informed direct note editing. [Incredibox](https://www.incredibox.com/) and [Max Mörtl’s Visual Beat](https://www.red-dot.org/project/visual-beat-15159) informed the connection between each sound and a visible performer. No source artwork, code or audio is included.
