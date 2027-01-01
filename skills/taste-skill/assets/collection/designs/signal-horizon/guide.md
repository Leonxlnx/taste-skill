---
name: signal-horizon
description: "Build a curved, textured boundary with variable stations and rounded signal lines converging on a common trunk."
---

# Orbital horizon

The essential element is a set of signals entering a shared route. Choose the surface from the brand’s subject, such as a coastline, a folded metal edge or a macro material sample. The moving craft is optional. Give every station a stable name, a normalized position along the arc and an inward offset.

## Construction

Define the horizon in host coordinates with span, height and curvature. Evaluate its slope to find a unit tangent and normal at each station. Project the texture more tightly near the edge. Combine low-amplitude grain with a highlight that decays as distance from the edge increases. Keep the bright rim a few physical pixels wide. Sample the texture once per resize or asset replacement.

Sort stations along the horizon. For each, route a short lead down from its marker, a tangent quarter-turn, a horizontal segment at its assigned level and another turn into the common stem. Limit bend radius to half of both adjacent clearances. Recompute the track levels from station count, leaving an exit below the final join. Parameterize travel by cumulative segment length so points maintain the same speed around bends.

## Adapt the controls

Use the editable station list to change the number of branches. Expose surface texture, relief, grain, contrast, line weight, pulse length and speed. Replace the small orbital object with a supplied mark or omit it with craftScale zero when appropriate. Keep its silhouette out of the tracks.

## Trial and checks

For a coastal monitoring graphic, use an aerial texture, four stations placed at 13%, 31%, 55% and 74% of the arc, ivory signals and one amber selected path. Recheck a two-station variant and a very short banner. Ensure tap and keyboard selection isolate the correct path, Escape clears it, reduced motion leaves every connection readable and the route always meets the stem.

## Reference

[GitHub](https://github.com/) · [Mobbin capture](https://mobbin.com/sites/sections/1e1ef8d3-3cc1-4fad-ac31-b5647467d115)

A bright sloping rim separates a textured planet from a dark sky. Thin lines from two points bend and meet on a vertical path beneath the horizon. An icy surface and a new three-dimensional solar orbiter frame three amber branches. The beacons can be isolated and light pulses travel into their shared trunk.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Kelp Forest Stations

The club logs sightings from four survey stations along a kelp forest.

Kelp fronds catch the light above the green edge of the survey area. Four coral paths turn gold as they merge into a single line on navy.

Choose an underwater photograph with light behind the plants. Space the four stations at least a fifth of the arc apart, working from shore to reef. Leave craftScale at zero to give the long return paths room.

### Station at Dusk

Three camera positions frame the railway skyline at blue hour.

The station roof and wires stand out against a periwinkle sky. The club camera’s lemon yellow traces three sightlines, each crossing the last strip of daylight.

Choose a photograph with a clear silhouette against bright sky in the upper half. Place the first stop near 18 percent of the arc and the last near 86 percent. Set the middle inset to 0.18 to keep that marker close to the rails.
