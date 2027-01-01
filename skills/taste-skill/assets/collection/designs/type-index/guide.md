---
name: type-index
description: "Build a compact type index with an inset moving arrow, ruler, optional emblems and keyboard navigation."
---

# Type index

## Use the working template

A movable arrow opens a space inside a vertical list. Ruler marks follow the selected name. A gentle curve carries the other names away from it.

Point to a name to preview it. Tap it or press Enter to choose. Drag through longer lists, use the arrow keys or type the first letters of a name.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Keep between three and nine names visible. Give the longest names a closer look after replacing the font.
- Give each item a stable key. Listen for indexchange for a preview and indexactivate when someone chooses a row. A supplied icon is optional.

## What to preserve

The Ctrl carousel lines up its emblems on a shallow curve. The center names face the reader with stronger contrast. The supplied Premotio reference introduces an active arrow and fine moving tick marks beside the text. Keep the text aligned to the same edge as each row moves. Let the title itself be the focal point.

## Implementation

Start with short, descriptive names and a stable key for each. Supply an optional src for an emblem. Use the same font family for the current and neighboring names, then choose activeWeight and faceWeight separately. Set align to right for a mirrored instrument. Turn the ruler off for shorter sidebars.

Keep the list narrow. With seven names, start around 620 by 690 CSS pixels on desktop and the width of the phone by 430 pixels on mobile. Once the number of names exceeds visible, the list follows the selection. Disable hover when moving the pointer must leave a deliberate selection intact. Use auto only in a nonessential preview. Any manual input takes precedence.

## Bind to a real destination

Listen on the mount element for indexchange to update a thumbnail. Listen for indexactivate to open the corresponding entry in the host. Both events bubble with a zero-based index, key and name. The first setting counts from one. The component never navigates on its own.

```js
const preview = e => showWork(e.detail.key)
const choose = e => openWork(e.detail.key)
host.addEventListener('indexchange', preview)
host.addEventListener('indexactivate', choose)
// Remove both listeners with the same functions on unmount.
```

## Acceptance check

Choose by touch, by typing a name, and with Home or End. Check the right aligned version and the longest label at 320 pixels. Keep the full label available to assistive technology even if space requires an ellipsis. Use clear text contrast over the actual page when transparent is on.

## Reference

[Ctrl](https://ctrl.xyz/) · [Awwwards](https://www.awwwards.com/sites/ctrl) · [Recording](https://www.awwwards.com/inspiration/blockchain-wheel-ctrl) · Site of the Day · Aug 27, 2024

The arrow and ruler were also informed by the user-supplied Premotio menu reference. All names, font settings and geometry are replaceable.
