---
name: checker-reveal
description: "Build a photo comparison that exchanges square samples along a narrow moving seam. Compare two uploaded images or derive a limited-color print from one photograph."
---

# Checker reveal

## Use the working template

A narrow band of image tiles moves between a photograph and its limited-color print. The two versions share a crop, so the subject stays still as the edge passes.

Drag, tap or press the arrow keys to move the checker edge. Home and End isolate either version. Escape restores the initial split.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start with one image and set the colors from shadows to highlights. The print uses those colors and an ordered dither.
- Supply Back Image to compare a second photograph instead. Its zoom and focal point are independent.
- Set Speed to zero for a stationary split. With the grip hidden, the reveal can fill a background.

## What to preserve

The observed transition breaks a straight boundary into offset rows of squares. Each square reveals the corresponding part of the picture. Keep the two image crops fixed while the boundary moves. Limit the alternating pattern to the seam so the subject remains visible.

## Implementation

- Mount the reveal in a bounded container. A wide photograph works well around 2:1, and a square frame gives more height to a portrait. Check both crops.
- Decode each supplied image once and cache its crop at the host size. For the print option, downsample the first crop and map luminance to an ordered palette. The threshold pattern selects individual colors. Preserve transparent pixels.
- Draw the second version across the host. Construct a clipping path for the first version from the fully revealed area and the alternating cells. Clip the complete source once so every tile stays registered with the same picture.
- Round the two axes against their actual backing-store dimensions independently. Taper the boundary offset near either endpoint. At zero or one, draw only the final image.
- Keep the pointer relative to the host. Drag from the grip with its initial offset intact. Cancel a gesture by restoring its starting value. With reduced motion, use a direct split with immediate input and disable the automatic sweep.

## Brand and content controls

Supply `image`, its `alt` description and the accessible `label`. Leave `backImage` empty to generate a print. Choose two to eight `colors` from darkest to lightest. Adjust `exposure` and `contrast` to preserve the subject. Set `pixelSize` for mark density and `dither` for the amount of color mixing. These print controls apply only to the generated image.

For a comparison with another photograph, set `backImage` and update `proofLabel`. Set `zoom`, `focusX` and `focusY` for the main image. Adjust `rearZoom`, `rearX` and `rearY` for the second one. A matching pair should share a recognizable landmark at both the phone and desktop sizes.

Set `pointerX` from zero to one for the share of the first image. Enable `vertical` for top-to-bottom movement or `reverse` to start at the opposite edge. Tune `tileSize`, `checkers`, `slant` and `wave` for the edge. Use `gripAt` to move the grip away from a face or a key detail. Its colors come from `paper` and `ink`.

Set `speed` to zero for a stationary split. A positive value sweeps the edge automatically until focus or direct input takes over. Set `lag` to zero for precise tracking. Listen on the parent for the bubbling `revealchange` event. Its `detail.position` is the requested split from zero to one. Call the returned cleanup function before remounting.

## Example adaptation

Compare a sunset photograph with a blue five-ink print. The skater and board stay in place as the checker seam crosses the image. Swap the print for an alternate exposure to compare two versions of the same shot.

## Acceptance check

Check arrow keys, Home, End, Space and Escape. Drag in both directions and cancel a touch gesture. Test a host whose width and height map to fractional device pixels. With the grip hidden, verify that each endpoint contains the complete intended image. Check reduced motion and remove the instance during an active drag.

## Reference

[Cyphr](https://www.cyphr.studio/) · [Awwwards](https://www.awwwards.com/sites/cyphr) · [Recording](https://www.awwwards.com/inspiration/page-loaders-cyphr) · Site of the Day · Aug 19, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Print proof

Move the join between a corridor photograph and its three-ink proof.

The dark of the door recesses and the pale stair faces are the two anchor values. Tune exposure until both come through the dot pattern.

The slider changes the area of each version. The reduced palette is a visual study for the screen.
