---
name: bubble-gallery
description: "Build a responsive photographic field from tangent circular windows. Place a collection of small approved marks in the spaces and let a visitor open the photographs."
---

# Bubble gallery

## Use the working template

A field of round windows can show a continuous photograph or an album. Small prints fill the usable spaces between windows. Activating a window opens its photograph inside the same frame.

Select a photograph, then use the arrow keys to view its neighbors. Escape or another tap restores the field. With a single picture, every window points at the same original.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an image with its subject near the center of the first window. Shift that window independently from the image. Choose Album to give each picture its own circle.
- For printed emblems supply cutouts with transparent backgrounds. Use fewer marks for a signature, more for a repeated pattern. Tiny gaps stay empty on phones.

## What to preserve

Pictoric uses a few large circular forms as the composition. Small figures appear in the negative space between neighbors. Keep the two scales distinct. The small marks should be legible and have room on all sides.

## Implementation

Use Picture when a strong single subject benefits from a glimpse of its surroundings. The main photograph keeps one crop across the round windows. Check the center of the largest circle first. Aim it at the subject’s face or the important product detail. Adjust centerX and centerY for the aperture, then use focusX and focusY to align the photograph. A tap opens the entire frame from the point of contact.

Use Album to give each entry its own picture, name and focal point. Prioritize a memorable lead picture. The packing algorithm places the other entries in diminishing order. With many pictures at small widths it uses evenly spaced windows to keep them selectable. Open a picture with Enter or Space, view the rest with the arrow keys and press Escape to return. The gallerypick event carries index, name and open. A linked caption can send a `setgallery` event to the mount element with `{ index: 1 }` to open the second picture or `{ open: false }` to return to the whole gallery. Indices start at zero.

## Brand and content controls

Set each small mark in the marks list. Supply transparent images without extra canvas padding. The ink setting unifies their color. Turn on original for full-color illustrations. Prints limits the number of marks. Small screens skip marks that would collide. Zero prints gives a plain photo aperture.

Use an off-white, saturated or transparent ground. Bleed expands a continuous picture beyond the frame, while individual album windows stay completely on the page. A static export uses the closed arrangement. Set interactive to false when using it behind other content.

## Example adaptation

Crop one underwater photograph into circular windows with fish stamps in the gaps. For an exhibition, use the album, put the key work first and repeat the gallery’s mark between the remaining pieces.

## Acceptance check

Compare a wide crop at 1440 pixels and a square photo at 320. Check the lead subject, edges and the largest number of marks. Test the first and last album entries, Escape and reduced motion. Provide captions or item links outside the gallery whenever they carry essential information.

## Reference

[Pictoric](https://pictoric.com.ua/) · [Awwwards](https://www.awwwards.com/sites/pictoric) · [Recording](https://www.awwwards.com/inspiration/hero-animation-pictoric) · Site of the Day · Aug 28, 2025

The photographs, negative-space prints and aperture interaction are an independent adaptation. Use the project’s own or licensed media.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Island album

Six stops on an island trip. Each photograph can be opened from its own circle.

Replace each image and caption together. Set mode to Album. Adjust the main subject within each circular crop using the item’s horizontal and vertical focal points.

Start with a short list. Use the small transparent marks to tie the stops together. Set prints to zero to leave the negative space open.
