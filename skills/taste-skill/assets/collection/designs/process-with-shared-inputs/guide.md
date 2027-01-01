---
name: process-with-shared-inputs
description: "Build an independent data using process with shared inputs. Arrange stages as equal-height outlines with an icon and brief name in each."
---

# Process with shared inputs

## Use the working template

A shared source line feeds four stages through measured tap points under each mark. The flow turns vertically on phones, with the input label above its branch rail.

Add, remove or reorder the stages. Set the shared source and direction, change the routing, glyphs, connector corners and line weight.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use reverse to invert the process order while keeping the shared input connected. Use a short name per stage.
- Use Fields to draw connections from words in the input name to a series of fields. Use exact phrases in the same order and separate the role labels with |. Icons are optional in this view.
- To connect real HTML instead, set layout to Fields, use your own native text, then dispatch flow:layout on the wrapper with a detail object. Supply routes as pairs of normalized [x,y] start and end points. Send just progress from 0 to 1 to draw the lines. Send null to return to the standalone artwork.

## What to preserve

Four outlined process stages are joined by short rightward arrows. A second route runs below them, branching upward into each stage beneath its icon. Rounded elbows and small arrowheads distinguish shared inputs from direct handoffs.

## Implementation

Arrange stages as equal-height outlines with an icon and brief name in each. Leave enough interstage space for an arrow with breathing room on both ends. Measure the icon centers after text layout. Place a fine common line about one stage height below the row, extending to the final icon. Draw a rising branch at each measured center with a small quarter-circle corner. Terminate arrowheads just short of the stage borders.

## Brand and content controls

Expose stage records, common input, connection direction, corner radius and line weight. Extend the common route toward the source graphic.

Derive the geometry from actual records. Provide an accessible text equivalent with units. Treat missing data and measured zero as distinct cases.

## Example adaptation

An exhibition planner shows proposal, design, fabrication and opening above one shared accessibility brief.

## Acceptance check

For narrow columns turn the flow vertical and run the common line down one side. Make the two relationship types explicit in accompanying text.

## Reference

[Linear](https://linear.app/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Grok · Three fields

Lines connect each word group to the related column in a live list of tasks.

In Fields mode, place an exact phrase from the input into each stage name. Use roles separated by | for column headings. Put them in the same order as the sentence.

In a layout, emit flow:layout with an array of start and end points measured from the real DOM columns. Set progress to 1 for the complete still. At a breakpoint remeasure the ports after loading the font.
