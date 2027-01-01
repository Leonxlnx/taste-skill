---
name: video-transition-through-a-moving-glyph-band
description: "Build an independent effect using video transition through a moving glyph band. Use a moving height threshold per column of a coarse grid."
---

# Video transition through a moving glyph band

## Use the working template

A coarse edge knocks square windows out of one layer. The moving band reconstructs the scene in a finer alphabet ranked by printed density. Two local stills demonstrate the cut. Optional motion sources run in the same registered crop.

Scrub the handoff or set an automatic pace. Edit the alphabet, font, shadow cutoff, fine and coarse scales, colors and direction. Replace either photo or supply video URLs.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Movie and Second movie accept optional same-origin or CORS-enabled video URLs. Use silent video, supply a still for reduced motion, and host the clips alongside the production site. The offline export contains the fallback photos.
- Letters are ranked by the actual painted area in the chosen font, so punctuation and solid type can be mixed.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.

## What to preserve

A grain of square holes spreads upward across footage. A strip of much finer colored marks holds the contours of the scene between the dark gaps before a clean image fills the window again.

## Implementation

Use a moving height threshold per column of a coarse grid. Divide the transition into intact footage, missing blocks, a narrow character rendering and the incoming frame. Sample each grid cell near its center and convert linear luminance to measured glyph density. Keep the missing-block mask stable in screen space as the video advances. Reuse an atlas of premeasured marks and one render target.

## Brand and content controls

Support images or muted footage, a user-supplied alphabet and font, cell pitch, block ratio, angle, wave height, band width, time and dark ink. Allow direct progress control.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Turn a night photo of train departures into the morning platform through a strip of station codes.

## Acceptance check

Test a high-motion shot against a still frame and check that both endpoints are unmodified. Pause while hidden, and use an ordinary dissolve for low-power rendering.

## Reference

[Artefakt](https://artefakt.mov/) · [Awwwards](https://www.awwwards.com/sites/artefakt) · [Recording](https://www.awwwards.com/inspiration/ascii-image-pixel-reveal-artefakt) · Site of the Day · Apr 3, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Voxtral · Quai

The platform lights turn into a bank of amber letters at the edge of a train seen at speed.

Pick images with a marked horizontal direction. The darker the scene, the brighter the characters can be. Use a shorter row of cells on mobile.

Keep the two files at the same aspect ratio and crop them around the same height. On the page set lag and speed to zero, disable follow and dispatch image:seek with x moving from 0 to 1 as the scene crosses the viewport.
