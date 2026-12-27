# Transect

Inspect the same slice of a scene across a sequence of real photographs. Each stripe down the front comes from the same row of pixels on a different date. The selected photograph sits on top. Drag the photograph to move the cut. Point to a stripe to see its date.

## Material

Pass a series of aligned, identically framed images in time order. Give every `Exposure` a local `src`, its human-readable `label` and an `alt` that describes the difference a reader can verify. Registration matters. Camera drift turns into false motion. Give each date its own row, including when observations are years apart. Explain the interval and keep credits with the viewer.

The example refers to six local photographs named by year. The photographs are separate. The example dates and captions are specific to [NASA Earth Observatory’s Columbia Glacier series](https://science.nasa.gov/earth/earth-observatory/world-of-change/columbia-glacier/) by Jesse Allen and Robert Simmon, using USGS Landsat data. Replace the photographs, descriptions, labels and attribution together. Do not infer thickness, area, volume or a rate from the size of the block.

## React

Import the client component `Transect` from `./Transect`. Give its parent a definite width. Adjust the aspect ratio of `.tr-projection` in your own styles.

- Keep `value` in state as `{index,cut}`. Indices start at zero. The cut is a fraction from 0.23 to 1 down the original. `onChange` returns the next pair. Reuse it to update a separate detail, date label or link to a source.
- `unfold` between 0 and 1 controls the camera. It moves only the projection. Tie it to a gesture or scroll progress. Offer a direct view switch and respect reduced motion.
- Use `controls={false}` only when supplying a keyboard and touch alternative for both the date and cut. On phones leave room beside the drawing for scrolling. Never require dragging.
- `onLoad` receives counts of available and failed frames. Empty rows while loading are neutral. A striped gap after loading indicates a missing frame or an aspect ratio mismatch. Supply a short sequence of web-sized photographs. Three images decode at a time and decoded frames remain in memory until the set changes or the component unmounts.
- Keep a text description of the feature visible. Check it against the source before claiming any change. Disable playback when a frame fails.

## Try it

Pick an observation, move the cut and confirm the same observation stays on top. Select the top and bottom stripes and check the labels against the newest and oldest originals. Test a missing observation and retry, pointer cancellation, both native sliders and a quiet reduced-motion view.
