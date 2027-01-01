---
name: illustrated-matching-cards-with-photo-backs
description: "Build an independent gallery using illustrated matching cards with photo backs. Create a paired record for each card."
---

# Illustrated matching cards with photo backs

## Use the working template

A twelve-card almanac. Each illustrated month lifts out of its own slot and turns over to reveal a landscape held inside an ivory photo mount.

Choose a card by touch or keyboard to reveal its photograph. Move with the arrows and press Escape to return. Arrange a grid or a ring and set the opening angle, tilt and caption treatment.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The illustrations come from a seventeenth-century Japanese album in the Metropolitan Museum of Art collection. Reverse pictures are an independent set.
- Supply front and back photographs of similar color values. Enter a short caption and adjust tilt and gap to control how evenly they sit.
- For a set of specimen cards, pair a detail on the front with its full photograph on the back. frontZoom controls the relative magnification. showCodes replaces the number with up to three letters from each name. Use an abbreviation that survives at the smallest size and a caption with the full term.
- Attach an index or field notes to cards:change on the mount point. detail.index identifies the card and detail.open indicates its face. Dispatch cards:seek with detail.index and optionally detail.open to flip a particular card or return it to the table. Preserve a matching, accessible list outside the deck.
- With orbit on, cards travel clockwise around an open centre. The ring adapts to wide and tall frames. Use up to twelve items for touch. Place any title in an HTML sibling with pointer-events none. Dim the sibling when cards:change reports an open item.
- Dispatch cards:orbit with detail.rotation in degrees to rotate the arrangement. The card order, tab order and selection are preserved. In reduced motion choose a single position. orbitScale sizes the cards within the ring. Set rotation in options for the resting view.

## What to preserve

A field of warm, weathered cards shows individual drawings and round corner identifiers against a blue surface. A chosen illustration comes forward, turns over and shows a product photo with a date and short note.

## Implementation

Create a paired record for each card. Set one shared portrait ratio, softly worn edges and a restrained random rotation per slot. Draw the front as a full illustration with a small index in one corner. On selection, lift the card from its measured slot into a central layer. Rotate around its vertical axis to a separately composed reverse, then return it to its original position.

## Brand and content controls

Accept original artwork, matching photo, clue, date and caption. Keep type upright on the back and control rotation by a stable seed.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Match drawn tree silhouettes to photographs of their bark in an arboretum guide.

## Acceptance check

Expose both faces as named actions. Keep the selected card focused and support instant swaps for reduced motion.

## Reference

[45R](https://45r.jp/ja/45denim-karuta/) · [Awwwards](https://www.awwwards.com/sites/45r-denim-karuta) · [Recording](https://www.awwwards.com/inspiration/gameplay-screen-45r-denim-karuta) · Site of the Day · Mar 30, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Wolken · Bildtafel

A circle of ten detailed cloud images, each with a named reverse and full photographic example.

Set orbit, tilt and orbitScale for a clear area around the centre. Set a small three-letter code, full name, separate crop and back for each entry. The chapter sends cards:orbit in degrees and the chooser sends cards:seek.

A finger or Enter flips a card. Arrow keys move the enlarged detail. The same chosen genus supplies the text, original photograph and field record.
