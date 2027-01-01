---
name: a-portrait-opening-into-a-point-tunnel
description: "Build an independent effect using a portrait opening into a point tunnel. Accept a masked foreground and one closed contour."
---

# A portrait opening into a point tunnel

## Use the working template

Points borrow their color from the subject. They detach from the outside inward, pass the camera and reappear as a luminous point drawing of the original profile against a changed field.

Choose a cutout, or a full photograph with bright or dark subjects. Let the sampled light collect into a ribbon. Set the number of trails, the wave length, the focal point and the crop.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use the empty profile setting for a transparent portrait. The sample uses a profile cut specifically for this image.
- Raise Level to move the portrait down. Set Count lower for a lighter cloud or when placing multiple instances on mobile.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.
- Highlights sample the bright parts of a low-key photograph. For an ink drawing on white, switch to Shadows. Cutout mode uses the original silhouette and distance field.
- With a tonal exposure, use pointerX 0 for the unbroken frame, 0.3 to lift material from the print and 1 for the settled ribbon. PointerY sets the final baseline. Fit and Position control the crop. On a wide photograph start with Width, Size 1 and Level 0.
- Center Trim is optional. For two subjects separated by empty space, it closes only the middle of a wide picture when the host becomes taller. Set it to the fraction of the source you can spare at the center. Keep at zero for any continuous scene.
- Keep the image same-origin or enable CORS on the source. When WebGL 2 is unavailable the canvas uses a deterministic, lighter point budget.

## What to preserve

The edge of a profile turns to separated dark points, then larger pieces obscure the face. The opening leads to a blue plane with a fine dotted profile on it.

## Implementation

Accept a masked foreground and one closed contour. Scatter samples inside the mask with probability proportional to opacity and store each pixel color. Release points from the exterior inward using a distance field. Push the samples outward along perspective rays while fading the source beneath them. Gather the remaining points into equal arc-length positions on the next contour.

## Brand and content controls

Offer foreground, silhouette path, depth range, point count, color source, exit direction, end shape and progress. Fit the subject and path independently.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Use a violin body breaking into small warm wood fibers which settle into the instrument maker's outline mark.

## Acceptance check

Pause at each quarter and confirm there is a readable intermediate shape. Crossfade between static end states under reduced motion.

## Reference

[Amaterasu](https://amaterasu.ai/) · [Awwwards](https://www.awwwards.com/sites/amaterasu) · [Recording](https://www.awwwards.com/inspiration/archetypes-tunnel-scroll-effect-amaterasu) · Site of the Day · Nov 14, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Grok · Two voices

A photographic conversation separates into two fields of silver light. The figures turn into three fine traces before the quotation appears.

Use Highlights for a photograph on black or Shadows for dark ink on paper. Keep the center empty. For a tall host, trim a fraction of that central space to move the speakers closer together. Never slice through either face.

For a page transition, turn off follow and speed. Send image:seek with x moving from 0.065 to 1. Keep the first still as a fallback underneath. With reduced motion leave the speakers intact.
