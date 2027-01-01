---
name: a-receding-vault-of-spectral-arcs
description: "Build an independent background using a receding vault of spectral arcs. Define one arch as a normalized curve with a signed transverse distance."
---

# A receding vault of spectral arcs

## Use the working template

A sequence of spectral arches retreats toward a low opening. Dark notches run through the inner edge of each bow, with a warm central filament and soft colored fringe.

Change the profile, opening, depth ratio and stroke width. Control the depth phase and tilt the vanishing line to suit the frame.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.


## What to preserve

Several colored arcs recede toward a small opening. Their widths, separation and apparent thickness shrink together. Each has a dark central contour with a luminous warm core and softer cool bands outside.

## Implementation

Define one arch as a normalized curve with a signed transverse distance. Remap that distance through an ordered ink ramp so the brightest stripe has a clean core. Instance the arch at a sequence of positive depths and project all instances toward a movable vanishing point. Scale stroke width and falloff with projected size. Clip at a chosen foreground edge, composite far to near and drop layers whose projected spacing is below a pixel. Advance the depth continuously for an optional fly-through.

## Brand and content controls

Expose arch profile, color stops, depth span, number of copies, vanishing point, falloff, placement, speed and still frame.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Use a series of luminous rib shapes from a venue’s roof section to introduce a nighttime screening program.

## Synchronize the depth with playback

Set `speed: 0` and `threaded: true` to prepare a large background on a worker. The render is self-contained and reads no network assets. In the audio player's existing tick, send the elapsed bar count to the element passed to `mount`. Use the source clock so seeking, tab changes and pauses stay in time.

```js
const bars = audio.currentTime * beatsPerMinute / (60 * beatsPerBar)
element.dispatchEvent(new CustomEvent('arches:seek', { detail: { bars } }))
```

One arch crosses the frame per bar. The fine ripples repeat every four bars. Stop emitting when playback pauses. A reduced-motion preference holds the original phase. If the device lacks worker graphics or its content policy forbids workers, the component keeps a still frame. Leave `threaded` off when exporting a synchronous still or sharing a single WebGL context across a gallery.

## Acceptance check

Check the far end for shimmer, the foreground for clipped glow and the wrap frame for discontinuities. Export a paused rendering for reduced motion.

## Reference

[Spotify Wrapped](https://www.spotify.com/us/wrapped/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Tally Radio · Unterführung

Concentric arches carry the eye into Underpass above the changing spectrum of its four parts.

Set arches 9, centerX .5, centerY .78, aspect 1.47, drift .791, thickness .227 and phase .86. Anchor a violet and pink vault to the spectrum. Scale with the passage of the section. Compute the foreground traces from each part of the score.

See how the bass, drums and chords alter the shape of one eight-second passage.
