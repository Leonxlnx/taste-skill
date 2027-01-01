---
name: split-texture-swatches-opening-into-a-product
description: "Build an independent gallery using split texture swatches opening into a product. Register two textures per variant along a shared irregular boundary sampled from an original paper edge."
---

# Split texture swatches opening into a product

## Use the working template

Each glaze pairs a section of landscape with a tinted close-up. Opening a sample reveals the matching museum piece with a full-width cut-paper seam through the other swatches.

Tap an image to select its finish. Tap the active band or press Enter to spread all swatches. Use the arrow keys to move. Each finish accepts its own texture, foreground ink and transparent product.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The profile field identifies a built-in crop of a specific museum photo. For custom transparent images set profile to an empty string. The component preserves the aspect ratio.
- Each texture pair is independent. Choose one high-detail and one low-detail image for each set so the irregular boundary remains legible.
- At portrait ratios the product moves under the full-width material strip. Use a single fontWeight for names and index marks. Supply one ink per finish in colors and switch on inkByItem for mixed light and dark swatches.
- Use finish:seek on the mounting element with detail.index (zero-based) and optionally detail.open to bind a real finish picker to the image. Listen for finish:change with detail.index and detail.name to carry that choice to a detail view, print or download.
- Optional for repeated static images, supply a resolveImage(src) callback at mount. Return a ready image element or a prepared canvas with src, naturalWidth and naturalHeight. Return undefined for a normal image load. Keep the function out of JSON.

## What to preserve

Tall strips pair a natural texture above a vividly colored material below. Rough horizontal seams separate the two. One pair expands and moves beside the product while other samples compress to the far edge.

## Implementation

Register two textures per variant along a shared irregular boundary sampled from an original paper edge. Size the upper field from visual weight. Keep the selected strip's texture coordinates stable as its width changes. Move neighboring samples to a slim rail, then reveal a cutout of the product with its base aligned to the sample.

## Brand and content controls

Specify sample pairs, seam shape, product cutouts, cutout scale, open width, alignment, label and rail orientation. Let the rail wrap below on a narrow device.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Match five slip-cast bowls to photographs of clay deposits above fired glaze samples.

## Acceptance check

Confirm each button still selects its original material after sorting. Check missing product shots and long labels, and make the selection visible without color.

## Reference

[Cumulus](https://view-source-cumulus.myshopify.com/) · [Awwwards](https://www.awwwards.com/sites/cumulus) · [Recording](https://www.awwwards.com/inspiration/coffee-gallery-cumulus) · Site of the Day · Jul 25, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Kipp 40 · Emaille

Each enamel opens from a pair of views of the pivot and rim to reveal the whole lamp in the matching finish.

Prepare matching macro and full views at the same angles. Connect finish:change and finish:seek to the material choice. Carry the selected item to the detail gallery and GLB.

The chosen shade, cable and foot keep the same finish all the way to the saved file.

### Umweg · Stoffproben

Unfold three material swatches into the exact model and finish shown in the shop.

Match the same bag angle, label position, image bounds and light for each color. The fabrics are shown on the body or close to the camera.

Use the current one-based slider value to change the selected photo and corresponding spec sheet. In a narrow frame the choices live above the product.
