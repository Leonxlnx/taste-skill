---
name: pixel-routes
description: "Build a pixel-routed hub with changeable input and output banks for systems, integrations or process explanations."
---

# Pixel connections

List what moves through the system, the central operation, and each upstream and downstream participant. Use one supplied icon per actor and a recognizable central object. Allow a user to recognize relationships before activating a route. The input and output counts can differ.

## Construction

Fit a central square to about one quarter of the long axis. Place endpoint i at lane i/(n−1) − 0.5, or zero when n = 1. Use a tighter span for slots on the hub and a wider span for the banks. Route each path as four vertices from port to elbow, across to the lane, and on to the endpoint rail. Keep the lanes in the same order as the slots. Offset adjacent elbows by a proportion of the free run. For tall screens transpose the long and short coordinates before positioning the DOM controls.

Rasterize the supplied focal asset once to a small offscreen grid. Upscale with nearest-neighbor sampling and align rules to the new cell boundaries. Draw the moving pulse by accumulated segment length so it crosses the corners at a constant speed. Change direction for inbound lanes.

## Adapt to the project

Edit inputs and outputs as arrays of title, src, color and preserveColor. Each item contributes exactly one route. The supplied variant supports up to seven on each side. Set bankSpacing, hubPortSpread, elbow, stagger, lineWeight, dash and endpointSize together. Give round or multicolor brand marks enough clear area. Use preserveColor for approved multicolor assets. Keep the hub label in the brand's actual UI or mono family.

## Example

In a field-monitoring project, route three sensor inputs into a simple pixel rendering of the station. Export two paths to an archive and an alarm. Increase the port spread to 0.6, make routes solid with dash 0 and use an amber square for alarm events only.

## Check

Check a single endpoint, uneven 2 + 5 banks and the maximum. Keep the center label out of the tracks, especially after transposing. Focus and touch should isolate a path, Escape should clear it. With reduced motion all routes stay visible. A real destination needs a text alternative and a keyboard action.

## Reference

Six stepped paths meet a gridded image in the original illustration.

[Mistral AI](https://mistral.ai/) · [Selected source](https://mobbin.com/sites/sections/6c4be0ca-2175-4005-8cd7-a31bb99effc9)

## Keep the caption in the brand

Pass the host family and numeric `fontWeight` to match the surrounding labels. Test the longest endpoint name at phone width. Put its full text in the host if the route has too little space. A package or actor should have a single meaning across the hub and the page.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Pip Harvest Forecast

A citrus grower turns field readings into a yield estimate and a picking map.

Three warm tiles collect daylight, grove photography and rain data. Green tiles identify the forecast and the picking map. Solid lines and a small orange pulse make the two directions legible on a pale field.

Choose a branch on a transparent ground with clear space between the fruit and leaves. Set resolution near 40 cells to hold that separation. Name the two outputs for items crews actually receive, then check every caption at 390 pixels.

### Kiln Web Studio

Kiln shows how its web team uses Vite to develop, package and preview client sites.

Four project technologies feed the Vite build at Kiln. The bolt gives the grid a strong silhouette and supplies the yellow for the moving signals. Purple tiles with white pixel symbols separate the three outputs from the full-colour tools.

Keep preserveColor on for each new tool and check its mark against the indigo tile. Choose a square transparent hub image with a silhouette that survives a 27-cell grid. Keep the elbow near 0.14 so the first turn clears the four staggered inputs.

### Relay · Pixelprobe

Six actual-size views select a 16, 32 or 48 pixel raster on a light or dark surface. The center magnifies the exact PNG.

Give each input and output the raster at its own size with preserveColor enabled. Set image, resolution, panel and label to the current choice. Use scale, bankSpacing, endpointSize, stagger, signal and grid to keep the six endpoints clear. In site.mjs keep the endpoint image dimensions exact.

A magnified preview needs an honest comparison with the actual favicon size.

### Stackprint · Paketkarte

Pick a branch to read an actual declaration and its version next to the framework or first package in the project.

Set image, label, panel and resolution for the center. Divide up to eight distinct packages between inputs and outputs, each with a title and src. Set scale, bankSpacing, endpointSize, stagger, elbow, line, signal and speed. Resolve all versions for the chosen title in onSelect. Keep empty banks empty for a one-package project.

Find the named packages included in the poster and see where a version was declared.

### sprung · Vorlagen

Three real destinations and three print formats meet at a pixel frog. The two selected endpoints define one possible print.

Use distinct bank colors and give all six icons an accessible name and a printed caption. In portrait, move the names to the outside of each bank.

Keep a selection per bank with the component callback. Show the complete address before confirming. Allow the last personal URL to be restored after viewing an example.

### Voxtral · Correspondances

Audio, speaker and clock join in the middle and separate into three types of file.

Replace both ordered lists, the centre symbol and their labels. Choose a square pixel grid and vary the colours against each tile. Align the first and last branches across the shared centre.

The diagram explains the three separate file actions. On a working page leave the branches passive. Keep links, focus states and download names in the document outside the illustration.
