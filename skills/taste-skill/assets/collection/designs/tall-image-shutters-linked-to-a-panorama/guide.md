---
name: tall-image-shutters-linked-to-a-panorama
description: "Build an independent gallery using tall image shutters linked to a panorama. Maintain a focal coordinate for every photograph."
---

# Tall image shutters linked to a panorama

## Use the working template

An alpine panorama uses six movable vertical apertures. The open view retains a separate focal point from the full-width rendition behind it.

Click a shutter, use arrows or drag across the set. Adjust overall width and height, expanded share, shading, gutters and the two focal points per image.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use x and y to compose the strip, center and horizon for the backdrop. All four run from zero to one.
- This view preserves the subject during the transition by clipping a fully expanded crop. Do not animate the scale of that crop.
- Dispatch shutters:seek with a zero-based detail.index to select a photograph. A shutters:change event reports the new index across key, pointer and script input.

## What to preserve

Six narrow upright landscape photographs lie over a wide mountain view. The open strip is visibly wider and its image matches the background. The other strips keep a recognizable vertical slice of their subjects.

## Implementation

Maintain a focal coordinate for every photograph. Distribute the horizontal space among closed shutters and one expanded view, tying expansion to a single continuous selection index. For each shutter, fill its expanded dimensions first and animate the clipping boundary and focal offset. Use a second rendition of the selected image on the full background with an independent focal coordinate. Crossfade between at most two decoded backgrounds and never let a late load override the current selection.

## Brand and content controls

Accept shutter images and matching panoramas, crops, labels, closed width, expanded width, gap, dimming, alignment, selection and optional travel time.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Compare vertical close-ups of six different tree barks against the wide forest scene where each was photographed.

## Acceptance check

Check rapid reversals, portrait screens and missing panoramas. Provide direct selection, visible focus, full descriptive labels and a stable reduced-motion state.

## Reference

[Google Arts & Culture](https://artsandculture.google.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Saum · Vier Formen

Zwischen den drei schmalen Bildausschnitten öffnet sich die gewählte Form. Name, Durchmesser und Höhe folgen dem Bild.

Gib jedem Stück ein eigenes Foto vor demselben Hintergrund. Lege den Fokus auf die Mitte der Form und halte im breiten Ausschnitt die ganze Silhouette sichtbar.

Öffne die Ansichten beim Scrollen der Reihe nach. Nach einer direkten Wahl per Bild oder Namen behält diese den Vorrang.

### Falcon 9 · Zweite Landung

Four tall views retain one vertical axis through approach, flare and touchdown.

Match each shutter’s centre to the craft. The selected frame shares its sky with the surround. Send shutters:seek with a zero-based index as each view crosses the viewport.

The landing is legible even when the column narrows to just the centre of the vehicle.

### Sucher · Drei Aufnahmen

Three shutters open over a train, neon signs and a pedestrian crossing. Each picture leads to a different property of the exposure.

Keep all options visible. Report shutters:change in an external list of anchors. Stop driving from the scroll track once someone selects a picture or focuses a link.

Preview each lesson with the subject it examines. One tap on the lesson title jumps to the example.

### Dessau · Glasfassade

Four vertical views of the school open one at a time like bays in its glass wall.

Order items by src and name. Set x and y for each shutter crop and center and horizon for its background. Set width, height, openShare, gutter, radius and closedShade. Keep showType off where the caption is external. Send shutters:seek and read shutters:change.

Leave the adjoining elevations visible while the visitor chooses a detail or opens its original.

### Fern · Vier Orte

Choose a place by opening its shutter. The same choice moves the photograph, the mix, daylight and the saved record.

Supply an array of landscape items with name, src, x and y. Fit openShare and gutter around faces or landmarks. A one-based first sets the starting panel. Handle shutters:change with detail.index and send shutters:seek with the matching zero-based index from a text alternative.

Choose a listening scene from its photograph. Change the mix, local credit and daylight in one action.

### Anschlag · Motive

Five openings show an example from the whole collection and each of the four themes. Choosing one changes the works available for hanging.

Set items to five representative prints with name, src, x, y, center and horizon. Adjust openShare, width, height, gutter, radius, closedShade, swipe and duration. Turn off showType and pair shutters:change with shutters:seek for the matching text buttons.

Filter the complete list by subject and hang the desired print in an actual slot.

### Foldback · Fünf Versionen

Five real grades of one BMX image open in a row of vertical shutters. Opening a version also selects it on the proof rail.

Set items to JPEG previews generated by render for the chosen rider. Set x on each item to the wheel or helmet. Use width and height 1, radius 0 and showType false. Tune openShare, gutter, duration, closedShade and swipe. Match shutters:seek and shutters:change with the selected revision.

See the available treatments before choosing a file to restore.
