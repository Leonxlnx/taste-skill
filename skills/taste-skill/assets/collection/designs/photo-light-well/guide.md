---
name: photo-light-well
description: "Frame a sharp photograph in four receding planes lit by its edges. Slide the viewpoint sideways to change the perspective."
---

# Photo light well

## Use the working template

An inset photograph lights the four planes around it. Each plane takes its color from the nearest strip of the actual crop. Reflections spread and soften with distance while the picture stays sharp.

Drag sideways or use the arrow keys to shift the viewpoint. Home and End reach either side. Escape restores the original position.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose Responsive for a crop that follows the frame. Choose Original for the complete picture, or pick a fixed shape and adjust the focus.
- Set the opening size first. Use the four lights to balance the reflections, then adjust the falloff and softness.
- Choose dark paper for a projection or a light paper color for an illuminated print. Update the image label after replacing a picture.

## What to preserve

The Waabi reference has a calm rectangular opening and four luminous, softly joined sides. Diagonals converge on the opening. The center and outer field share a palette.

## Implementation

- Size the opening within the container before sampling any colors. Crop once, composite transparency onto the selected paper, then use that same picture for the walls and the final sharp pass.
- Sample the four edges separately. Average a wider area as the reflection travels further up each plane. A summed-area table makes this practical even when the source is large.
- Project each side outward from its corresponding edge of the opening. Compare the normalized horizontal and vertical distances to find a wall, then blend adjacent faces along the diagonals. Apply the grain only to the walls.
- Let a horizontal drag or a single keyboard slider move the opening and reproject its surroundings. Preserve room on both sides at maximum travel. Stop drawing once the view settles. Apply viewpoint changes immediately for reduced motion.

## Brand and content controls

Replace the photograph and update its label. Original shows the full picture. In the other shapes, use zoom and the two focus coordinates to place the subject. Focus coordinates refer to the source photograph. A crop can move only until it reaches an edge. Aperture sets the size of the picture. Lean shifts it sideways and elevation moves it vertically. Spill controls reflected color. A larger falloff makes the light from that edge fade sooner.

## Example adaptation

Set a sunset skate photograph in plum-colored walls. Give the lower plane more light to catch the edge of the concrete bowl. Keep both the board and sun in the phone crop. For a print on pale paper, soften the walls and reduce the top light to preserve the sky.

## Acceptance check

Compare each wall with its adjacent edge, including the floor. Try a bright original, a dark portrait and a narrow container. At both ends of a drag, confirm the opening still contains the same sharp crop. Check the keyboard stop, the reset key and a full-size export after swapping the image.

## Reference

[Waabi](https://waabi.ai/) · [Awwwards](https://www.awwwards.com/sites/waabi) · [Recording](https://www.awwwards.com/inspiration/canvas-animation-waabi) · Site of the Day · Mar 7, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Neon portrait

A narrow portrait with pink edge lighting.

Use the crop to place the face inside the opening. Leave some light at the edge for the surrounding walls.

Adjust each wall before changing the overall lighting.

### Balloon print

A pale print with four shallow planes carrying the sky beyond its edges.

Start with a light photograph and a broad opening. Adjust the underside independently to hold the print against a pale page.

### Under the canopy

Light pours down into a blue underwater scene.

Preserve the surface at the top of the crop and let the lower corners fall into shade. Drag the viewpoint to check each edge.

### Landing Office · The invitation

An invitation separates into front and back to reveal the passage that set the scale of its three words. The source photograph lights the four planes of the room.

Choose an interior with a readable vanishing point. In Original mode a portrait photo preserves the depth of the passage. Use light spill sampled from the walls and keep the original’s white point intact.

On a narrow phone offset the two faces vertically, leaving the end of the passage visible. The surrounding light is calculated at the size of the stage. Only its transform changes while scrolling.

### Night Walk Lab · Roter Gang

The corridor projects light onto its surroundings. Choosing a point on the full photograph changes the paper around the projection and on the paired print.

Use shape Original and aperture 0.78 with softness 0.27 and spill 1.04. Transform the projection and its native 634 × 950 sampler as one. Read a pixel from the undistorted source, then apply its RGB values to the mat and the print. Keep interactive false so the color picker owns the pointer.

Show each paper color against its source and preserve the exact sample in the JPEG.
