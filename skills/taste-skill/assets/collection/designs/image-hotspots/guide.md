---
name: image-hotspots
description: "Build an image with selectable hotspots, a magnified detail and short notes for product, editorial or instructional use."
---

# Image hotspots

## Use the working template

A detail lens follows points on a single image. A separate close-up, a label and the full object stay in view together. The same coordinates work on a catalog cutout or a rectangular photograph.

Choose a point with the pointer, tap or arrow keys. The magnified area moves across the original image, keeping the feature in context. On phones the close-up moves below the image.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an image large enough to hold a close-up. For a photograph set shadow to zero. The image is never stretched.
- Each note uses x and y between zero and one, measured on the original image. For example, 0.25 and 0.5 mark the left quarter at mid-height. Use zoom to change the close-up for just that point.
- Use one to twelve short labels. Space points apart on the phone view. The arrow controls reach every point even when two are very close together.
- The selected index starts at zero. Listen for a detailchange event on the host for the index, name and current location.

## What to preserve

Keep the identity of the complete object visible while a reader inspects one feature. In Alethia's winning site the main subject floats amid smaller pieces and stays behind the labels. Here a single detail detached from the image has its own reading space. The isolated commercial product and open room around its controls come from [Square's device gallery](https://mobbin.com/sites/sections/a8569e5d-3de7-486d-8963-073da3faf341).

## Implementation

Use one unmodified, licensed image. Fit it to a measured rectangle. Position each anchor with the same scale and offset as that rectangle. Crop the image a second time at the selected coordinate. Use one thin line as a guide to that crop and move the explanation below the picture on compact screens.

## Brand and content controls

Replace the subject first. Write one specific observation per point that helps decide between products or explains an otherwise easy-to-miss detail. Name each part directly. Keep each description short enough to read in two or three lines. Pick a line color that crosses the subject and still shows on the surround.

## Example adaptation

An archive can explain the maker's seal, an unusual glaze and a repair in one photograph of a plate. A product guide can locate controls without requiring several close-up photos. Use a straight-edged lens for blueprints and a circular one for small physical details.

## Acceptance check

Compare the chosen area against the uncropped image at all breakpoints. Check first and last points by keyboard and touch, zoomed text, a reduced-motion setting and a single note. Confirm that the description does not cover the feature it explains and survives a second subject or aspect ratio.

## Reference

[Alethia](https://www.alethia.earth/) · [Awwwards](https://www.awwwards.com/sites/alethia) · [Recording](https://www.awwwards.com/inspiration/hero-alethia) · Site of the Day · Aug 5, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Doubletake · Frontblende

Move one lens and its leader across six physical controls. The selected location updates a nearby destination on the same instrument.

Map the measured x and y positions on the 1920 × 1282 front exposure to relative coordinates. Give each note a name, detail and zoom. Use lensScale 1.05, markerSize 1.3, duration 465 and showLine. On detailchange update the nearby anchor and the phone caption. Preserve the roving focus and the list fallback.

Find the TV, tuning wheel, sound controls, cassette, speaker grille or microphone and jump to the related listening or picture control.

### Lucky Dip · Verbindung

Four points magnify the screw collar, split ring, cable links and enamel of one rendered assembly.

Use variation 2. Keep the notes and join.webp together. If the picture changes, measure x and y as fractions of the uncropped image and adjust each zoom. Set lensScale, markerSize, lineWidth, paper, ink and labelSize for the available space.

Explain why the little ring lets the pendant move independently.

### Klickzoo · Verbindung

Two actual studs or joints in each macro photograph are linked to a movable magnifier. Both dots and accessible controls bring the correct part into the lens.

Set each note at a measured joint in the original photograph. Set its zoom to include both layers. The first and last crops must remain visible after the lens moves to the other side on a phone.

The two anchor points explain why a long projecting piece stays attached. The magnifier has discrete stops that also work without dragging.

### Webb-Atlas · Drei Details

Drei markierte Stellen führen vom heißen Gas bis zum äußeren Bogen des Ringnebels. Die Vergrößerung behält beim Kamerawechsel die Position.

Set each notes entry with name, detail, x, y and zoom. Measure locations on the unscaled photograph. Use lensScale, markerSize, showLine and duration for the link to the caption. Preserve the active index when switching the image.

Guide visitors to specific visible features of the ring and give the same view to keyboard and touch.

### Anschlag · Werkdetails

Two annotated positions on the selected scan provide a close view of the drawing and of the lettering.

Set image and supply two notes with name, detail, normalized x and y, and zoom. Set first to zero. Edit scale, lensScale, lensCorner, markerSize, lineWidth, labelSize and duration. Match dotColor, paper and accent to the other room labels.

Locate one design decision on the full print and inspect it without losing its position.

### Stride · Über der Bowl

The complete cover shot stays next to a moving close-up of the deck, the spectators and the reflected sky.

Set notes with name, detail, normalized x and y, and zoom. Adjust lensCorner, lensScale, labelSize, markerSize, lineWidth, ink and duration. Mount each point on the untrimmed source. Release the scroll cue on pointer or keyboard input and localize the step names.

See the scale of the jump in three distinct planes of one picture.

### Painted Dish Archive · Tulpendetails

Follow a tulip and a second detail on each of four works. The current point opens in the full museum photograph.

Set image to the circular crop from registered in projection.mjs. Use notes with name, detail, x, y and zoom. Convert each source point to coordinates within that crop in studies.mjs. Adjust lensScale, lensCorner, markerSize, lineWidth, dotColor and duration. Read detailchange to keep the original photograph aligned.

Help visitors distinguish the ornament on the rim from related shapes among the stems.
