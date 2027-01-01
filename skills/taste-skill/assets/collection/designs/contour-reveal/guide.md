---
name: contour-reveal
description: "Build a reversible image or page transition with a supplied silhouette, a wordmark and polished concentric contours."
---

# Contour reveal

## Use the working template

A silhouette or short word cuts an opening in a ridged metallic surface. Its contours travel outwards until the photograph or page underneath fills the frame.

Select the surface or press Enter to open and close it. Drag horizontally to scrub. Arrow keys move in small steps and Home and End reach either edge.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose alpha for a transparent logo, dark or light for a mark on a solid background, or text to cut your own word and font into the surface.
- Replace the image and set its focal point independently. Use the transparent setting when the reveal sits above page content.
- Set progress for a still. Send a contourset event to the mount element to drive the opening from a host transition.
- Turn paperLayers on to stack five matte sheets. The first color touches the aperture and the last is the outside paper. Adjust light for the cut direction. For a scroll scene, disable interactive and dispatch contourset with detail.progress from 0 to 1.
- Choose circle for a round opening, such as a viewfinder or a porthole. It needs no mask image. Position the opening with centerX and centerY. Aperture is its diameter relative to the shorter side. For smooth scroll with flat paper, set grain and ripple to zero to use a resolution-independent radial cut.

## What to preserve

The observed tunnel advances through scalloped bands. Spacing grows with distance from the entrance and small changes in the edge travel from one band to the next. Keep that rhythm as the opening expands.

## Prepare the artwork

Choose the shape that belongs to the project. Set `maskImage` to a tightly trimmed transparent logo and use `mask` set to `alpha`. For a solid background use `dark` or `light` and adjust `threshold`. Host the file locally or allow cross-origin canvas reads. An empty mask falls back to a lobed opening.

For a short name, choose `text` and set `word`, `font` and `weight`. Start with a bold face and check that the openings in the letters survive at phone width. Use `captionFont`, `openLabel` and `closeLabel` for the separate control. Update `alt` with the destination.

Set `image` to the destination photograph. Adjust `focusX` and `focusY` to crop it while keeping `centerX`, `centerY` and `aperture` fixed. A photograph with a continuous subject across the center stays legible at both ends.

## Build the transition

Measure the nearest distance from every pixel to the mask. Cache that field and the direction of its slope. A logarithmic scale makes each successive rib broader. Offset the phase with `ripple`, `petals` and `step`. Keep the first edge faithful to the mark. Map the slope to five material colors, from the deepest groove through the body to the brightest glint. Tune `light`, `polish` and seeded `grain` together.

Progress moves the cut through this cached field. Zero shows the initial shape and one clears every rib. Set `duration` in seconds for a full traversal. A reversed transition starts at the current cut. Reduced motion applies each destination immediately.

## Connect a page

Set `transparent` to reveal live HTML. Position the mount above the content and give the mount element `pointer-events: none`. Its interactive button receives input until the opening is complete. Keep the covered content out of the tab order until it becomes available. Move focus to the revealed action when appropriate. For a host-driven transition set `interactive` to false and use the app’s own controls.

```js
root.dispatchEvent(new CustomEvent('contourset', {
  detail: { progress: 1, animate: true }
}))
```

Send a number from zero to one as `detail` for direct scrubbing. A bubbling `contourchange` carries `progress` and `open` when a changed value settles. Close a transparent overlay by setting progress back to zero through the same event.

## Acceptance check

Try a multipart logo and a short word at 320 pixels. Inspect the counters, reverse the reveal midway, and verify that the final transparent frame passes a click to a real element below. Test the arrow keys, Home, End and Escape with reduced motion.

## Reference

[Sleep Well Creative](https://sleep-well-creatives.com/) · [Awwwards](https://www.awwwards.com/sites/sleep-well-creative) · [Recording](https://www.awwwards.com/inspiration/immersive-tunnel-sleep-well-creative) · Site of the Day · Jan 28, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### stielgut · Paper cut

Cut the receipt mark through the five sheets to reveal the florist at work.

Use a simple transparent mark without small voids. Aim its centre at the working hands on a phone and on the wide crop.

Set the outside sheet to the colour of the receipt section. Change the other four using the two stocks, the seal ink and the wrapping paper.

### Saum · Der Becher

Kreisförmige Schichten weichen nach außen. Zuerst sieht man die Öffnung, danach den schmalen Fuß des Bechers.

Verwende die Freistellung des Bechers in der Aufsicht als Maske. Richte ihre Mitte auf die orangefarbene Glasur der Nahaufnahme.

Öffne die Konturen mit dem Bild beim Scrollen. Wenn Bewegungen reduziert sind, zeige die fertige Aufnahme.

### Dessau · Rundfenster

A circular opening in layered graphite tones exposes the steel facade and its portholes.

Set mask to circle and leave maskImage empty. Choose image, centerX, centerY, focusX, focusY, aperture and ratio. Adjust colors with paperLayers enabled and send contourset with progress when the plate enters.

Echo the round window cut through rectangular metal panels and leave the full source view available.

### Bogenpost · Originalblatt

Five concentric paper edges open over the selected detail to reveal the original sheet at its uncropped proportions.

Place the surface over the measured original image. Use mask circle, paperLayers on, showControl and interactive off. Set aperture, centerX, centerY and the five paper colors. Leave ripple and grain at zero for a smooth radial edge. Follow scroll position using contourset and finish at progress 1.

Connect the detail to its complete source and credit.

## In a page

With `flushEdge` enabled, match `paper` to the actual section above. Inspect the first frame and the last edge of the cutout on a narrow phone. Do not start a fresh colour band before the cut.
