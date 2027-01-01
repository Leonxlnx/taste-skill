---
name: objects-circulating-around-a-cutout-portrait
description: "Build an independent artwork using objects circulating around a cutout portrait. Start with separate portrait, foreground matte and two accent illustrations."
---

# Objects circulating around a cutout portrait

## Use the working template

A monochrome fashion portrait shares an angled oval with a photographer’s kit. A pair of pixelated plant impressions sits behind the aperture. The camera, spectacles, watch and other cutouts change depth at the sides.

Move horizontally or use the arrow keys to advance the orbit. Set Speed to zero to hold a pose. Replace the sitter, objects and botanical sources, then adjust phase, size and depth.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use transparent files for replacement objects and clear Profile. Each Size measures the object’s longest edge relative to the composition. Tilt orients an object and Lead advances it in degrees.
- Keep the horizontal radius larger than the portrait radius plus half the width of the widest prop at the side handoff. The automatic fit reserves room for the largest orbiting shape.
- Use foliage with a clear alpha silhouette. Reducing the pixel count produces larger steps on its edges.
- The Atlas option reads each item profile as a zero-based cell in a transparent sheet. Cells run left to right, then top to bottom. Repeat the same src for each item to share a single decode. Columns and Rows set the atlas grid. Atlas X and Atlas Y offset the sampling window in fractions of a cell.
- Turn off Botanical print for a clean portrait. Set Follow off and Speed 0, and dispatch image:seek on the container with detail {x,y}, both from 0 to 1, to pass the accessories behind and in front of the portrait as the reader scrolls.

## What to preserve

A monochrome portrait sits inside a small oval composition. Clothing and accessories move across its front and behind its sides. Splashes of bright botanical color remain visible at the edges.

## Implementation

Start with separate portrait, foreground matte and two accent illustrations. Define an inclined oval track in normalized coordinates with signed depth. Place each approved cutout on the track at an independent phase. Change its layer only when its bounds are outside the portrait. Vary scale and tilt modestly with depth. Reserve an exclusion area around the face and fit the whole assembly to its host.

## Brand and content controls

Accept masked subject, focal rectangle, object images, color accents, ellipse radii, phase offsets, front order and motion speed. Let the host set a static pose.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Frame a craftsperson with drawing tools and glaze samples, using two scanned swatches as the fixed accent layer.

## Acceptance check

Check front-to-back handoffs at every aspect ratio, transparent edges and portrait visibility. Use a composed static pose for reduced motion.

## Reference

[Vogue Business \| Archrival](https://www.vogue.com/article/gen-z-broke-the-marketing-funnel-part-ii-what-now) · [Awwwards](https://www.awwwards.com/sites/vogue-business-archrival) · [Recording](https://www.awwwards.com/inspiration/custom-shader-animation-vogue-gen-z-report) · Site of the Day · Jan 4, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### schnute · Gassitasche

A single animal anchors the center of the image. Four everyday objects appear around it while the carer describes a morning, midday and evening.

Match the portraits on the eyes. Prepare a transparent sheet in two rows of two objects. Set atlas, columns and rows, then refer to cells by zero-based profile numbers.

Use image:seek on scroll and leave enough margin for the longest lead to clear the words at every phase. Move the text below the orbit on narrow screens.
