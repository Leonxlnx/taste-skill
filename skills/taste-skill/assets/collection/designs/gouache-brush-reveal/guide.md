---
name: gouache-brush-reveal
description: "Build an independent effect using gouache brush reveal. Register a studio shot and a hand-painted study to the same silhouette using three or more shared landmarks."
---

# Gouache brush reveal

## Use the working template

A violin photograph turns into a warm paper study under a dry brush. The automatic study uses the same exposure and crop as the blue-toned photograph. Supply a second image if you have a matching drawing.

Paint with the pointer or move the brush with arrow keys. Use the same camera position for both images and set the pigment, brush width, drying time and grain.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The sample is an interpretive two-ink treatment of a museum photograph. Place your own drawing in studyImage to switch it out.
- Both layers share a rotation and crop. Set rotate to zero for a prepared horizontal composition.
- Turn off guide to leave the image untouched until the first contact.

## What to preserve

A feathered white trail cuts across a blue photograph of a necklace. Where the trail passes over the pendant, a lighter painted rendition takes the place of the photographic surface. Older portions of the mark thin out.

## Implementation

Register a studio shot and a hand-painted study to the same silhouette using three or more shared landmarks. Render the study on warm paper. In an offscreen alpha texture, stamp overlapping circles along the pointer path at intervals below a quarter of the brush radius. Modulate each edge with fixed paper grain. Decay the texture over time and use it to blend the two aligned images.

## Brand and content controls

Expose brush diameter relative to the shorter edge, bristle noise, persistence and title-safe margins. Let the client upload paired, identically framed artwork.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Reveal a watercolor of a wildlife sanctuary under a photograph of the same view with a 90-pixel brush.

## Acceptance check

Inspect fine edges for doubled contours. Supply a persistent tap or keyboard toggle to compare both versions.

## Reference

[Cartier](https://www.cartier.com/en-fr/lechoeurdespierres) · [Awwwards](https://www.awwwards.com/sites/cartier-le-choeur-des-pierres) · [Recording](https://www.awwwards.com/inspiration/gouache-reveal-cartier-le-choeur-des-pierres) · Site of the Day · Oct 20, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
