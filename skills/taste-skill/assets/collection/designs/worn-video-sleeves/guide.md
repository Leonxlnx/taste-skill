---
name: worn-video-sleeves
description: "Build an independent gallery using worn video sleeves. Wrap each original poster around a slim box about one fifteenth as thick as it is tall."
---

# Worn video sleeves

## Use the working template

Nine imaginary film editions use a common jacket grid. The front covers include separately lit spines, worn corners and long, hairline scratches.

Select a tape or drag the shelf to turn its cover forward. Set arc depth, spotlight, spacing, wear and cover ratio. An optional sleeve file overrides each jacket.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an unmarked still in src. Supplying sleeve switches off the template typography for that item. Keep the title in name for navigation.
- The wear map is stable across frames. Seed reshuffles the worn edges. Reduce edgeWear toward zero for a fresh print run.

## What to preserve

A fan of deep black video cases curves across a dim field. The selected case turns forward and brightens. Frayed white corners, scratches and a narrow spine give the cover art the appearance of an old rental.

## Implementation

Wrap each original poster around a slim box about one fifteenth as thick as it is tall. Generate wear by thresholding noise against distance to the edges. Reserve the strongest exposed paper patches for the corners, then add a few long thin diagonal scratches. Arrange cases along a shallow convex arc. Rotate their long axes with the tangent, bring the active one forward and decrease the light on its neighbors. Apply a slight vignette to the whole assembly.

## Brand and content controls

Expose cover and spine artwork, wear seed, arc radius, spacing and spotlight width. Give covers a shared imprint while varying the dominant ink.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Browse a skate collective’s season films in weathered silver and maroon jackets.

## Acceptance check

Keep the entire selected sleeve visible at phone width. Support keyboard stepping and a motionless selected state.

## Reference

[Arc's Portfolio](https://www.arcmarumo.com/) · [Awwwards](https://www.awwwards.com/sites/arcs-portfolio) · [Recording](https://www.awwwards.com/inspiration/vhs-tape-slider-arcs-portfolio) · Site of the Day · Nov 29, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
