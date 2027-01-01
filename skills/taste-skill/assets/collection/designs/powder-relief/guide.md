---
name: powder-relief
description: "Lift a short name, a logo or a product through banks of fine powder. Use a dark solid for the form and let the rim catch the light."
---

# Powder relief

## Use the working template

A word, a mark or a product rises out of fine powder. Light collects on its upper edges and breaks into grains along the crests in front and behind.

Tap the piece or press Enter or Space to lift it clear of the powder. Activate again to lower it, or press Escape to return it to the bank.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose Type for a short name. Choose Mark for a single color silhouette or Cutout for the original colors of a transparent image.
- Set the size first, then adjust burial to let the foreground cover the base. Use lift to set how high it rises.
- Pick contrasting colors for paper and powder. Keep the solid close to the paper for a grazing light effect.

## What to preserve

Cohere uses a narrow grazing light to separate an almost black solid from moving powder. Fine grains hang above the crests. The nearest ridge masks the lower part of the object.

## Implementation

- Measure the actual lettering or trim transparent gutters before sizing the subject. Preserve the aspect ratio, counters and gaps in a mark. Set the center against the available width.
- Run a distance transform inside the mask. Use the resulting slope to light the upper bevel and catch a little powder. In Cutout mode, keep the image colors and shade only its edges.
- Build the rear and foreground banks separately. Vary density by the local slope and decrease the number of grains with height. Cache the surfaces so the lift can move the subject and loose grains between them without regenerating the field.
- Give the interactive piece one toggle with the current name or image label. Respect reduced motion, stop at rest and dispose of decoded images and canvases when remounting.

## Brand and content controls

Use a short word or phrase. Set the font and tracking before adjusting the burial depth. Mark accepts a transparent silhouette or a monochrome shape on a flat light or dark field. For a photograph, supply a transparent cutout and update the label. An opaque photo retains its rectangular outline. A larger grain size reduces the number of flecks. For a static image, turn off interaction and choose the raised state explicitly.

## Example adaptation

Place a black camera behind warm sand with a pale amber rim. Start with about a fifth of its height below the front bank. Let a tap lift the lens clear so visitors can see the full body.

## Acceptance check

Check both positions at phone size. Make sure a descender can clear the crest, the central product detail stays visible, and the powder behind a cutout stays behind it. Verify the complete subject in the raised state, then test a transparent upload and a PNG at its intended size.

## Reference

[Cohere](https://cohere.com/de/models-overview)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Brass camera

A camera with its original colors resting in amber dust.

Use a cutout with a transparent background. Adjust the powder height until the base of the product sits in the grains.

Keep the metallic edge from the photograph visible above the powder. Check shadows at the intended export size.
