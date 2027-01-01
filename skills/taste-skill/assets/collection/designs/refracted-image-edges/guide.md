---
name: refracted-image-edges
description: "Build an independent effect using refracted image edges. Composite the artwork on a transparent strip."
---

# Refracted image edges

## Use the working template

A strip of glazed plates travels through two independently refracting edge zones. The center is an exact image sample and the colored fringes stay at the perimeter.

Sweep across to move the strip. Vertical motion shifts the optical center. Tune edge width, separation, bend, spacing, start item and speed. Each record has an editable crop.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set radius near half the shorter image dimension for a circular object. Set it to zero to keep your entire image, including any transparency.
- Use speed zero for manual motion. The images are assembled only as their files finish decoding.

## What to preserve

App artwork passes through a clear central zone. At the two edges, rows of image pixels stretch sideways and fine spectral fringes emerge. A round halftone symbol keeps the dot pattern intact until the outermost band.

## Implementation

Composite the artwork on a transparent strip. In the fragment shader, derive a weight from horizontal distance to the viewport center. Ramp that weight smoothly through the outer fifth on either side. Compress the sampled horizontal coordinate around each band’s inner boundary to stretch the visible pixels toward the edge. Slightly bend the vertical coordinate around the optical center. Offset the red and blue samples in opposite directions and retain premultiplied alpha.

## Brand and content controls

Expose clear aperture, falloff, maximum stretch and chromatic offset in CSS pixels. Fit artwork to a shared optical height before sampling.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Let monochrome record sleeves bleed into amber and cyan streaks as a listener browses releases.

## Acceptance check

Check transparent shapes against both dark and light backgrounds. Keep a centered logo undistorted at every pixel density.

## Reference

[Adam Perlis](https://adamperlis.com/) · [Awwwards](https://www.awwwards.com/sites/adam-perlis) · [Recording](https://www.awwwards.com/inspiration/liquid-glass-app-carousel-adam-perlis) · Site of the Day · Dec 27, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
