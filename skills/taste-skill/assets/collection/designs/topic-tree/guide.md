---
name: topic-tree
description: "Turn hierarchical content into a compact labeled branching map with an editable central mark, branch groups and leaf nodes."
---

# Branching topic map

List a single root, named groups and the child labels that genuinely belong to each group. Remove duplicate labels and split unrelated categories. A graph with many cross-links needs a network diagram instead of a hierarchy.

## Construction

Lay out text nodes as real controls. Measure all labels in the selected font before assigning angles. Reserve a sector for each group according to the number and width of its leaves. Place group centers on an inner ellipse and leaves near a second radius, ordered consistently around the hub. Move endpoints to measured label boundaries before routing curves. Draw edges on a separate canvas or path layer so the text stays crisp. On narrow screens reflow the hierarchy and shorten radial spans. Make grouping obvious with position and focus states.

## Adapt to the project

Supply title, image, groups with names and leaves, font, type scale, paper, ink, muted ink, line, accent, weight and focusFade. The demo supports up to eight groups with up to five leaves each. Use an approved product icon for the hub. Increase reading room before increasing the number of branches.

## Example

Map an architectural archive to four departments. Give Materials three leaves and Projects two. On selecting a label, emphasize only its path back to the archive and keep unrelated names readable.

## Check

Try one branch, an asymmetric tree, longer labels and a font replacement. Refresh geometry after fonts load. Check focus order follows the underlying group order. At narrow widths, reduce the number of simultaneous labels before reducing text below a readable size.

## Reference

Fine branches divide an open space into groups of related terms around one central name.

[Claude](https://claude.com/) · [Selected source](https://mobbin.com/sites/sections/c6697f91-aa65-4fc9-bc5c-baaed33e974d)

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Painted dish index

Match each of seven painted dishes to its Met accession number and diameter.

Read clockwise from Sprig at the upper left. The dishes increase in diameter from 25 to 34 cm. Select a motif to highlight the size and accession number of that dish. The blue rosette at the center is the 27.9 cm dish.

Take each pair of labels from the same collection record. Preserve leading zeros and periods in accession numbers. Sort the branches by diameter and use a short motif name for each one.

### Field survey map

A survey crew can trace the coordinates, route details and measurements that belong in a field record.

Point groups a survey mark’s ID with its coordinates and height. Route links the starting point, waypoints and destination. Select a heading to light up the whole group or choose one detail to follow its path.

Use the same short names as the survey console. Keep easting and northing together under Point. List the available layers under Maps and the measurements the crew can take under Tools.
