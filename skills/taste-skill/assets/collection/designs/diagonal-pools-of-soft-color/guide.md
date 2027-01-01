---
name: diagonal-pools-of-soft-color
description: "Build an independent background using diagonal pools of soft color. Construct a low-resolution mask from elliptical splats arranged in irregular diagonal lanes."
---

# Diagonal pools of soft color

## Use the working template

Soft strokes travel diagonally across a muted field, crossfading through a three-ink cycle. A wider pool joins them under your preferred copy area.

Change the lane spacing, tilt and focus region. Cycle colors independently of the shape seed. Use a fractional palette index to blend neighboring stages.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- For a still, set speed to zero and choose palette index. With animation enabled, the same parameter offsets the cycle.
- Set either clear dimension to zero to remove the central pool.

## What to preserve

Clusters of broad oblique light strokes overlap across a subdued backdrop. The densest cluster stays behind the central type as mint shifts to pink and then gold.

## Implementation

Construct a low-resolution mask from elliptical splats arranged in irregular diagonal lanes. Vary length more than tilt. Add two wide translucent strokes across the center to keep a continuous light patch. Blur once in local coordinates, composite two differently scaled passes and crossfade foreground and base swatches as a pair.

## Brand and content controls

Expose lane angle, coverage, blur radius, color stops and a protected region for text. Let the host provide the palette index. Seed the stroke positions so switching the palette does not rearrange them.

Render the field to the size of its container. Provide a repeatable seed for procedural work, a still output and controls for color and scale. Confirm the foreground remains legible over the lightest and darkest frame.

## Example adaptation

Use pearl, pale lilac and unripe apricot behind a fragrance brand's seasonal notes on a muted plum base.

## Acceptance check

Test contrast with the actual type over both the center and line ends throughout the blend. Keep the strokes static under reduced motion.

## Reference

[Microsoft AI](https://microsoft.ai/) · [Awwwards](https://www.awwwards.com/sites/microsoft-ai) · [Recording](https://www.awwwards.com/inspiration/about-microsoft-ai) · Site of the Day · Nov 30, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
