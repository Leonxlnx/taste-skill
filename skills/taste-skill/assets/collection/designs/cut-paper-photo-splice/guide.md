---
name: cut-paper-photo-splice
description: "Build an independent effect using cut-paper photo splice. Register two copies of a portrait on eye and chin landmarks."
---

# Cut-paper photo splice

## Use the working template

A single photograph supplies a monochrome base and two repositionable clippings. Dry ink passes cross the ground and the edge of the final fragment.

Slide across the work to shift the clippings. Adjust each cut’s two endpoints, slant, vertical displacement and color treatment. Edit the ragged edge, ink, frame rotation and paper.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Keep the eyes within one piece and use the thinner pieces for peripheral features. Adjust focus before changing the cut coordinates.
- Enable tint on a fragment to restore its original color. Disable the brush to use the construction as a quiet photographic split.

## What to preserve

A face in warm color cuts across grayscale hands and a second slice of the same portrait. White paper edges show around selected cuts. Broad fluorescent paint marks pass behind the head and across the temple.

## Implementation

Register two copies of a portrait on eye and chin landmarks. Desaturate one, then define two long angular clipping paths through the brow, cheek and lower jaw on the colored copy. Offset a side fragment slightly so it reads as a cutout. Restore the seam with a narrow off-white silhouette and a small directional shadow. Use separate back and front brush layers so only one stroke crosses the face.

## Brand and content controls

Parameterize seam vertices as fractions of the face bounds, plus fragment offsets, paper thickness, paint colors and an optional supplied decal. Hold the eye line fixed when changing crop.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

A skate team cuts full-color helmets into monochrome portraits with one ochre stripe across the brim.

## Acceptance check

Compare the original and the collage at avatar size. Preserve both eyes and keep the torn seams distinct from facial features.

## Reference

[Procreate](https://procreate.com/procreate)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
