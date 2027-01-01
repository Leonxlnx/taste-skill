---
name: an-overlapping-deck-of-illustrated-categories
description: "Build an independent gallery using an overlapping deck of illustrated categories. Prepare one high-contrast illustration per category with an identifiable central subject."
---

# An overlapping deck of illustrated categories

## Use the working template

Seven sea animals are lit against colors sampled by eye from their illustrations. The cover’s size, shoulder and label all respond to the same selection, keeping the side topics readable.

Drag through the deck, click a subject or use the arrow keys. Replace transparent illustrations and customize the backdrop, number of visible cards, overlap and lighting.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a cutout or a transparent drawing. Let each cover tint echo a darker part of its silhouette.
- Use three or five visible subjects for larger illustrations. A larger shoulder reveals more of the neighbors.
- Lineup displays every object as a real button. Use isolated subjects with a common floor. Count caps the wide row, Narrow columns the tall row. Adjust Row pitch until each back row still has room for a label. Try Art size 1.38 and Drift .015 for overlapping portraits. Set Weight to match the type on the page. It also sets the measured width of each name.
- Listen for deck:choose on the mount. Its detail carries index (zero based) and name. To part the group on scroll, dispatch deck:travel with detail {progress} from 0 to 1. Set Speed 0 for no ambient drift and disable Intro to start in place.

## What to preserve

Four illustrated covers sit on one horizontal axis. The larger front cover overlaps the nearest two, which overlap the outermost one. A few defocused shapes extend just beyond the deck and the category names sit in a soft dark wash.

## Implementation

Prepare one high-contrast illustration per category with an identifiable central subject. Reserve the active cover’s full width, then compute the visible shoulder of each neighbor from the available space. Assign heights from signed distance to the active position and sort by absolute distance. Keep all covers facing the viewer as they exchange positions. Offset the title toward the visible part of any covered card. A few enlarged details from the chosen illustration can form a blurred backdrop.

## Brand and content controls

Configure artwork, titles, cover aspect, selected position, visible count, scaling steps, overlap, caption treatment, backdrop and interaction speed.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Browse a printmaker’s woodcuts, lithographs, monotypes and etchings using four custom covers based on the tools used for each.

## Acceptance check

Test first and last positions, repeated moves and a two-item set. Keep tab order logical and make every partially hidden cover identifiable.

## Reference

[Google Arts & Culture](https://artsandculture.google.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### schnute · Die vier Hunde

Put four recognizable silhouettes directly in the page beneath one broad title. Keep all four actions within the scene.

Use one transparent portrait per entry and match eye level across them. Enable lineup, then set narrowColumns and rowPitch from real phone crops. Send deck:travel with a normalized exit progress.

Resolve deck:choose to a stable record, update the URL and move focus to its heading. Keep labeled image links under the canvas for the loading interval.

### Klickzoo · Am Ufer

In the transparent lineup each rendered figure remains a live model choice. Hover, touch and keyboard lift the selected portrait over the original brick shoreline. Two smaller islands support the land animals on phones.

Use three transparent, similarly scaled model portraits. Give them one baseline, preserve the gap between each pair and set the shoulder small enough to fit the narrowest screen. Link the choice to the corresponding booklet in the host.

Lifting a figure preserves the outline and inventory count of both neighbours. The entire animal is a target, as well as its printed name.

### Stackprint · Vite-Vorlagen

The three starter drawings lift on focus or hover. Selecting one opens that Vite package list throughout the page.

Enable lineup and showType. Give items names and square crops of the generated examples. Set count and narrowColumns to three, then tune artSize, lift, lean and drift. Match weight, ink and colors to the printed labels. Send deck:travel with progress during entry. Map each stable lineup-part button to its data-example key.

Connect each available drawing directly to the file that produced it.

### Bogenpost · Drei Blätter

Three miniature prints stand at the edge of the opening. Focus, touch or click a subject to use it throughout the card.

Keep lineup and transparent on. Set sampleIds to three indices in the woodcut list. Hide showType for this small proof row. Tune artSize, lean, lift and duration. Map deck:choose to select and update the pressed state for each button.

Try another subject immediately without losing the message.
