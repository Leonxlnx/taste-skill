# Merge

Compare two edits to a race course, one shared stretch at a time. Picking a route updates the possible distance range and moves the map to the next unresolved stretch. Open any stretch from the completed map to revise it. Undo or Ctrl/Cmd+Z restores the last decision while focus is inside the tool.

Use this for two path proposals that visit the same checkpoints in order. It cannot reconcile routes with different stops, detect road closures or calculate distances from coordinates.

Load `merge.css`. Give the host a definite height and set the five `--merge-*` colors from the demo. Supply a trusted SVG in a child template or pass it as `options.map`. Its first group holds the map. Group the stages under a common parent with no other art. Each `g[data-stage]` contains two untransformed paths with shared endpoints, a short `data-choice` name and a distance in meters in `data-m`. Use unique IDs if rendering multiple maps. Keep labels short and leave map artwork around the route for the camera.

Call `mount(root, {title, authors, logo, onChange})`. Authors are two names in path order. Logo is an optional SVG element. On each change, the callback receives a fresh array of path indices, with unresolved entries absent. The demo keeps decisions in memory.

Return the cleanup function from a React effect or call it directly. It removes the mounted interface and disconnects observation.
