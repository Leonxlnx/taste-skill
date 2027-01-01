---
name: light-passing-between-photographed-objects
description: "Build an independent effect using light passing between photographed objects. Shoot or render a fixed ambient plate and a second pass for each light position with the camera locked."
---

# Light passing between photographed objects

## Use the working template

Three independent studio passes illuminate the cameras from different positions. The product, glass and reflection move through the same exposure curve. A narrower viewport tracks the active light across the whole setup.

Scrub through the light positions with the pointer or arrow keys. Supply a sequence of exposures, adjust the pace, amount of crop tracking, warmth, falloff, zoom and exposure.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Shoot all passes without moving the subject or camera. Lock the camera settings and white balance. The pictures must share a crop.
- The included Blender rig can be relit using the linked CC0 camera model. Its glass and shadow details are already baked into each plate.
- The WebGL renderer interpolates the light contribution in linear space. Without WebGL, the same photographs use an opacity blend.
- To drive the lighting pass from scroll or media time set speed:0 and follow:false, then dispatch image:seek on the mounting element. detail.x moves between exposures from 0 to 1, detail.y optionally adjusts the exposure. Send a null detail to release. Use identical lighting-independent geometry in every frame.

## What to preserve

Three parked vehicles share a continuous dark ground. The central red body brightens and recedes. The vehicle on the right then catches a strong pool of light along its top and tire.

## Implementation

Shoot or render a fixed ambient plate and a second pass for each light position with the camera locked. Store the light contribution including the ground reflection. Interpolate the nearest two passes in linear light from a normalized pointer coordinate. Preserve a little of the ambient plate at the sides and ease each change to avoid flashes.

## Brand and content controls

Accept the base photograph, aligned light plates, normalized light anchors, fit mode, ambient gain, maximum exposure and active key. Allow focus to trigger a chosen stop.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Let a small collection of dark glazed vessels catch a softbox in turn on a polished bench.

## Acceptance check

Verify landmarks register under zoom and resize. Keep edges clean around transparent objects. Provide equivalent tap selection and a static evenly lit composite.

## Reference

[Forge Automotive](https://forgeautomotive.co.uk/) · [Awwwards](https://www.awwwards.com/sites/forge-automotive) · [Recording](https://www.awwwards.com/inspiration/pointlight-fake-3d-forge-automotive) · Site of the Day · Oct 25, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Kipp 40 · Fensterlicht

An overhead reflection passes across three finishes on the same studio sweep. The silhouettes remain in place while the lacquer catches the light.

Render all three lights separately using a single locked camera. Feed the registered images to the component and run image:seek from the centre to each lamp before settling back on the group.

The viewer can compare the gloss of all three colours in the same scene.

### Night Walk Lab · Doppelbelichtung

A stationary carriage and a fast train share a single projection. Move between either original and the double exposure.

Set scale and brightness to 1, temperature to 0 and followCrop to 0.32. Map the two subway photographs to items. Dispatch image:seek with the blend fraction from page position until a visitor presses a button or touches the image. Keep horizontal drag, direct taps and arrow keys in sync.

Give the visitor time to compare the faces, the reflections and the streak of the moving train.
