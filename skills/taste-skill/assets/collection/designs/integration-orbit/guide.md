---
name: integration-orbit
description: "Place an editable set of integration icons on a shared circular track around a central product mark."
---

# Integration orbit

Define the central actor and the supported integrations with genuine image assets. A ring implies peers. If order or dependency matters, use a routed diagram instead.

## Construction

Use the smaller available dimension to determine the outer radius, minus half the largest mark and a margin. For n items distribute their angles by 2π/n from a chosen phase. Set an upper bound on tile diameter from the chord 2r·sin(π/n) with a breathing margin. Translate each item around the origin and counter-rotate the mark so the artwork remains upright. Center the product independently. Preserve angular order through resize.

## Adapt to the project

Change center, items, names, source images, diameter, phase, speed, opacity, desaturation, iconSize and centerSize. Lift contrast on the active item without shifting the geometry. If the set is dense, split related products into separate instances or keep a smaller curated group.

## Example

A publishing product might connect six storage and editorial services around its approved application icon. Start the most-used service at twelve o’clock and keep it static while the user is choosing an integration.

## Check

Verify three and twelve items and an asymmetric wide mark. Pause on interaction, honor focus and reduced motion and provide a text list if the integrations convey information. Empty or failed images should never break angle calculations.

## Reference

Eight muted integration marks encircle a sharply resolved central symbol.

[Cursor](https://cursor.com/) · [Selected source](https://mobbin.com/sites/sections/d613ce5e-2e2e-400c-8f78-5afa790cec80)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Relay · Icon-Kreis

Twelve working sample icons orbit the chosen artwork. Every sample and locally opened image supplies the same center, tests and PNGs.

Set center and items from the sample rasters. Set diameter to .79, iconSize to .155 and centerSize to .436. Keep opacity 1 and desaturate 0. Tune phase and speed before adjusting the perspective in identity.css. Map onSelect to the sample key and handle a null value as the current center.

Let visitors see a finished result and try a different idea before opening a file.
