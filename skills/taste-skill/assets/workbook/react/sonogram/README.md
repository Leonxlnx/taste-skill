# Sonogram

Drag across a recording’s waveform to make a spectrogram of that passage. Hear the selection, take a 16-bit WAV into an editor, or save a 2,000 × 1,250 PNG sound print. The graph comes from the decoded audio. Gold marks stronger sound at each frequency.

## Put it on your page

Keep `Sonogram.tsx` next to `sonogram.css`. The client component imports its styles. React is the only dependency. The component makes no network requests and opens playback only after a gesture.

```tsx
'use client';

import { Sonogram } from './Sonogram';

export default function LocalRecording() {
  return <Sonogram />;
}
```

With no props, the visitor gets a local audio file picker. To use media already held in client state, pass a `File`, `Blob` or encoded `ArrayBuffer` through `audio`. The original bytes remain usable. A photograph is optional.

```tsx
'use client';

import { useState } from 'react';
import { Sonogram, type Excerpt } from './Sonogram';

export function ListeningDesk({ sound, picture }: { sound: File; picture?: File }) {
  const [cut, setCut] = useState<Excerpt | null>(null);
  return (
    <section>
      <Sonogram
        audio={sound}
        name="Dawn chorus"
        initial={{ start: 1, end: 3 }}
        photo={picture && { data: picture, alt: 'A songbird on a branch' }}
        onExcerpt={setCut}
      />
      {cut && <output>{cut.frames} audio frames selected</output>}
    </section>
  );
}
```

## Use the selection

`onExcerpt` receives the initial selection and each settled edit. It receives `null` during a drag, when the source is discarded or while decoding. A result includes `id`, `name`, `start` and `end` in seconds, `channels`, `sampleRate`, `frames` and `toWav()`. Call `toWav()` to produce the WAV Blob for that exact cut. Keeping a result retains its decoded source. For long-lived references, keep the Blob and release the result.

`WithResult` in `Example.tsx` saves one selection in a separate audio player. Choose **Keep as reference**, change the recording, and replay the earlier call. **Replace reference** updates the player. The example releases the old object URL when the selection is replaced or the player closes.

## Adapt the component

- Set `name` for the title and `fileName` for exports. A supplied File provides defaults. Set `place`, `date` and `by` for the sound print. A photograph takes `data` as a Blob or File, `alt`, optional `by` and optional `focus` as horizontal and vertical percentages followed by magnification. Use `data: null` to reserve the portrait area while loading.
- Supply short, browser-decodable mono or stereo clips. Web Audio decodes the entire file. The default processing and WAV rate is 48,000 Hz. Set `sampleRate` to the known source rate to avoid resampling. Playback softens the boundary clicks with a short fade. WAV export keeps the decoded levels.
- `initial` uses seconds and defaults to the first four seconds or the whole file if shorter. `maxHz` accepts 3000, 4000 or 6000. The frequency axis is linear. Energy is relative to each recording’s strongest displayed bin. The display is a mono mix. The WAV preserves channel order.
- To manage a collection, pass `gallery={{ items, selected, onSelect }}`. Each item has a unique string `id` and a `name`. Update `selected` and supply the matching audio and metadata together. Clear the old `audio` and set `loading` while preparing the next source. Keep byte references stable across unrelated renders.
- Set `className` or `style` on the container. The ink and accent colours are custom properties in `sonogram.css`. The graph’s colour ramp lives in `Sonogram.tsx`.

## Optional sample gallery

The default `Example` reads only the selected pair of local files. Supply one `.mp3` and one `.jpg` for each of the five stems below, served beside the page. For example, the first pair is `./westernmeadowlark.mp3` and `./westernmeadowlark.jpg`. The media files are separate from these four source files. Adjust the paths in the example for a nested route. An unavailable MP3 offers the local picker. An unavailable photo leaves a full-width graph.

| Stem | Recording | Photograph |
| --- | --- | --- |
| `westernmeadowlark` | NPS & MSU Acoustic Atlas / Jennifer Jerrett | NPS / Neal Herbert |
| `elk` | NPS / Neal Herbert | NPS / Neal Herbert |
| `raven` | NPS / David Restivo | NPS / Jacob W. Frank |
| `bison` | NPS / Shan Burson | NPS / Neal Herbert |
| `sandhillcrane` | NPS / Shan Burson | NPS / Jacob W. Frank |

The sample metadata refers to public-domain Yellowstone National Park material. The dates belong to the recordings. The photographs show the species on different dates. Replace credits and initial ranges when supplying other material.

## Check

1. Open at 1,440, 390 and 320 pixels. The meadowlark starts silent at 11.40–13.30 seconds. Play the 1.90-second passage. Reduced motion suppresses the travelling marker.
2. Drag outside the gold window to select a new passage. Drag the middle to move it. Arrow keys trim each edge in hundredths of a second. Shift with an arrow adjusts tenths. Try **Full recording** and **Restore excerpt**.
3. Save **WAV** and **Print**. The filenames and time labels should agree. Switch recordings during playback and check that the old sound stops. Try **WithResult** to compare a retained passage.
4. Mount `<Sonogram />` offline, select a local file, then choose another. The old graph and current result should clear. An undecodable file should leave **Open another file** available.
