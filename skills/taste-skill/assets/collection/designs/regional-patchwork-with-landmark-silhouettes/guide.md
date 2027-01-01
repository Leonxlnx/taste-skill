---
name: regional-patchwork-with-landmark-silhouettes
description: "Build an independent artwork using regional patchwork with landmark silhouettes. Simplify a shared topology before splitting into region paths so a common border always has identical vertices."
---

# Regional patchwork with landmark silhouettes

## Use the working template

A flat-color map of Sicily pairs invented touring areas with a salt windmill, a columned temple, Mount Etna and a citrus tree. The coastline comes from Natural Earth. The boundaries are illustrative.

Hover or tap a district, or step through the towns with the arrow keys. Replace the town centers, silhouette artwork and colors. Adjacent patches recalculate as the list changes.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Enter town points and landmark positions as fractions of the coastline box. A replacement coastline accepts a JSON array of normalized point pairs. Match the aspect control to the physical width divided by height.
- The built-in silhouettes are windmill, temple, volcano, orange, boat and tuna. Upload a transparent local mark in any row to take its place.
- Use four distinct land colors and a dark label color. Each landmark is drawn in front of the boundary, with the selected place name in front of both.

## What to preserve

Neighboring regions alternate between warm flat fills. Small local symbols extend past their boundaries, with a second scale of clouds, waves and other features set into the open space.

## Implementation

Simplify a shared topology before splitting into region paths so a common border always has identical vertices. Assign adjacent regions different tones by walking the adjacency graph. Fit landmarks by anchor and projected bounds, preserving a consistent visual weight. Put pointer or keyboard highlights behind the landmark layer and a single text label above it.

## Brand and content controls

Supply a region file, names, a symbol set belonging to the organization, regional colors and one structural accent. Distinguish highlighted regions with a boundary as well as color.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Make a bakery delivery map using local grain crops and mills over ochre and rust counties.

## Acceptance check

Check tiny regions, isolated islands and shared edges at 200 percent zoom. Make every service area available in an accompanying list.

## Reference

[Maxima Therapy](https://maximatherapy.com/) · [Awwwards](https://www.awwwards.com/sites/maxima-therapy) · [Recording](https://www.awwwards.com/inspiration/illustrated-map-maxima-therapy) · Site of the Day · Apr 7, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
