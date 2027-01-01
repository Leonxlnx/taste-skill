---
name: a-wide-moving-slit-opening-into-a-full-photograph
description: "Build an independent effect using a wide moving slit opening into a full photograph. Crop the image once at the final aspect ratio and animate only the bounds of a centered mask."
---

# A wide moving slit opening into a full photograph

## Use the working template

A thin crop of track curves toward a second athletics picture. The opening expands around a chosen horizon. A separate path is registered to stage coordinates and stays visible above and below the window.

Scrub to expand the slit, move vertically to place the horizon, edit the path knots or remove the route. Choose independent crops for the two pictures.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start with a wide landscape crop or an architectural rhythm. Align a strong horizontal landmark in each picture. Use a route that crosses it at least once.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.
- Rotate portrait is for a viewpoint from above, such as a flat lay or a court. It rotates only the rear photo by one quarter-turn on tall screens to keep both ends in frame. Leave this off for a photograph with a horizon or text that needs to be read.
- Use a taller slit to keep the first subject legible before the transition starts. A full opening of 1 turns the reveal into a lateral dissolve.
- When embedding beside a static image, keep the image and backImage URLs. Pass decoded HTMLImageElements as frontElement and backElement in the JavaScript mount call to reuse the original pixels at first paint. Leave these runtime references out of saved configurations.

## What to preserve

A narrow horizontal opening shows a strip of dunes, followed by a moving vehicle. The opening grows taller while a fine, jagged line crosses the dark foreground and the newly visible image.

## Implementation

Crop the image once at the final aspect ratio and animate only the bounds of a centered mask. Set an adjustable focus line through the subject. Start with a low slit that allows horizontal motion inside it. Align a second scene to that focus line before crossing to it, then separate the upper and lower masking edges. A supplied route can be drawn on a separate layer tied to the opening.

## Brand and content controls

Accept scene images, focus points, initial aperture height, direction, route samples, line width, foreground tint and duration. Provide a host-controlled progress value and a direct reveal.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Open a narrow strip of river water into a wide photograph of rowers with a thin map trace following their course.

## Acceptance check

Check both crops during a resize and skip the opening entirely under reduced motion. Leave the final subject visible without an animation trigger.

## Reference

[Ford M-Sport Raptor T1+](https://www.msport-raptor.com/) · [Awwwards](https://www.awwwards.com/sites/ford-m-sport-raptor-t1) · [Recording](https://www.awwwards.com/inspiration/website-intro-sequence-ford-m-sport-raptor-t1) · Site of the Day · Feb 22, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Pavé race day

Slide the edge of a forest photograph to reveal the road on race day.

Use a route that follows the tree line. Adjust each image's focal point independently.

Set speed to zero to leave the comparison under direct control. Make sure both scenes can be seen fully.

### Nordkai · Heimfahrt

The shoreline opens into a portrait on the return ferry. The join follows the line of the coast.

Supply a landscape and a closer subject in the same kind of light. Move the rear focal point to the person or object you want to reveal. Tune the path and the slit separately.

For a scroll transition, keep follow off and speed at zero. Send image:seek with x moving from zero to one as the photo enters the viewport. In reduced motion, show the portrait directly.

### Ofen Drei · Stone oven

Open the oven on a close view of the house loaf.

Keep the scores across the middle of the opening. The wider crop has room above the crust for the name and room at the foot for the offer.

Both images use the same loaf. Set the crop and the horizontal opening together. The site advances it once, while reduced motion shows the complete photograph.

### Satzball · At the net

A narrow opening in a close shot becomes a rally viewed from above.

Pair a tight view of a racket and a shot of the same colors on court. Mirror the center stripe in the path. Set Follow off and drive the slit with image:seek.

Keep the title and time outside the image surface. On small screens leave the ball in view as the player is cropped.

### Gegenzug · Vor Ort

Locate the red banner before entering the two performance spaces.

Use a single photograph of the actual festival identity on brick. Keep the aperture over the name before revealing both doors.

Open the picture on entry with image:seek. Keep trace off and apply only a short horizontal drift.

### Drehwerk · Sendersuche

Ein schmaler Spalt gibt erst die Rillen des Reglers und dann den roten Zeiger auf der UKW-Skala frei.

Richte beide Nahaufnahmen auf derselben Höhe aus. Weite den Schlitz entlang des Scrollwegs. Der Sprung zum Ton setzt beim ersten der neun Klicks an Bild 36 ein.

Die Änderung der Frequenz lässt sich auch lautlos verfolgen. Bei ruhiger Darstellung bleibt die ganze Senderskala offen.

### Monet · Snow at sunset

A narrow opening begins where the orange sky reaches the hill. The same image opens to reveal two overlapping stacks.

Load the same reproduction into both layers. Set the height of the slit close to a tenth of the image, turn off the path and the portrait rotation, and remove lateral drift.

Preserve the landscape proportions on a phone. Send image:seek with y near 0.26 and x from 0 to 1. The final still shows the whole painting. Link the colour study to this particular work.

### Wolken · Oberkanten

A narrow crop follows a rising cumulus into a second exposure showing a spreading anvil.

Set a wide slit and disable the route line. Choose compatible horizontal compositions, then use image:seek to open a second photograph as the reader moves from one contour to the next.

Two distinct photographs keep their labels below. They compare two cloud shapes. No elapsed time or storm movement is implied.

### Elfer · Kühlung

Pass from a rear view of the air-cooled 993 to a moving 996 over a single shared image area. Both shots keep their own focal points.

Provide two related shots in image and backImage. Set their separate focusX, focusY, rearX and rearY. Use slit and drift for the join. Keep trace off for a clean edge. Mirror the selected half of image:seek in the text and buttons.

Let the change from an air-cooled 993 to a water-cooled 996 occupy the same image space. Give both states a direct control.

### Lesbar · Einzug

Am Seitenende weitet sich der Leseschlitz von der Lesetaste bis zur eingelegten Materialliste.

Prepare the two photographs on the same axis. Match image and backImage using focusX, focusY, rearX and rearY. Keep slit small and trace off. Drive image:seek across the closing chapter.

Connect the machine to its next sheet and the file action at the foot of the page.

### Dessau · Außengang

A long opening follows the facade to the shared outdoor gallery in Törten.

Supply image, backImage, focusX, focusY, rearX and rearY. Set slit and drift, then edit route, lineWidth, trace and noise for the guide. Send image:seek with x and y from the host.

Use the horizontal circulation of the building to reveal the continuous walkway.

### Dorothea Lange · Brawley

One horizontal exposure opens along the U.S. 99. The aperture returns around the two people photographed in Brawley at the end of the report.

Use the same image and backImage, align focusY with rearY, leave trace off and set drift close to zero. Set slit for the first visible height and use image:seek with x for the opening and y for its position. Frame the hat, feet and dog at the shortest supported screen before adjusting the timing.

Connect the opening walk to the last portrait. Keep the report title outside the image and the complete frame one action away.

### Nazaré · Die Sicht vom Fels

An opening along the spectators’ sightline widens to reveal a breaking wave. The active photograph determines the full image and credit.

Set image and backImage. Place spectators with focusX and focusY, then align the incoming horizon using rearX and rearY. Set slit, drift and pointerY. Disable trace. Advance x via image:seek and update the underlying button at the change of view.

Give the eye a human reference point before explaining the separate measurement of the ride.

### Stride · Im Gegenlicht

A horizontal exposure opens around the gap between the shoes and the board. The orange printed pass gives way to the full-color photograph.

Register image and backImage on the same origin. Match rearX and focusX to the board. Set slit, lineWidth, route and colors. Send image:seek with a fixed y and a rising x based on the section entrance. Keep drift zero and the reduced exposure at one.

Guide the eye to the moment both feet clear the deck.

### Foldback · High Tide

A narrow band of water opens onto the surfer as the six positions of the folder appear below.

Set image and backImage from the same shoot, focusX and rearX at the breaking wave, slit and drift for the opening. Use trace false, follow false and speed 0. Pass image:seek an x value from the section entrance and y at the horizon. Keep the final image open in reduced motion.

Locate the missing frames in a second shoot before checking the backup.

### Tally Radio · Nachtfenster

An opening in the avenue widens from a close crop to two lanes of streetlights. The chime crosses the same field in stereo.

Use the same night photograph in frontElement and backElement. Set slit .19, zoom 1.32, rearZoom 1, focusX .39 and rearX .76. Send image:seek on entry with speed 0 and follow false. Keep the stereo position tied to the audible note.

Locate the left and right chimes and hear what changes when both channels play in the centre.

## In a page

Enable `registered` to fix the horizon as the opening grows. Check that the first, middle and last crops align. Disable the pointer pan if it competes with the reveal.
