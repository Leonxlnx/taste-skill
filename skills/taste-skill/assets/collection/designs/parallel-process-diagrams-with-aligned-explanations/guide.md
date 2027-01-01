---
name: parallel-process-diagrams-with-aligned-explanations
description: "Build an independent data using parallel process diagrams with aligned explanations. Represent each sequence as stages containing an explanation, a grouped set of nodes and outgoing links."
---

# Parallel process diagrams with aligned explanations

## Use the working template

Three fieldwork sequences use the same height for matching actions. Forks share a node track, and a return path takes the outside lane to keep the notes clear.

Supply up to three flows, six ranks and three icons per rank. Change the density, entry color, corner shape, strokes and the speed of the moving trace.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Give each step a brief note and an items array of image sources. Set from and backTo to one-based ranks for a feedback loop, or leave both at zero for a straight chain.
- On a narrow screen, notes move beneath their icons to keep equivalent rows aligned.

## What to preserve

Three miniature process diagrams share a top edge and one pale entry color. The middle diagram fans out into several choices before a decision. A thin line on the right loops an outcome back to an earlier node. Explanations sit beside the matching nodes.

## Implementation

Represent each sequence as stages containing an explanation, a grouped set of nodes and outgoing links. Assign one vertical rank per stage. Size ranks from the taller of the sentence and the drawing, then align corresponding ranks across sequences. Stack branch children within their own lane. Reserve an outside column for feedback arcs that skip ranks. Keep node glyphs from the same visual family.

## Brand and content controls

Provide sequence names, labels, node icons, edges, response groups, entry accent, corner radius, gaps, line weight and typography. Make comparisons work as one, two or three columns.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

Compare three approaches to editing a photograph, including a contact print, peer review and a proof returned for correction.

## Acceptance check

Check every line reaches the intended node and branching paths remain distinct at high zoom. Provide an accessible text version with the same decisions.

## Reference

[OpenAI](https://openai.com/index/chatgpt/) · [Mobbin](https://mobbin.com/sites/sections/688ad284-2726-4fad-a282-8481d04806c2)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
