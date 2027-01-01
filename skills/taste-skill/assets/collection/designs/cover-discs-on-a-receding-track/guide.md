---
name: cover-discs-on-a-receding-track
description: "Build an independent gallery using cover discs on a receding track. Map each cover onto a thin cylinder with a center hole, a narrow silver edge and an inner ring."
---

# Cover discs on a receding track

## Use the working template

A diagonal run of optical media with a metallic rim, clear center, label typography and a rotating reflection crossing the lacquer.

Select a disc directly, swipe or use arrow keys. Change perspective, spacing, center cutout, gloss and artwork. Set speed to zero for a static reflection.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply large square images. Keep faces and essential labels away from the central opening. Titles are rendered separately on the disc.
- Larger depth makes smaller covers recede more quickly. Keep the y slope shallow if the parent is narrow.

## What to preserve

Circular media sleeves with a clear hub sit at an angle above a bright field. Successive discs scale up along a shallow diagonal and overlap at their rims. Each carries different artwork.

## Implementation

Map each cover onto a thin cylinder with a center hole, a narrow silver edge and an inner ring. Lay the centers along a diagonal in depth, using the projected radius of the previous disc to set the next step. Keep all faces at a related angle and let a small specular highlight travel over the lacquer on focus.

## Brand and content controls

Supply images, titles, label typography, disc spacing, tilt, perspective and a selected index. Make every hub size a fraction of its disc diameter and preserve label orientation during movement.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Browse recorded architecture lectures through frosted blue and silver discs with close photographs of buildings.

## Acceptance check

Check title readability, rim overlap, selection from either direction and keyboard navigation. Provide a linear title list for every disc.

## Reference

[A24](https://a24.raviklaassens.com/) · [Awwwards](https://www.awwwards.com/sites/a24) · [Recording](https://www.awwwards.com/inspiration/preloader-hero-a24) · Site of the Day · Oct 26, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
