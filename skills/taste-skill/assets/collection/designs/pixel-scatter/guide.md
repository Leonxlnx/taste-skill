---
name: pixel-scatter
description: "Scatter a sparse family of aligned pixels around an editable, empty content region."
---

# Scattered pixels

Measure the foreground that must remain clear. Use that region as an exclusion mask. Choose a grid size in relation to the smallest typographic feature so a solitary block reads as part of the brand.

## Construction

Compute cell size from the short artboard edge. Seed a repeatable random generator, pick an offset once, and place proposed single or double cells on that lattice. Test the full bounding box of a pair against the quiet region. Give prior cells a half-pitch breathing margin. Put a cap on retries and omit excess points when space runs out. Use the same coordinates throughout the animation.

## Adapt to the project

Expose clearWidth, clearHeight, density, pairs, scale, colors, opacity, paper, seed and speed. Mix brand hues toward the surface until they remain peripheral to the text. If a graphic carries a functional meaning, move it out of the random background layer.

## Example

For a status report, reserve a central rectangle occupying 62% of the width and 54% of the height. Place eight to twelve small, cool-tinted cells around it. Vary only the seed across sibling reports.

## Check

Check 320 px, square, tall and ultrawide hosts. Test nearly full quiet regions for bounded work. The initial result should be a complete still. Opacity variation must not cause flashing or move a block through text.

## Reference

A handful of pale squares sit at the margins with an open center.

[Mistral AI](https://mistral.ai/) · [Selected source](https://mobbin.com/sites/sections/2700dd03-572d-4228-bb9c-bc88e5130d11)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Voxtral · Lumières

A few squares of station light sit beyond the edges of a widescreen subtitle frame.

Use the longest caption to define the clear centre. Start with loose clusters of two, then reduce their count at phone width.

Keep bright squares out of the picture and behind the controls. The effect belongs to the margin, so the palette can be quieter than the typography.
