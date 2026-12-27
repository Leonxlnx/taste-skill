# Ribbon

Sample a gradient along a curve on a real photograph. Use it when the source image explains the colour choices. Moving three handles changes the nine samples under the line. The strip lifts away from those points and opens into a flat proof of the actual CSS gradient.

## Put it on your page

Keep Ribbon.tsx and ribbon.css together. Adapt Example.tsx and supply one local photograph with a meaningful alt. The example uses ./photo.jpg as a path to replace. React is the only dependency. Use WithResult to show the CSS derived from the current image.

- Choose an opaque still image on this origin. A local blob URL also works. The host owns its lifetime. Decode a trusted local file before offering it. Supply the actual chosen media with its credit. Avoid remote or signed image URLs.
- Set value to three [x, y] points in the original frame, each in the range 0 to 1. Pass the next path from onChange back to value. onSample receives a palette or null while opening a new image. Keep the same palette in any preview and clear it on load failure. If switching files, key the component by source to also reset local controls.
- The result contains source, path, nine image coordinates, their hex colors, and css. Pass the colors to ribbonCSS with a CSS angle in degrees to change direction. Keep derived colors in the same order as their samples.
- Style the container through --rbn-height, --rbn-ink, --rbn-radius and --rbn-surround. Set focus in image coordinates to preserve a subject. Leave room around the handles. The camera fits them at narrow widths. A wide source may show side space if its handles are far apart.
- Optionally control lifted and onLift. The movement paints on a canvas only during a change. It can reverse partway. Reduced motion snaps to the same result. Preserve the controls and keyboard focus.
- The display uses the image’s intrinsic ratio. Sampling uses a raster at up to 1536 pixels on the long side. Each stop averages a small circular patch in sRGB. Transparent pixels count as white. Use this for colour studies. Calibration requires a separate workflow.

## Check

Move the middle point to an unmistakably different colour using arrow keys and touch. Both end colours should stay fixed. Compare the gradient in your next view and the output CSS with the strip. Reverse a lift while moving. Change the source and verify the previous colours cannot be copied while the next file is loading.
