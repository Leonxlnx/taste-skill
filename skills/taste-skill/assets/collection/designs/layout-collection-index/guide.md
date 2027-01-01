---
name: layout-collection-index
description: "Build a responsive collection index with live galleries section. A tall menu of large labels uses distance from the active item to set contrast. A graduated margin and a directional arrow mark the current line. A moving collection occupies the right half."
---

# Collection index with live galleries

The six subjects each open a different working image treatment. One collection rotates prints, another arranges fruit on opposing wheels and another bends images around a wall. Label order, visible rows, palette and each nested gallery can change independently.

## Design the index around its subjects

Use one short noun per line. Give each collection its own medium, such as a flat set of prints or a photographic survey that benefits from depth. Pair it to the treatment in binding and edit the independently typed configuration under that name. Bindings can repeat and their content can be re-ordered. Override a row’s paper and ink to set the mood of the full composition.

The list is a real navigation control. It reserves a narrow margin for tick marks and fits the longest name with room for the arrow. Keep contrast adequate even at the far end of the range. The right-hand frame occupies just over half of the width. Full-bleed treatments carry to the outside edge while isolated studies share the surrounding ground.

Use the cylinder for six to eighteen images. Keep a strong subject near the center for the two wheels. Remove all temporary titles when the photo itself contains lettering. Test the helix and the curved wall with free drag and check the paper spread in a portrait frame. All media and their descriptions can be changed through the nested settings.

## Behavior

Mount a single gallery at a time. Dispose of the old one before changing the binding. Keep the active item reachable by pointer, keyboard arrows and direct touch. The gallery handles its own keyboard and drag interaction. Check that the host full-page scroll stays available beside it.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Premotio](https://premotio.com/) · [Awwwards](https://www.awwwards.com/sites/premotio)

A tall menu of large labels uses distance from the active item to set contrast. A graduated margin and a directional arrow mark the current line. A moving collection occupies the right half.

Child components used here include `print-cylinder`, `print-wheels`, `poster-plane`, `photo-helix`, `print-spread`, `gallery-cove`.
