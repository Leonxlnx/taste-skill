---
name: tangent-visualizer
description: "Build a live audio or data visualizer that keeps fine contours tangent as one or two signals change."
---

# Tangent visualizer

## Use the working template

Two families of fine contours meet at a shared point. Each channel controls the reach and spacing of its own lines. Use a supplied silhouette to replace the ellipse.

Select the drawing to hold or resume the signal. Drag horizontally or use the arrow keys to inspect the sample sequence. Send normalized levels through the mount element for live input.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the paired view for two signals or the single view for one. The example runs from editable data and does not request a microphone.
- Each sample contains left and right values from zero to one. Duration sets the length of one full cycle in seconds.
- Use a transparent shape with a clear outside edge. High convergence draws the inner and outer outlines together at their shared contact.

## What to preserve

The observed circles touch at one point. Their spacing opens progressively toward the opposite edge. Keep that dense contact while changing the silhouette, direction and signal.

## Choose a signal

Use `mode` set to `single` for one measurement or `paired` for two. Set `source` to `sequence` for an editable loop with 2 to 128 evenly spaced `samples`. Each row has `left` and `right` values between zero and one. Single mode reads the left channel. Set `duration` in seconds and `position` as a fraction of the loop. A position of one wraps to the first sample. Turn `playing` off for a still.

Set `source` to `live` to wait for data. Send a `tangentlevels` event to the mount element when your player or app has a new reading. The component never starts a microphone or plays audio.

```js
function updateLevels(left, right) {
  root.dispatchEvent(new CustomEvent('tangentlevels', {
    detail: { left, right }
  }))
}
```

For stereo sound, pass normalized peaks or RMS levels from your existing audio pipeline. A single number as `detail` feeds both sides. Outer lines show the newest value. Inner lines retain up to `trail` seconds of history. Use `gain` for a quiet signal and increase `response` for more smoothing. Both timing values use seconds. Send zero when playback stops if the contours should settle.

To plot a spectrum, pass a normalized array or typed array per channel. The first value drives the outer contour and the last drives the innermost. The visualizer samples at most 512 values per channel. The optional guide shows the outer value after gain and smoothing. Use `leftLabel`, `rightLabel` and `font` for its captions. Supply meaningful numbers in the surrounding page when precision matters.

## Draw the contours

At full `convergence`, each ellipse starts at the same origin. Scale and shear the path around that point, then rotate the entire family by `angle`. Vary `depth` for signal influence and `sweep` for deflection. Adjust `aspect`, `inner`, `outer` and `distribution` before raising `rings`. Use `contactX` and `contactY` to distribute the remaining margin. Soften the ink near the tangent and cap density at small sizes.

To use a mark, set `shapeImage` to a simple silhouette. Use `alpha` for transparent art or `dark` and `light` for contrasting marks. Keep the file readable by canvas. Trace the boundary and center each copy on the mark’s leftmost contact before mirroring. Concave marks can cross themselves as they repeat. Reduce the count and sweep or choose a smoother outline. Empty or overly complex masks fall back to ellipses.

## Interaction and checks

Tap or press Space to hold and resume. Drag horizontally or use the arrow keys, Home and End to inspect the sequence. Escape restores the configured source and position. Reduced motion turns activation into a single step or a fresh live snapshot.

Send `tangentcontrol` with a detail object containing `playing`, `source` or `position` as needed. Set `sample` to true to refresh a held frame explicitly. Listen for bubbling `tangentstate` events on control changes. They report the source, normalized position and playback state. Set `interactive` to false for an app-controlled graphic.

Check both channels separately at quiet and loud levels. Confirm the contact stays fixed, a held frame survives new input, and the guide remains readable at phone width.

## Reference

[ElevenLabs](https://elevenlabs.io/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Voxtral · Questions et réponses

Two outlines take turns with the speakers. The inner point stays in one place, so the distance to the outermost ring reveals which voice is speaking.

Replace the sample series with two equally timed levels between 0 and 1. Leave a channel at zero while the other speaker has the word. Choose distinct colours on the same dark ground.

The page uses more precise readings during playback. Set tangentcontrol to live, then send tangentlevels with left and right frequency arrays. On pause, return to sequence mode at the current position. Only dispatch while the contours are in view.

### Fern · Zwei Klangspuren

Two tangencies respond to four live level taps. Wind and rain sit on the left. Stream and birds sit on the right.

Pair two sets with mode paired. For live audio set source to live. Send normalized left and right values to tangentlevels on the host. Map tracks to channels explicitly and stop polling offscreen. Switch to sequence for a standalone preview with no permission or sound dependency.

Plot the two measured channel groups beside their individual decibel values.

### Doubletake · Stereokanäle

Each grille on the opening stereo follows its own output. The same two contour traces respond independently to left and right chimes over the matched speaker lighting passes.

Place one single-mode surface over each speaker on the opening cabinet and each test grille. Set source to live, rings to ten, sweep to zero, paper to transparent and interactive to false. Feed each tangentlevels event from the corresponding output, reset on Stop and mirror the right-hand surface.

Match a chime to its physical side and see the effect of the balance dial on the two channels.
