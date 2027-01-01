---
name: screen-portfolio
description: "Build an editable portfolio of layered screens. Give each preview its own crop, fit the selected project to a phone or its original proportions and let viewers inspect the complete image."
---

# Screen portfolio

## Use the working template

Five woodblock prints form a wallpaper portfolio. The selected print fills a handset while the surrounding screens frame the birds and flowers in their exposed areas. The gallery removes outer screens as room narrows.

Select a side screen or use the arrows, swipe or title menu. Tap the featured screen for the complete original. Tap again or press Escape to return. You can also focus the featured image and press Enter.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set x, y and previewZoom for the visible part of each side image. Set featuredX, featuredY and featuredZoom for the main screen. Coordinates are fractions of the uncropped image measured from the top left.
- Use original to preserve the proportions of a screenshot. Cover fills the case, while contain fits all the content on the matte color. Auto keeps wide images at their original proportions. It fits phone screenshots inside the case at featuredZoom 1.
- For a custom transparent case, set frame.aspect to its width divided by its height. Set frame.x, frame.y, frame.width and frame.height to the opening as fractions of the full case. Set frame.radius as a fraction of case height.

## What to preserve

The selected project is easy to identify. Each exposed strip shows a useful detail from a neighboring project. A narrow container drops the outer previews. For wide work on a phone, the remaining previews move above and below the selection.

## Implementation

Place the portfolio inside a sized parent. Use one ordered list of images with a short `name`, a descriptive `alt` and a `src` for each one. The example uses five wallpaper designs. Two projects share the width and trade places. A single image keeps the inspection action and hides navigation.

Keep the selected project when the container resizes. Compute the width each neighboring project can actually show, draw the back layers first, and place the crop focus inside the visible portion. The arrows and title menu should remain reachable even when outer images disappear.

Set the one-based `first` value to the project to feature. Turn off `wrap` when order matters. Listen for the bubbling `slidechange` event on the parent to update a separate project description. Its `detail.index` starts at zero and `detail.name` carries the project name.

## Brand and content controls

Choose `featureFit` for each project.

- `auto` uses the image's own proportions for wide work. Portraits use the device. Standard phone proportions fit inside the opening at `featuredZoom` 1.
- `original` shows the image at its own proportions without a device. Choose this for slides and screens that need every corner visible.
- `contain` fits the full image into the opening. Use `matte` to fill unused space. The device still overlays its camera and corners.
- `cover` fills the opening. Adjust `featuredX`, `featuredY` and `featuredZoom` to crop artwork or photographs.

Use `x` and `y` to place the most important detail in each preview. The coordinates run from 0 to 1 across the source image, starting at its top left. Raise `previewZoom` if you need more control over the framing. Check the same image on both sides of the selection.

Use `levels` to cap the number of previews per side. Adjust `spacing` for the exposed portion of each panel, `previewWidth` for its size and `depth` for the change in height. Set `paper`, `ink`, `font` and `captionFont` for the host design. Set `wash` to zero for a constant background.

Switch off `useFrame` for a completely unframed collection. For a replacement device, supply a transparent frame with an open screen. Measure the opening relative to the whole asset and update `frame` along with the image. Preview a screenshot with controls near all four edges.

## Example adaptation

Show a responsive map project with a desktop overview, a phone route and a tablet detail. Set the overview and tablet to `original`. Use `contain` for the phone and center each preview on the part of the map that distinguishes that view. In full view the camera, frame, shadows from neighboring screens and preview crops disappear.

## Acceptance check

Try two, five and eight projects at desktop and phone widths. Verify the title menu reaches every project. Tap a preview, swipe, navigate with the arrow keys, and open the selected image with Enter. Escape should close full view even after a mouse click. Check that long titles leave both arrows usable and reduced motion removes travel.

## Reference

[Apple Intelligence](https://www.apple.com/apple-intelligence/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
