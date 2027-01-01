---
name: a-color-index-built-from-overlapping-file-tabs
description: "Build an independent gallery using a color index built from overlapping file tabs. Measure the title widths at the live font size, including a shoulder and flat space on both sides."
---

# A color index built from overlapping file tabs

## Use the working template

A color-coded architectural index of location studies. Labeled die-cut folder tabs nest in rows, with a large offset proof and file number on the open sheet.

Change labels, paper colors, shoulder geometry and corner spacing. Size and tilt the print independently.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The available width and measured text determine the number of tabs per row. Short titles leave more of the page visible.
- Each folder has a tab, a short caption and a print. Choose a tab or use the arrow keys to select its contents. Dark ink handles pale file colors.
- Choose a local file prefix and one type weight for the tabs, title, caption and index. Set both font fields to the project family.

## What to preserve

Colored folder tops stack into four shallow rows. Each row has multiple tab positions, sized to fit their names. The red folder at the front stays open to reveal its contents below the stack.

## Implementation

Measure the title widths at the live font size, including a shoulder and flat space on both sides. Pack the tabs in reading order onto as few rows as will fit. Draw each tab with tangent curves through the rounded shoulders. Join the currently open tab to its matching paper surface, and let inactive tabs slip behind the row. Preserve all label positions on selection so readers can quickly compare neighboring files. Keep the content panel separate from the decorative clipping.

## Brand and content controls

Allow group names, entries, images, content slots, tab width limits, typography, colors, active file, shoulder profile and the maximum exposed row count.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Arrange a record label’s archive by recording studio, with a photograph and personnel sheet under the active studio.

## Acceptance check

Test an overlong title, a single folder and keyboard traversal over wrapped rows. Indicate the active item by shape and accessible state.

## Reference

[Mosby's Files](https://www.mosbyfiles.com/) · [Awwwards](https://www.awwwards.com/sites/mosbys-files) · Site of the Day · Aug 13, 2026

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Bündel handoff

Six field photographs fan out as files in a delivery folder.

Use real filenames and preserve the order of the final archive. Each visible tab should correspond to one file.

Match the small type to the delivery page. Keep a list of the current selection and a way to undo a removal alongside the artwork.
