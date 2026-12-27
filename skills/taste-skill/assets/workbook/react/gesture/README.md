# Ribbon pen

Render `<Gesture />` in a full-width container. The component imports its CSS and uses React 19, Canvas 2D and SVG. It inherits the host's Instrument font and needs no assets or network access.

Drag to replace the opening flourish. Further strokes layer on top. In **Edit**, drag anchors, select one to adjust its handles, or tap the ribbon to split a cubic. Hold Alt to move a handle independently. Arrow keys move the selected anchor, Shift increases the step, and Delete removes it. D and E switch modes. Use Ctrl/Cmd+Z to undo and add Shift to redo.

**Save SVG** exports transparent vector strips with reusable gradients and the editable cubic centerlines in `defs`. The canvas adds contact shadows for the live preview. **Reset** replays the original gesture. Reduced motion skips the replay, fades and point reveals.
