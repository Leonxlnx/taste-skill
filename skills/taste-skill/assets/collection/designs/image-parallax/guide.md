---
name: image-parallax
description: Build a depth field of repeated photographic editions with a tightly overlapping foreground and many distant impressions. Includes pinhole projection, seeded placement and a controllable camera.
---

# Give a still collection depth

## Read the source material

Look for a small edition of visually distinct faces. Which two designs identify the collection from across a room? Which silhouettes or blocks of color still read when reduced to 12 pixels? Which front image has a quiet corner for the neighbor to cover? Choose the two strongest as the closest pair. Use the same sequence behind them to make distance apparent.

Resolve the imagery before adjusting the camera. The example uses flower studies. A white blossom photographed on black can be screened onto an oxide-colored sheet, a night flower supports a low cream title, and pale rose folds take dark lettering. For finished books or posters, use the unaltered image treatment and preserve their outside aspect. For new cover lettering size the title relative to the sheet width. Hold a few pieces free of type to keep the foreground readable. Use a single neutral background sampled away from the busiest color.

## Design the initial projection

Let D be the shorter stage dimension. Keep every cover upright and front-facing. Start with two sheets about 0.20D wide overlapping near the center. Set their elliptical radii to 0.098D and 0.058D with a slight clockwise tilt of the line between their centers. Keep one a few percent nearer so the overlap has a clear owner.

Next place four sheets, width 0.15–0.17D, around radii near 0.15D. Start the first just to the right of twelve o'clock. Add six views near radius 0.26D at half that width. Vary their size and center slightly with a seeded sequence. Every layer takes a count, radius on each axis, vertical offset, first angle and projected width. Spread its centers using `phase + i × 2π / count`. A width change also changes depth. A global print size change can adjust overlap without reordering the volume.

For the distant field, sample 50–80 additional impressions between 0.016D and 0.038D. Sample x and y across the full stage, including the long axis. For every new impression, compare a dozen candidate centers and maximize the distance to the nearest occupied point. Reduce the score near the foreground. Scale the y distance by the paper aspect to make room for a tall cover. Cap the benefit of additional distance to keep the result irregular. Use a deterministic seed so a resize or content change can be reviewed reliably.

## Derive a camera from the arrangement

Use a pinhole camera with unit focal length and a single real-world sheet width B, around 0.205 scene units. For a desired initial width s in fractions of D, reconstruct depth `z = B/s`. A desired screen offset (u,v) becomes world coordinates `(u z, v z, z)`. Sort by decreasing depth and paint the nearest sheets last.

Move the eye to (a,b,c). Horizontal projection is `(u z − a)/(z − c) + a/f` where f is the depth at which the camera is aimed. Apply the same rule vertically with v and b. Multiply the result by D and add the stage center. Each sheet scales by `z/(z − c)` relative to its original projection. Set f near three times the nearest depth so the front moves against a quieter background. Keep the forward travel below 60% of the nearest depth. Limit the normal lateral travel to around 0.15 scene units.

Make distant impressions quieter by reducing opacity with the square root of normalized depth. Keep the front pair sharp. Add a slight softening near the periphery, rising toward 1–2px only at the outermost edges. The same image should remain identifiable at two distances.

## Interaction

Ease the eye toward its target with `1 − exp(−dt/τ)`, starting τ around 125ms. Drive a single animation frame loop while values are changing. A pointer aims, a touch drag sets a viewpoint and a tap moves closer. Distinguish travel over 5px from activation. Arrow keys move the eye in small steps. A single native activation target exposes the close position as pressed. Home and Escape restore the original view. With reduced motion leave hover still and apply deliberate key or tap changes instantly. Cancel outstanding frames on hide or disposal.

## Recast the field

For an independent photo publisher, choose two contrasting jacket scans and six interior plates from the same series. Keep the original trim ratio, set every treatment to photo, use an off-white reading-room background and put one warm jacket against a nearly black one. Reduce the outer field to 42 impressions for a quieter catalog. A camera response near 0.18 seconds gives more weight to the covers. Adjust the second layer's phase until at least one plate remains distinct above the front pair.

Test at a portrait phone size and in a wide slot. Compare the same jacket near the center and at the edge. On pointer travel the nearest pair should move farther than a distant copy, with no change in paint order. Check that the closest approach leaves the dominant title visible. A new seed should alter the outer scattering while preserving the foreground structure.

## Evidence

[Premotio](https://premotio.com/) · [Awwwards](https://www.awwwards.com/sites/premotio) (Site of the Day · Dec 7, 2026), observed December 28, 2026. Premotio's Fields example has a dense foreground, repeated distant prints and peripheral softness. The botanical theme, seeded sampling, camera construction and closer view are this version's design decisions.
