---
name: spectral-tide
description: Design and render crisp spectral rings around a protected center, with narrow irregular rays that refract only the outer edge. Use for optical, acoustic or sensing identities and silent procedural backgrounds.
---

# Spectral tide

## Establish a protected center

Start from the largest intended silhouette. Measure its distance to the farthest corner from the chosen center, include any hover motion, and add an optical margin. Call that distance C. If the innermost refracted line is at normalized radius a, choose the outer wave radius R so that C is comfortably below aR. Allow an extra 0.05R for the soft reflection just inside the first line. Set the center in container fractions so a separately positioned foreground can share it.

A useful starting value for R is 0.46 times the short side in a square or portrait. Increase toward 0.54 times the short side when a wide crop can trim the upper and lower arcs. For a complete halo with all rays visible, leave 1.5R between the center and each edge. If the required subject and the complete halo cannot both fit, preserve the clear center and deliberately crop the outer rays.

Select three distinct brand hues in the order they should appear across a fringe. Add a fourth, deeper hue for the outer reflection. On pale paper, pick at least one fairly dark, chromatic stop. On a near-black field, use luminous colors for the thin lines and let the fourth stop become a dim reflected tint.

## Build the optics in one dimension

Treat the radial distance r = hypot(x − cx, y − cy) / R as a coordinate into a color table. A table with 4096 samples per unit radius resolves fine lines in a large cover. Extend the table to at least 1.6R and return the field color beyond it.

1. Choose two to four quiet fringes. Distribute their centers from `opening` to 0.876. If there is only one, place it exactly at `opening`. Let the gap bound the channel separation so neighboring fringes stay distinct.
2. Model each colored line as a tint with weight opacity × exp(−0.5 × ((r − center) / width)²). The innermost line should carry roughly one third of the contrast of the others. Start with widths of 0.0015R to 0.0025R, each at least half a device pixel. Offset adjacent channels by about 0.0035R and reverse their order on alternating rings.
3. Build the broad refracted band around 0.98R. Use half-widths between 0.006R and 0.016R, letting the warm side spread farther than the cool edge. Add a softer repeat between 1.06R and 1.10R at roughly half the color strength. Keep a strip of almost clean paper between the broad band and this reflection.
4. Save several intensity versions of the radial table. Darkening the printed paper and lowering the tint are different operations. Use a linear blend back to the same field color for a quieter angle.
5. Where a horizontal wordmark needs more room, fade the thin arcs near the horizontal diameter. Extend only the optical margin. The central area should remain completely free of rays.

## Break the outside edge

Divide the circle into angular samples about 0.6 device pixels apart on the main radius. Store four circular noise sequences with roughly 48, 160, 350 and 800 segments. Use increasingly small offsets so long facets dominate fine detail. Wrap every sequence from the last sample to the first.

Scatter a seeded set of narrow bursts around the circumference. Each needs a center angle, width, phase, speed and height. For angular distance d from its center, weight the burst by exp(−1.68 × |d| / width). Vary the amplitude across individual rays and make only a handful of clusters substantially taller than their neighbors. Preserve the same random field across frames. Slow modulation of the burst height creates coherent movement.

For each angle, choose a local rim E near 1.009 with displacement of a few thousandths of R. Let S be an outward stretch factor that increases near a burst. Use this inverse map to sample the color table.

```text
r below 0.89          sample r
r from 0.89 to E      sample 0.89 + (r − 0.89) × 0.119 / (E − 0.89)
r beyond E            sample 1.009 + (r − E) / S
```

All pieces meet continuously. A cluster can stretch the dim reflected bands into a long needle while the quiet inner glass stays perfectly circular. Clamp E above 0.89 and S above zero. Restrict large S to a few angles so the brightest band keeps its round silhouette.

For software rendering, store the radius, angle bin and pixel address of the active annulus when the canvas size or center changes. Resolve the clear area and the stationary lines just once. Each animation frame then updates only the one-dimensional angular arrays and the corresponding pixel lookups. Keep the final image in one full-size canvas for export.

## Example for an underwater instrument

A circular instrument face on a 1000 × 720 panel occupies a 390 px diameter. Add 32 px of clear water to the subject radius. A main radius of about 380 px with the first line at 0.72R leaves room for the instrument and its margin. Limit tall bursts to a few groups. With a dark background, the reflected violet can be much dimmer than the turquoise leading edge.

```json
{
  "background": "#061c27",
  "colors": ["#65ffbe", "#71b9ff", "#a792ff", "#465198"],
  "centerX": 0.48,
  "centerY": 0.5,
  "opening": 0.72,
  "rings": 2,
  "dispersion": 0.82,
  "bursts": 19,
  "roughness": 0.78,
  "speed": 0.38,
  "seed": 528,
  "interactive": false
}
```

## Acceptance checks

- Inspect the quiet center at 390 px, at desktop size and after resizing. Measure from the farthest foreground corner to the first visible tint.
- Temporarily set `roughness` to zero. The circles should close, the seams at the angular wrap should disappear, and the smooth band should keep its thickness. Restore roughness and watch for repeated spokes or frame-to-frame speckle.
- Freeze on two frames. The inner boundaries should match. The outer clusters should change length without the silhouette breaking into detached dots.
- For a movable study, allow pointer drag, touch and arrow keys to set the horizontal center. Escape restores its initial fraction. Disable interaction behind page controls. Freeze the first frame in reduced motion, pause when hidden, and release animation, input and resize listeners on unmount.
- Keep this treatment silent. Its animated values are procedural and require no audio input.

## Reference

The [AirPods Pro page](https://www.apple.com/airpods-pro/) was observed on 28 December 2026 in the intelligent noise control section. Consecutive views show a clear opening, fine refracted rings and bursts changing around the outside. The radial lookup model, selected colors, movable opening and independently timed clusters are an original way to achieve that visual relationship.

## Respond to a recording

Send the mounting element a `tide:meter` CustomEvent. Use detail.level between zero and one and optionally detail.bands, an array of amplitudes in the same range arranged around the perimeter, starting on the left. Supply precomputed samples or a player’s own meter. Stop the stream at pause or end and dispatch one final level of zero. Disable pointer interaction if a name or playback control sits in the middle. Reduced motion keeps the optical shape still. A pixelStep of one keeps full detail. Four to eight CSS pixels gives the spectrum a stepped edge for a brand with a square grid. Check the static frame at the smallest size as well as a loud passage.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Voice spectrum

A small number of square pixels and a palette from butter to vermilion let a real voice reshape the outer profile.

Set pixelStep between 1 and 16. Use values above 1 to match the spacing of a modular brand.

Send tide:meter with detail.level and optional normalized frequency bands in detail.bands, ending with level zero. The still state respects reduced motion.

### laufwerk · Erstdruck

The cropped orange and silver motif of Auswurf leaves the lower third clear for the title.

Set the ring centre just inside the upper corner and keep the print seed stable. The live colours come from the same label identity as the PDF.

Send tide:meter events derived from the local MP3. The version for print uses the same geometry without a live signal.

### Fern · Schallkreis

The central opening shows the name. After playback starts the envelope grows with the RMS of the four tracks.

Set background to black for a screen composite. Fit opening to your longest name and set rings, dispersion, strength and roughness. Leave the space within the ring quiet. Scale the outside wrapper with measured channel energy only when an ambient mix is playing.

Carry an acoustic cue from the opening view to the listening position and timer.
