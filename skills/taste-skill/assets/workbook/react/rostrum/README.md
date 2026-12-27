# Rostrum

A two-keyframe camera for a still print. The plate, monitor, filmstrip and presentation view all use one normalized camera model. There is no autoplay, storage, network service or rendering dependency.

## Use

Use the named export from `Rostrum.tsx` with React 19 and a bundler that handles CSS imports. The module imports `rostrum.css`. The selectors are scoped under `.rtm`. `Example.tsx` provides the full-screen composition. Serve `plate-2.jpg` beside the demo page or change `image.src` to the URL of a different local print.

~~~tsx
import { Rostrum } from "./Rostrum";

<Rostrum
  title="Kingfishers"
  credit="Actenoides lindsayi · J. Gould & W. Hart"
  image={{
    src: "./plate-2.jpg",
    width: 1666,
    height: 2755,
    alt: "Two spotted kingfishers on a branch.",
  }}
  initialShot={{
    start: { x: 0.304, y: 0.128, zoom: 2.28 },
    end: { x: 0.734, y: 0.414, zoom: 3.08 },
    duration: 4,
    acceleration: 68,
    aspect: "16:9",
  }}
/>
~~~

## Props

| Prop | Type | Behavior |
| --- | --- | --- |
| `title` | `string` | Name in the workbench and presentation view. |
| `credit` | optional `string` | Secondary credit in the wide header. |
| `image` | `{ src, alt, width, height }` | URL, alternative text and intrinsic pixel dimensions. Actual decoded dimensions take precedence. Changing the URL starts a fresh shot. |
| `initialShot` | optional `Partial<Shot>` | Initial setup and reset target. Remount with a new React key to load a different setup for the same print. |
| `onChange` | optional `(shot: Shot) => void` | Receives bounded settings on edit, including intermediate drag positions. Playback and seeking leave the shot unchanged. |
| `className` | optional `string` | Extra class on the outer section. Set `--rostrum-height` there to customize the default `100svh`. Small layouts preserve minimum working heights and can scroll. |

`RostrumProps`, `Shot` and `Aim` are exported types. Each aim stores the frame center as fractions of the original width and height, measured from the top left. Zoom ranges from 1 to 6. At 1× the gate is the largest rectangle of the selected aspect that fits the plate. The five aspect options are 16:9, 4:3, 1:1, 9:16 and 2.39:1. Changing aspect keeps both zoom settings and nudges centers inward only where an edge would leave the paper.

## Editing

- Press A or B in the frame selector to jump to that endpoint. Drag either frame, resize from a corner, or tap elsewhere on the paper to center the selected frame. Resizing keeps the opposite corner fixed.
- With a crop focused, arrows move one source pixel. Shift increases the step to ten. Plus and minus adjust zoom. Reframe restores that endpoint’s original framing in the current aspect. Reset restores the whole shot.
- Reverse swaps the two frames. At either endpoint it cues the new start. In the middle it mirrors the playhead so the current picture stays in place. During playback the camera continues in the opposite direction.
- Play runs once from the current position. At the end it restarts from A. The filmstrip supports dragging and single-frame keyboard steps at 24 fps. Home and End reach the boundaries. The elapsed clock shows minutes, seconds and frames.
- Present opens a native modal dialog with a clean gate and independent transport controls for the same playhead. Escape closes it. The optional thirds guides only appear in the workbench.
- Motion starts only on request. Single-frame controls, direct endpoint selection and scrubbing work without playing. The reduced-motion preference also removes control transitions.

## Camera math

`sampleShot(shot, { width, height }, progress)` evaluates a normalized time from 0 to 1. Its result has the normalized center `x, y`, normalized crop dimensions `w, h` and current `zoom`. To recover the left source edge in pixels, multiply `x - w / 2` by the image width. Apply the same rule vertically.

Duration runs from 1 to 20 seconds in half-second steps. Acceleration is the percentage of that time spent ramping up and down, split equally between the ends. A raised-cosine velocity curve joins a constant-speed middle section. Zero gives linear timing. At 100% the two ramps meet at the midpoint. Zoom advances logarithmically and center travel scales with the instantaneous field of view. Travel reports the straight-line center displacement in source pixels, rounded once for display. A stationary zoom has zero travel.

The component previews a shot in the browser. It exposes the shot data and sampler for a host application to render or save. It does not encode a movie. Modern browsers need container query units, pointer capture, ResizeObserver and native dialog support.

## Print

The demo uses **Actenoides lindsayi** from John Gould’s *The birds of Asia* (1850–1883), public domain. The imprint names J. Gould and W. Hart, with Walter as printer. The original scan is [ActenoidesLindsayiGould.jpg on Wikimedia Commons](https://commons.wikimedia.org/wiki/File:ActenoidesLindsayiGould.jpg). Save it as `plate-2.jpg` in your public folder. The export only contains source.
