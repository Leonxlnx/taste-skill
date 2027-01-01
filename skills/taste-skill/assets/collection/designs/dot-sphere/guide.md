---
name: dot-sphere
description: Construct a luminous 3D shell from individual shaded particles. Use for a free-standing signature object with a visible volume, internal light and an opening across its surface.
---

# Particle sphere

## Establish the form

Choose a silhouette and light source before picking particle count. A round cutaway makes the interior glow legible. A tall asymmetric shell can suggest a bud or a droplet. Sketch the open and closed views. The supplied composition uses a sphere with a tapered upper seam and a second hole cut through the lower hemisphere.

Select five pigments. The example uses deep violet `#4810b2` at the edge, orchid `#b347f6` for the bead body, apricot pink `#ffa0c3` closer to the center, warm milk `#fff5f1` for the core, and `#fffdfa` on a few sparkling beads. The background transitions from a `#f6cddd` haze into `#b7bde4`. For a cooler palette try a `#0f144a` field, `#3844f3` outer beads, `#009ec9` midtones, `#7afff9` interior and a white core. Keep a strong luminance difference between the edge and the clear background.

## Make the particle volume

1. Set a 500 × 545 host. Use 82% of its shorter axis for the diameter. Plan a loose allowance around the object for a few drifting beads.
2. Seed a reproducible sampler. Pick a height uniformly from −1 to 1, an independent azimuth between zero and one turn, and a horizontal radius of `sqrt(1 - height²)`. This maintains an even surface density at the poles. Scale the points into a thick shell, with most radii around 0.8–0.97.
3. Before projection, remove samples close to an undulating seam. Broaden the gap toward one side and leave a hinge on the other. The companion module varies the seam with x and z, then removes a smaller patch low on the sphere. Change those local-coordinate tests for a different silhouette. Preserve a little overspray.
4. Save each point's original coordinates, phase, size and color offset. Rotate with yaw, pitch and roll. Apply a weak perspective division and multiply bead diameter by the same perspective factor. Use a fixed set of depth bins and paint back to front.
5. Pre-render a small strip of shaded bead sprites. An off-center reflection and a lower dark rim sell the glass. Place the core slightly below center. Lift brightness near the projected light source and add the last screen-blended glow sparingly. Check at 100% zoom that individual points remain visible.

## Fit and control

Load the adjacent stylesheet and import `mount` from `index.mjs`. Set dimensions on the host. Pass a copy of `example.json` in `const dispose = mount(host, options)` and call `dispose()` on removal. This piece is self-contained and generates its particles without external artwork.

Use `seed` for repeatable images, `count` for the particle budget, `scale` for diameter and `dotSize` for visual mass. Density falls rapidly as dots shrink. Start near 11,500 points at `dotSize: 1`. Set `roughness` to spread the edge, `openness` to shape the seam and `glow` to control the interior light. `pitch`, `yaw` and `roll` are in radians.

Use a modest `speed` with `turbulence` below 1 to keep beads near the shell. A zero speed makes a fixed pose. Interactive drag or arrow keys turn the object. A tap or Space toggles ambient drift and Home restores the initial pose. Use `interactive: false` for a purely decorative treatment.

## Check the result

- Test a short and tall placement at 390 px and a larger desktop placement. Inspect multiple azimuths. A single bright mass suggests excess glow or insufficient contrast.
- Check keyboard rotation and pause, a touch drag, and reduced motion. A stationary object still needs a complete silhouette.
- Change the seed, palette and opening independently. Resize repeatedly. Confirm the point count stays constant, hidden instances stop painting and cleanup cancels scheduled frames.

## Reference

[Emotion Agency](https://emotion-agency.com/) · Suspended cloud of illuminated particles · [Awwwards listing](https://www.awwwards.com/sites/emotion-agency-1) (Site of the Day · Oct 22, 2026)

The captured views show a granular sphere with a glowing center and bands of open space. A cloud of glassy particles follows a curved seam. Drag to turn it, or use the arrow keys to view the open side.
