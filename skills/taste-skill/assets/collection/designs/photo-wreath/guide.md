---
name: photo-wreath
description: Build a scroll-driven ring of upright photographs and color samples around an editorial question. Use for an exhibition chapter, annual report or documentary transition.
---

# Compose an open photo orbit

## Choose the question and its evidence

Look for a question already implicit in one chapter of the brief. What is changing, whose work appears in the pictures, and which word deserves emphasis? Use one short clause for each line. Keep the phrase that answers the first two questions in the italic span. Preserve whitespace at the join and an explicit newline when the sentence needs a particular break. A small bracketed topic is useful if it identifies the chapter. Leave that field empty for a standalone question.

Curate eight to twelve photographs from one visual story. Pair wider establishing shots with close perspectives that still read at 50px. Pick two dominant hues and two quiet midtones from the images for very small solid samples. In the example the furnace supplies copper and amber, while the finished vessels supply blue. Use each sample as one member of the sequence, with its own gap and aspect. An empty image selects the solid fill.

## Construct the path

Use the shorter stage dimension as the working diameter D. For a tall phone allow D to grow to 1.15 times the viewport width, clipping only the outer edges of the orbit. Keep the sentence inside 71% of D and 88% of available width. Use a central type size around 0.06D with line height just over 1 and a lighter, smaller sans-serif label about 0.023D. Fit again after fonts load. Reduce type size if the group exceeds 0.35D in height or a line overflows.

Treat every asset as a rectangle whose long and short edges remain parallel to the viewport. For item i, divide the sum of all preceding gap weights by the total gap weight, multiply by one turn and add a common phase. Measure clockwise from the top. Place its center at `(cx + r sin θ, cy − r cos θ)` with `r = 0.425D × radius`. Translate by half the item's own width and height. Only the centers move around the path.

- Set hero pictures around 0.12D wide, secondary views at 0.08–0.10D and dabs around 0.04D. Set the height from each individual ratio.
- Pair two views with 11–17 degrees between them. Allow a 22–35 degree rest before the next pair and one larger 60–80 degree absence near the bottom left. Vary radius only a few percent. A tiny overlap at one corner makes a pair feel intentional.
- When editing the sequence, renormalize every gap. If the population grows beyond fifteen elements, reduce widths by the square root of the reference count divided by the new count. Inspect the narrowest inside edge against the title.

## Bind movement to reading

Use a native overflow region with a sticky inner stage. Set the track height to one viewport plus 1.7 additional viewport heights. Preserve scroll fraction on resize. At the middle position show the full composition. Winding upward retracts successive pieces into the left-hand arc. Winding downward turns the completed ring. For a first chapter opening, set the start value between 0.12 and 0.25. For an isolated visual use 0.5. Set the angular excursion to 120–170 degrees across the track.

On desktop, translate a captured horizontal or vertical drag into that same scroll position. Pass touch swipes to native vertical scrolling. Support keyboard navigation and a visible focus outline. With reduced motion collapse the track to one stage, draw the finished ring and remove its extra tab stop. Disconnect observers and listeners when removed.

## Adapt the visual system

For a weaving studio, ask “Where does color enter the cloth?” Emphasize “color” and use the exact chapter topic instead of a number. Arrange a portrait of the weaver with a loom detail, then a fabric roll with dye threads and a view of the workshop. Choose indigo, cochineal and cotton hues for samples. Start the ring 28 degrees before the top, increase the two tall views to 0.13D wide and give them 20-degree gaps on both sides. A humanist sans can take the main sentence if its italic remains distinct.

Check the initial composition, both scroll limits and halfway between them. Confirm pictures stay upright, the emphasis never touches the moving pieces, touch scrolling remains reversible, and a second instance preserves its own phase. Try replacing a landscape with a portrait and adding a fifth sample. Verify the ring closes cleanly at 390px and on a square desktop stage.

## Evidence

[Walton Family Foundation](https://opportunity.waltonfamilyfoundation.org/) · [Awwwards](https://www.awwwards.com/sites/where-opportunity-takes-root) (Site of the Day · Nov 28, 2026), observed December 28, 2026. A partial arc and a complete open ring accompany the foundation's central question. The independent scroll range, alternate drag mapping and glass workshop material belong to this version.

## Using this as an image index

Set `selectable` and give every photograph a meaningful alternative. Buttons support Enter and the arrow keys. The mount emits `wreath:select` with the original index. An outside viewer can restore the selected image through `wreath:seek` and `detail.index`, or clear it with −1. If your page already scrolls, set `travel: 0` and `start: 0.5`. Use `captionWeight` to match the chapter number to the rest of the design. Keep all interactive targets apart at the smallest phone width.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### A second look

Bring a sequence of eight images back into view at the end of a gallery. The caption asks readers to pick one.

Replace the image list, titles and ratios together and check the smallest format in the preview.

Enable selectable and send wreath:select to the same viewer as the gallery. Use wreath:seek to retain its current work.
