---
name: photographic-markers-with-viewing-sectors
description: "Build an independent data using photographic markers with viewing sectors. Position each point using a common world-to-screen transform."
---

# Photographic markers with viewing sectors

## Use the working template

A field notebook over shaded relief. Warm directional cones indicate where each photographer faced, with a large preview unfolding from the selected position.

Select a point by moving or tapping, or use arrow keys to explore in order. Change each azimuth, lens angle, location and photograph or load a terrain image.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a grayscale elevation image for measured terrain. White is high. The seeded relief and positions in this demo are illustrative.
- Set heading clockwise from the top of the map. Shorten reach to avoid a band of overlap. Three points work well on a small map.
- Coordinates are fractions of the uncropped rectangle. Enable smaller photos by reducing preview. Use an area of the same aspect as the frame for consistent bearings.
- Set backgroundPhoto to the original photograph for a product breakdown, a painting or an architectural detail. Supply site coordinates in fractions of the original picture. Choose framing contain to keep every point visible as the host changes shape. The cover option is suitable if all details are near the center.
- Set detailOnly to keep the photograph unobstructed. The small index numbers identify the selection. Pair it with external captions or an image loupe. Listen to marker:change on the mount and dispatch marker:seek with detail.index. Indices start at zero. Use clickOnly to let readers cross markers without changing the selection.

## What to preserve

A dark relief map carries small point markers. Some have translucent fan-shaped areas that indicate their viewing direction. Several sites open into tiny photographs placed directly over the map.

## Implementation

Position each point using a common world-to-screen transform. Project an azimuth and field of view to two radial edges and join them with a short arc. Feather the alpha toward the far end. When a point gains focus, replace its marker with an anchored image and bring the caption into a stable reading position. Bound the connector length under zoom.

## Brand and content controls

Supply coordinates, headings, fields of view, thumbnail URLs, captions and a relief or plan drawing. Pick sector radii in map units and retain marker sizes in screen units.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Document a sculpture trail with views of five pieces and the approximate directions of the photographers.

## Acceptance check

Compare sectors to their headings at north and across the zero-degree boundary. Provide the same stories through a keyboard list.

## Reference

[21 Hrs On The Moon](https://www.21hrs.space/) · [Awwwards](https://www.awwwards.com/sites/21-hrs-on-the-moon) · [Recording](https://www.awwwards.com/inspiration/interactive-moon-map-21-hrs-on-the-moon) · Site of the Day · Jul 10, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Falcon 9 · Startplatz 40

Three callouts on one uncropped full-height photograph identify Dragon, the upper stage and the returning booster.

Use a 2:3 photograph with framing contain. Measure each part relative to the real photo. Send marker:seek from the corresponding paragraph, putting changing detail in regular HTML.

The keys on the page name the physical part of the assembly that flew twice.

### Night Walk Lab · Vier Lichter

Four points in the street lead to magnifications of the light sources. The fourth light turns out to be the moon.

Use the full avenue photograph for backgroundPhoto. Supply four measured sites in source coordinates, detailOnly, clickOnly and first 4. Send marker:seek from the page until a deliberate choice. Use marker:change to synchronize a round magnification and an observation with the point selected.

Let visitors check the difference between the moon and the three streetlights at a scale where a cloud becomes visible.
