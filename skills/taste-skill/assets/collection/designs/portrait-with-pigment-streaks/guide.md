---
name: portrait-with-pigment-streaks
description: "Build an independent effect using portrait with pigment streaks. Separate the portrait from its background."
---

# Portrait with pigment streaks

## Use the working template

A dark hat and collar remain readable around a band of vertical pigment. Fine columns draw warm highlights away from the face while the paper shows through at different lengths.

Guide the streaks around your subject. Set the stroke length, column size, gaps, exposure and wind. Replace the photo with a transparent cutout and clear its profile.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The sample includes a traced profile for its own photograph. Set profile to an empty string when supplying a transparent portrait cutout.
- A dark outline with a soft side light makes the original silhouette visible through the band.

## What to preserve

A backlit portrait retains a solid crown and shoulders while fine red and black streaks break the middle of the face into vertical strands. Flecks of the pale background show through at different heights on either side.

## Implementation

Separate the portrait from its background. Grade shadow, midtone and rim light independently, preserving the darkest silhouette and giving the rim a saturated ink. Use a soft vertical mask limited to the face. Combine broad horizontal noise with narrow column noise to displace source coordinates downward by uneven amounts. Fray the alpha channel at the longest displacements. Apply one subtle grain pass after compositing to join the streaks to the background.

## Brand and content controls

Set protected zones, stroke scale, ink color, maximum displacement and grain strength. Tie the streak length to subject height and preserve a separate mobile focal point.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Break an indigo-lit dancer’s silhouette into thin electric blue threads along the turning shoulder.

## Acceptance check

Inspect the matte against white and charcoal. Keep the hairline and neck recognizable after a narrow crop.

## Reference

[Ravi Klaassens](https://www.raviklaassens.com/) · [Awwwards](https://www.awwwards.com/sites/ravi-klaassens) · Site of the Day · Apr 15, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
