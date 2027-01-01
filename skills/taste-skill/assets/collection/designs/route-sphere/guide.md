---
name: route-sphere
description: "Build a draggable, luminous geographic network with occluded flight arcs and an editable list of destinations."
---

# Globe with flight paths

Use longitude and latitude pairs that belong to the subject. Start by deduplicating airport or market IDs, then resolve each edge against those IDs. Discard unresolved edges and explain missing destinations in the conventional text list. Place the densest cluster just to the light side of center. A long route should cross the skyline.

## Construction

Read a north-up equirectangular mask once. Sample a Fibonacci lattice on the unit sphere using equally spaced heights and golden-angle azimuths. Keep points whose mask value means land. Rotate each vector by the view longitude, latitude and roll. Discard the back hemisphere and project the remaining points orthographically. Cache a camera-space terminator, soft atmosphere and narrow sunward rim separately so rotation never drags the illumination around the Earth.

For a pair of unit directions, compute the shortest great-circle interpolation using the angle between endpoints. Multiply each sample by 1 + lift × sin(πt). Handle coincident directions with a single marker. For near antipodes choose a stable perpendicular before interpolating. A point behind the center is visible when its projected radius exceeds the globe radius. Bisect changes in that test to place the stroke exactly at the limb. Animate a short light along visible segments only.

## Adapt the controls

Pass places and routes as two arrays. Give each route its own lift and brightness. Move the camera with longitude, latitude, roll and center, then select dot density, dot radius, light angle and route width for the actual display size. Use one bright warm accent against a darker, cooler atmosphere or reverse both hues. Reserve peak white for endpoints.

## Trial and checks

For a research network, use the actual partner locations, four principal hops at lift 0.18, secondary hops at 0.09, midnight violet seas and pale apricot lines. Test a route across the date line, one crossing the far rim and a missing partner. Support pointer drag, arrow rotation and pause. Respect reduced motion. Check that very dense dots still separate at phone scale.

## Reference

[GitHub](https://github.com/) · [Mobbin capture](https://mobbin.com/sites/sections/c28b4e25-f037-4f5e-8a7c-29ba3e40b5c5)

Fine arcs leave points on a dotted globe, rise above the bright rim and disappear behind its shaded face. A tilted Atlantic view uses a turquoise dawn and amber great-circle routes. The moving lights, drag rotation and pause control are additions.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Coastal Field Trips

Two illustrated trips set out from Darwin to visit the shores of the Indian and Pacific oceans.

Both circuits return to Darwin. Gold connects the Pacific stops, with a hop across the date line from Suva to Papeete. Coral follows the Indian Ocean trip.

Give each port a unique ID and copy it into both adjoining legs. Set bright to true for the gold circuit. For stops near the horizon, start with a lift of 0.05 and raise it until the arc clears the coast.

### Overnight Studio Relay

Seven studios pass an imagined late show westward while local producers send in recorded clips.

The pale circuit follows the show from Tokyo to Los Angeles and back across the Pacific. Amber marks the recording feeds, matching the light on the producer’s cue key.

Order the main studios from east to west and close the circuit with the last handoff. Set bright to false on each incoming recording. Drag the globe to check the Pacific links, then press Home to restore the opening view.

### Nebenzeit · Standorte

Draw routes from the city which owns the planning day. Choosing a new origin recalculates both the arcs and the day.

Keep the slot in UTC. Rebuild places from latitude and longitude and create one route per destination. Use the circular mean of longitudes to avoid centering the Atlantic when the team spans the date line.

Change one city, then change which city comes first. The route and meeting dates should agree.
