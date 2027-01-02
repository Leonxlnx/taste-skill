---
name: photo-helix
description: Build a draggable photographic helix with tangent portrait prints, a dim reverse run, and an optional fixed editorial title for an archive, campaign, or process story.
---

# Photo helix

## Read the brief through the photographs

Use this treatment when the visitor should feel the continuity of a collection. In a workshop story, align one near photograph of hands at work with a wider environment on its left and a material detail on its right. In an exhibition archive, those three roles could be a close portrait, an installation, and an object. Determine the first three images from the client's strongest existing sequence. Ask for a missing lead image or usage rights only if the project leaves them unresolved.

Before laying anything out, decide whether the back of a print can be visible. Text-heavy posters and wayfinding can look wrong in reverse. For those, give the rear an alternate image, or flip the content inside the print only during its back-facing interval. Keep the rotation of the physical surface continuous. Use 12–20 distinct vertical crops for a typical desktop view. Check the first and last five photographs next to one another because the edit loops.

## Frame a short sequence around a single line

With a short edit, do a first pass at 390 × 844. If there are as many pictures as slots per turn, copies of the same photograph will line up vertically. For a fixed one-line title, set `frameTitle` and `snapToFront` to true. Start at `perTurn: 11`, `compactPerTurn: 9`, `aspect: 1.5`, `compactAspect: 0.70`, `focusY: 72` and `rise: 0.31`. Supply these in the options object or a copy of example.json and rebuild with `--settings`. Keep all three title fields empty for the original uncaptioned strip.

Framing shifts an exact repeat by one slot, adapts the crop to the viewport and leaves the title between the foreground and return paths. Distance labels, street signs and other lettering stay readable on the return. When a visitor drags the photographs, their height follows the same movement as their angle. A flick hands its velocity to the final approach. A keyboard step accelerates from rest. Check both directions, a quick reversal, reduced motion and a resize. For a long title, place it outside the strip and keep the original free drag.

## Project a single continuous strip

1. Measure the component's inner width `W` and height `H`. Keep the centre of projection at `(W/2, H/2)`. Put the clipping and the perspective on different elements so clipping cannot flatten the three-dimensional scene.
2. Start with 12 slots per revolution, projected diameter `D = 0.82W` and depth ratio `k = 0.31`. The physical radius is `R = D sqrt(1 − k²) / 2` and CSS perspective is `P = R / k`. The factor under the square root compensates for the cylinder's nearest visible tangent. Omitting it pushes both outside edges farther apart than expected.
3. For `N` slots per turn, set `a = 2π / N`. Use a portrait width `u = 2R tan(a / 2) × 0.67` and height `v = u / 0.755`. The tangent width before multiplication is the point at which adjacent planes meet. Make the fraction smaller to open the gaps. Cap `v` at about `0.76H(1 − k)` in a shallow banner.
4. Keep two real-valued coordinates, angular position `p` and vertical camera position `q`. For every unwrapped print index `i`, set `θ = (i − p)a`. From the projection centre translate by `(R sin θ, b + (i − q)s, R cos θ)` and orient the surface with `rotateY(θ)`. In CSS write translation before rotation. For an initial selection use `p = q`. A horizontal drag changes `p` alone, so the same physical print retains its altitude as it crosses to the rear. Only wrap the media index. Wrapping the height introduces a seam.
5. For a gently descending near run, set step `s ≈ 0.25v`, with `Ns ≥ 1.2v`. To put the resting lead at 66% of the screen height, set `b = 0.16H(1 − k)`. Clamp the offset so the lead stays entirely visible. The nominal vertical spacing between near neighbours is `s / (1 − k)`. At the back it shrinks to `s / (1 + k)`.
6. Cover the far clipping edge before recycling. A conservative pool extends `ceil((0.5H(1 + 1.5k) + v/2 + |b|) / s) + 1` slots either side of `round(q)`. Assign a stable physical element by positive modulo. Update its image only when that slot crosses an offscreen end. A single-image collection needs just the front print.

## Tune the light, then the words

Set the scene on a nearly black ground sampled from the darkest shadow in the photographs. Let every card carry its own opaque backing. Use `t = (1 + cos θ) / 2` followed by `brightness = 0.37 + 0.63t²·⁴⁵`. Blending the photograph against that backing darkens it without showing other photographs through its surface. At the default depth, the far image should be about 53% the height of the front one. Check this ratio before adding any blur. Keep the edge radius around 3–4% of print width.

For a short supplied headline, fix a two-line lockup at the projection centre outside the scene. The sample uses a tight bold sans and a single lowercase italic connector. Start at 1.8% of the component width, then test the lightest photograph underneath the type. Give the type a subtle short shadow or lower the image exposure. Omit all three strings if the host page already supplies the headline.

## Let an archive open in place

For a standalone archive set `entrance: 1150` and `snapToFront: true`. The first image turns into place as its neighbours separate along the vertical axis. Start on the photograph named by the caption. The pose changes by less than half a slot so the same print stays closest. Check that the photo credit, link and count agree in the first, middle and final frames. Keep the surrounding heading and controls still.

A framed title, a single pair of images, reduced motion and zero settle time keep the reel at rest. Leave entrance at zero if a scroll transition already carries the section, when restoring a saved view or in a detail dialog. A drag, keyboard action or focus takes priority. A tab in the background holds the current pose. The turn runs once per mount.

## Input and alternate sizes

Map one horizontal stride to the projected centre distance `R sin a / (1 − k cos a)`. On a desktop, subtract `dy(1 − k) / s` from `q` so an upward pull reveals later frames. On a touch screen keep native vertical scrolling and pinch zoom. Let `q` follow about 60% of the horizontal step instead, gradually exposing later revolutions. Use capture, a short movement threshold and a velocity tail capped around two slots. A tap or arrow step moves both coordinates to the selected index. Choose the closest equivalent revolution by adding a whole multiple of `N` to the starting angle. Keep duplicate images out of the accessibility tree and announce the selection when it settles. Reduced motion retains direct manipulation and skips the coast and settling animation.

For a phone, gradually decrease `N` towards eight and open the silhouette to about 86% of the width. Recompute the step and pool from the same `p`. A tall portrait should show more of the next revolution while the nearest photograph remains large enough to recognise. Stop animation on cleanup and disconnect the size observer and input listeners. No idle animation is needed.

## Build a different edition

A coastal field journal can alternate tide pools, surveyors' hands, rock sections and open water. Set `perTurn` to 10, `compactPerTurn` to 7, `aspect` to 0.88, `rise` to 0.30 and `focusY` to 58. Use a dark blue-black ground and a rear exposure of 0.44 for shadow-rich originals. Remove the centred words to preserve the horizon. The larger rise spaces rock details away from the adjacent horizon and increases the amount of open water visible between turns.

Verify at one whole revolution, a quarter turn, and a fractional drag. A rear print must shrink and brighten continuously as it returns to the front. Pull through the wrap in both directions and check the same image follows its expected neighbours. Test the narrowest embedding, the tallest phone, an interruption halfway through settling, keyboard navigation and a change to reduced motion during a throw.

## Source and interpretation

[Garcy Studio's Moment gallery](https://www.garcy.studio/#/moment) and its [Awwwards listing](https://www.awwwards.com/sites/garcy-studio) (Site of the Day · Dec 4, 2026) were observed on December 28, 2026. The original shows a stepped coil of bright near pictures crossing a darker reverse run, with a small title staying still during a drag. The projection formula, textile edit, variable pitch, input thresholds and controls described here are independent implementation choices.

## Put the reel in a photo essay

Set `title`, `joiner` and `subtitle` to empty strings when the page supplies the type. The optional CSS variables `--helix-title-weight` and `--helix-accent-weight` let one style serve both lines. Keep names and credits outside the rotating geometry, with a quiet caption strip below the photographs.

Use `snapToFront: true` for one resting position. Give `onChange(index, image)` the caption work. It runs on mount and for each settled change. Assign `onOpen(index, image)` to open a properly credited full image when a visitor selects the front print by tap, Enter or Space. A tap on another print brings it forward first. To advance from a separate button, dispatch `host.dispatchEvent(new CustomEvent('helix:step', {detail: 1}))` on the element passed to mount. Use `-1` for the preceding print. All indices start at zero.

Keep the in-page images modest in size. Fetch the full files when someone opens a print. Verify rapid taps, a vertical phone scroll, keyboard input, reduced motion and focus return after closing a print.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Sea in Bloom

A marine exhibition follows the changing light from the shoreline to a bloom of jellyfish.

A translucent jellyfish floats between an amber pair and a violet bloom. Tall prints leave room for trailing tentacles. The yellow-green headline sits in the dark water just above the bell.

Put the lead in the eighth slot and keep start at 7. Choose an image with clear space in the upper quarter for the two lines of type. Widen the view on either side of the close-ups until the rocks and the breaking wave meet across the loop.

### Open Form

An architecture studio uses a dense run of horizontal prints to trace daylight across the city.

A red steel staircase sits between a shaft of light on a landing and a set of concrete steps. Wide prints with square corners let the angles carry from one frame to the next. The studio name occupies the blue gap below the closest print.

Place one strong colour between two neutral views. On tall originals, increase y to keep the lowest step or a walker’s feet in frame. Keep the name to one line and check the gap at phone width, where eight pictures make a turn.

### Landing Office · Photographs

Twelve credited photographs share a rotating archive. The selected frame determines the link to the original project and the image in the bookmark file.

Supply a credit and focal point for each photograph. Keep the text labels outside the reel. Match the active slot to an actual work ID used by both the reader and the PDF.

Make all twelve choices reachable with the arrow keys, Home and End. On touch allow both dragging and explicit previous and next actions. Changing the number of frames per turn must preserve the chosen work.

### Nazaré · 20 Fotografien

The front of a winding contact sheet stays in focus as visitors drag it or step with arrow keys. Each photograph opens uncropped with an individual license and a credited PNG.

Use images with src, alt, x and y. Choose perTurn, compactPerTurn, rise, depth, width, aspect, fill and reverseLight. Set snapToFront and settle. Drive the external arrows with helix:step. Link onChange to the caption and onOpen to the original and its credit.

Keep the entire photographic essay within reach, with native page scroll and a clear way to save any single print.

### Tokio bei Nacht

Seven Tokyo street photographs curve around a single line of type. An arrow key moves one picture. A swipe carries its speed to the next stop.

Use a short line for title and keep the three text fields empty if the host already has a title. Replace each photograph together with its alt text and crop focus. All seven files in this example have CC0 source records.

Keep frameTitle and snapToFront enabled for a captioned series. Try a wide aspect and a taller compactAspect on a phone. Inspect the moment when a bright print crosses beneath the title, then reverse direction. Use reduced motion to check the final frame.

Inter Tight is the only type family in this example. Its brand colour comes from the source photography. Change ink and paper together if you switch to a lighter series.
