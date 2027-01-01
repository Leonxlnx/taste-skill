---
name: process-handoffs
description: "Build an interactive timeline in which one line connects the stages and each result becomes the next input."
---

# Process handoffs

## Use the working template

A continuous line unwinds across a design sprint. Each numbered stop identifies one stage. The selected stop shows what enters that stage and what moves forward.

Select a stage or move along the drawing to follow the process. Use the arrow keys to visit adjacent steps. Home and End reach the first and last stops.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Give each stage a name, a time label, a short description and a concrete outcome. Each outcome is the next stage’s input. Set the first input separately.
- The line illustrates the sequence. Its shape and height are independent of time. Choose each stage’s trace and adjust its peak to fit the visual rhythm.
- Supply optional images for the initial input and each result. Keep the labels short enough for your smallest frame.

## What to preserve

Four adjacent red panels rise to different heights. A continuous drawing crosses the panel boundaries as a wave or circle. The captions share a baseline as the tops move.

## Implementation

Use one canvas behind an ordered list of stage buttons. Join each segment to the next at the same height with a horizontal tangent. Store cumulative distance and stop positions while sampling the path. On selection, move the marker along the measured path and color the portion it has covered. Update the text immediately. Draw the final state directly for reduced motion.

Give every stage a name, an optional date or time, a short description and a concrete result. Show the previous result beside the selected result so the handoff is clear. Use the same image and label at both appearances of each result. Keep the labels visible if an image fails.

Make the whole stage a target. Support pointer movement, drag, tap, arrow keys, Home and End. Use a single tab stop for the list and two large previous and next controls. Announce the selected stage and its handoff. Measure the actual captions and reserve space before drawing. On compact screens show the selected description underneath. When names no longer fit, show the selected name there too. Keep numbered stops on a straight line in very dense layouts.

## Brand and content controls

- Set `label`, `input` and optional `inputImage` for the process and first handoff. Localize `from`, `to`, `previous`, `next` and `empty` as needed.
- Supply up to nine `items`. Each accepts `name`, `period`, `description`, `outcome`, optional `image`, `trace` and `peak`. Keep outcome labels short. Equal column widths show sequence. Put duration in the time label.
- Choose Tangle, Coil, Orbit, Wave or Level per stage. Use `peak` from 0 to 1 to scale the shape. Tune `amplitude`, `folds`, `stroke` and the separator inset `gap` together.
- Set `paper`, `ink`, `font`, `captionFont` and `weight`. The four `colors` are the completed line and footer, the remaining line, the selected stop and the text on solid fills. Check both fill and text contrast.
- `first` is one-based. `duration` is the transition time in milliseconds. Turn off `follow` to require explicit selection. `steps` controls the numerals.

## Example adaptation

Map a design sprint from the project brief to interview notes, a flow sketch, a working prototype and a revision list. Let the line unwind as the team narrows its options. For a release workflow, swap in the team's actual delivery dates and artifact thumbnails.

## Acceptance check

Try two and six stages, long names and a narrow host. Confirm that panel boundaries meet without gaps, the marker stays on the line through bends and every selected result becomes the next input. Check images, keyboard focus, touch and reduced motion. Dispose of listeners, observers and scheduled frames on unmount.

## Reference

[Neutomni](https://neutomni.com/) · [Awwwards](https://www.awwwards.com/sites/neutomni) · [Recording](https://www.awwwards.com/inspiration/process-animation-neutomni) · Site of the Day · Oct 13, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
