---
name: contour-gallery
description: "Build an editable photo gallery that draws a contour on each selected image. Detect a subject or ridge locally, or supply a mask or normalized outline."
---

# Contour gallery

## Use the working template

An outline follows the flower in each photograph. A row of miniature contours doubles as the gallery index. Both the line and the photograph use the same crop, with space reserved around the full stroke.

Select a drawing, use the arrows or swipe to move through the photographs. Tap the active photograph to replay its outline. Home and End reach the first and last views.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace the images in items. The gallery reads a small sample of each photo locally and finds a connected subject or a continuous ridge. Clear trace and maskImage when you want automatic detection.
- Use silhouette for an isolated subject or ridge for a horizon. Adjust threshold for contrast and focalX or focalY for the crop. Each focus value is a fraction of the source image.
- For an exact outline, upload a registered white-on-black or transparent mask to maskImage. You can also paste a sequence of x,y pairs separated by spaces in trace. Use fractions from 0 to 1 and repeat the first pair to close the contour.

## What to preserve

The selected image and its line share one crop. The stroke reaches every endpoint even when the image touches a boundary. The neighboring photographs preview the next selection. A tall container places them above and below the selected picture. A small version of each actual path acts as a button when the row has room.

## Implementation

Use the gallery as a standalone region inside a sized parent. Give each item a meaningful `name`, `alt` and `src`. Start with four to six photos and a clear point of interest. Set the one-based `first` value to the strongest photo. Set `label` on an individual item to show a year or collection number in place of its counter.

The gallery samples each image locally at up to 326 pixels on its longest side. It caches the path in source coordinates. A resize recalculates the placement and scale from those coordinates. Keep the line and image on that same transform. The distance traveled along the path controls how much of the stroke appears.

To follow selection in another part of your product, listen for `slidechange` on the parent. The event carries `detail.index` starting at zero and `detail.name`. Allow vertical page scrolling and pinch zoom alongside the horizontal gesture.

## Brand and content controls

1. Start with `traceMode` set to `auto`. Clear `trace` and remove any previous mask when changing subjects. Use local files or images that allow cross-origin canvas reads.
2. Choose `silhouette` for one flower, tool or cutout. Lower `threshold` to include faint edges, or raise it to separate the subject from its background. Transparent images use their alpha channel.
3. Choose `ridge` for a skyline or landscape. Set `focalY` near the intended boundary. A textured scene can have several plausible edges. Check the actual result.
4. For a particular shape, upload a mask with the same crop and proportions as the photograph. Use a solid shape on transparency or white on black. The gallery follows the outside of one connected shape. Inner holes and detached specks stay clear. An empty mask falls back to the photo.
5. For a supplied path, paste normalized pairs such as `0,0.7 0.3,0.4 0.55,0.48 1,0.2` into `trace`. The top left is `0,0`. Repeat the first point to close the shape. These points take priority over a mask and automatic detection.

Set `focalX`, `focalY` and `zoom` per image. The reserved `safeArea` can limit the requested zoom to keep the stroke visible. Adjust the main photo width with `view`, its neighbors with `gutter` and `preview`, and the line with `accent`, `stroke` and `traceDuration`. Use `mono` for a grayscale series. Choose `font` for names and `captionFont` for the counter.

## Example adaptation

For a trail guide, replace the flowers with mountain photographs. Use the pass name and elevation in the caption. Select `ridge` and place the vertical focus near the summit. Upload a mask if an overlapping cloud or nearer tree line attracts the tracer.

## Acceptance check

Compare the start and end of every line at narrow and wide sizes. Try a photo touching the top edge, a portrait and a drawing that reaches both sides. Test the miniature buttons, arrow keys, Home, End, tapping the active photo to replay, and swiping. Reduced motion should show the complete line as soon as the selection changes. Check a long caption and a single photo as well.

## Reference

[Bélanger Salach Architecture](https://60.belangersalach.ca/) · [Awwwards](https://www.awwwards.com/sites/belanger-salach-architecture) · [Recording](https://www.awwwards.com/inspiration/timeline-belanger-salach-architecture) · Site of the Day · Nov 29, 2024

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Dessau · Konturen

Six calibrated drawings identify a building and lead to its credited photograph or its station.

Supply items with src, name, label, alt, trace and traceMode. Enter trace as normalized x,y pairs. Set stroke, safeArea, view, gutter and traceDuration. Listen for slidechange to update the return links.

Make the same roof edge readable at full scale, in a small index and on the way back to its building.
