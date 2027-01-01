---
name: a-stack-of-slits-opening-into-full-width-images
description: "Build an independent gallery using a stack of slits opening into full-width images. Allocate a minimum height to each image aperture."
---

# A stack of slits opening into full-width images

## Use the working template

A landscape index that moves its largest aperture between individual photographs. Adjacent slices retain their own horizons while the current plate opens.

Select a strip directly or swipe. Adjust the visible fraction for each resting slit, aperture falloff, gutter, per-photo focal point and travel distance.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The full-size image remains at a constant crop as the aperture changes. Position the focal point on the detail that viewers should see in the narrow slit.
- The minimum slit height drops automatically for long sequences. Four to six entries are easiest to target on phones.
- Disable Controls and choose Wrap off for a sequence in reading order. Dispatch image:seek on the mount point with detail { x } from 0 to 1. The accordion interpolates continuously between panels. Send null to return to the selected first panel.
- Optional for repeated static images, supply a resolveImage(src) callback at mount. Return a ready image element or a prepared canvas with src, naturalWidth and naturalHeight. Return undefined for a normal image load. Keep the function out of JSON.

## What to preserve

Four photographs share a single image column. The upper views shrink into narrow horizontal strips while a lower image is exposed at much greater height. Each strip retains a recognizable portion of its subject. The remaining strips can close again together.

## Implementation

Allocate a minimum height to each image aperture. Distribute the remaining space among the focal entry and its neighbors using normalized distance from the active position. Set each photo at its final expanded size and change only its clip and center offset. Give every image a separate focal coordinate to hold its most recognizable detail inside the narrow slit. Bind the continuous position to wheel progress or direct selection and provide a complete expanded view on demand.

## Brand and content controls

Accept image sources, captions, focal positions, order, open count, maximum expanded ratio, resting slit height, shared spacing, active index and easing.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Unfold narrow bands of a geological survey into large photographs of the corresponding outcrops, keeping the key strata visible at rest.

## Acceptance check

Test the first and last image, interrupted motion and a single-item set. Keep tab focus visible, contrast stable and the mobile resting height large enough for a tap.

## Reference

[Atoll Digital](https://atolldigital.com/) · [Awwwards](https://www.awwwards.com/sites/atoll-digital-1) · Site of the Day · Mar 24, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Umweg · Trageweisen

Show how the same sling sits across the back and in front.

Set a separate focal point for each landscape and portrait image. Reserve the strip for the other view.

Change the caption and color with the active image. Leave the choice alone once the visitor takes control.

### mitgriff · Griff und Deckel

Four material details trade space on a common strip. A quiet condensed crop anticipates the adjacent view.

Supply macro photographs with stable landmarks. Set the center of each point of interest, then use controls false and wrap false. Send a normalized image:seek. Select the corresponding caption by rounding the same fraction across the items.

Avoid hiding the current landmark at the narrowest crop. Show the complete list of captions in the static edition.

### Drehwerk · Schnittfolge

Die laufende Einstellung öffnet sich im Bildstreifen. Ein Druck auf ein beliebiges Bild startet den Film genau an diesem Schnitt.

Lies die Medienzeit des gezeigten Bildes aus. Die acht Startbilder sind 0, 36, 60, 90, 108, 138, 186 und 204 bei 24 Bildern pro Sekunde. Berechne die Höhe jeder Taste aus derselben Verteilung wie die Öffnung im Streifen.

Jede geschlossene Zeile bleibt mindestens 44 Pixel hoch. Lass den Ton aus, bis jemand ihn einschaltet. Beim Verlassen des Films hält die Wiedergabe an.

### Monet · Across the field

Summer and autumn meet along a horizontal seam. The smaller stack shifts to the left in the second view.

Use the same summer reproduction as the first frame and align the painted ground in the second. Set the gutter to one CSS pixel. Disable the image captions when the reading and the links sit directly beneath the pair.

With two pictures, drive image:seek from x 0 to 0.5. Both paintings then take the same height. On phones the two open slits become full reproductions above the same reading. Show both full images directly if motion is reduced.

### Webb-Atlas · Ringnebel

Zwei deckungsgleiche Bilder des Ringnebels. Eine wandernde Öffnung zeigt dieselbe Position erst mit MIRI, dann mit NIRCam. Der Kameraschalter kehrt die Bewegung um.

Set items to two equally framed photographs with matching proportions. Bind the instruments to the same selection. Use strip, gutter, duration and spread to move the edge. Tune the start with first.

A controlled wipe compares the same position in two exposures instead of fading the subject out.

### Dorothea Lange · Gesten

Two groups of four photographic details open around a hand, a face or a suitcase. Activating a detail opens that point on the source photograph.

Prepare each viewing crop from the full scan using the normalized point and magnification in views. Give the items names and centred x and y. Match strip, spread and gutter to the native button rows. Set controls and caption off and send image:seek with x. Keep the arrow keys in document order.

Return to eight details across the report with a direct route to their full archive records.

### Night Walk Lab · Bahnsteig

The station opens between the trains on either side. Look closer brings the waiting passenger into the light.

Set items to express, tracks and the subway at rest. Choose first 2, strip 0.043, gutter 4 and wrap false. Send image:seek with x moving from 0.12 to 0.5 to 0.88 during ordinary page travel. Hold the center on selection and magnify the photograph around the passenger’s position.

Connect the platform to the preceding window, then let the visitor make out the figure at the far end of the light.
