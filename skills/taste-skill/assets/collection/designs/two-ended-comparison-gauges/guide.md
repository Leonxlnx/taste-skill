---
name: two-ended-comparison-gauges
description: "Build an independent data using two-ended comparison gauges. Draw each semicircle as a thick annular band with flat radial ends."
---

# Two-ended comparison gauges

## Use the working template

The dual gauges now wrap an orchard sample. Each halo shows two independent shares and an unallocated span. Overlapping values move to their own tracks.

Upload one photo per category. Set cohort labels and shares, the fill treatment, arc width, image size and preferred column count.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Set percentages as 0–100. Values above 100 in a pair push the second cohort into a separate lane.

## What to preserve

Four semicircles compare responses from two age groups. Dotted blue arcs start on the left and bright green ones on the right, with an unfilled span between them. Small cutout faces occupy the hollow centers above the response labels.

## Implementation

Draw each semicircle as a thick annular band with flat radial ends. For each percentage, sweep from its endpoint toward the other by 180° times its fraction. Clip a contrasting dot pattern inside one series. Place the two direct values above the outside shoulders and keep the category image inside the inner radius. If values sum above 100%, separate the series onto adjacent tracks to prevent occlusion.

## Brand and content controls

Provide two independently labeled cohorts, percentages, category artwork and pattern pitch. State what each percentage measures.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Compare commuter and weekend trail use by activity with a helmet or boot inside each gauge.

## Acceptance check

Verify the arc endpoints numerically, retain both units on mobile and provide the figures in a table.

## Reference

[Vogue Business and Archrival](https://www.vogue.com/article/gen-z-broke-the-marketing-funnel-part-ii-what-now) · [Awwwards](https://www.awwwards.com/sites/vogue-business-archrival) · [Recording](https://www.awwwards.com/inspiration/data-visualisation-vogue-gen-z-report) · Site of the Day · Jan 4, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
