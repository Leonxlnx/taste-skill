---
name: a-specimen-emerging-from-a-field-of-objects
description: "Build an independent gallery using a specimen emerging from a field of objects. Prepare isolated objects at a shared camera angle and assign a bounding circle to each."
---

# A specimen emerging from a field of objects

## Use the working template

A shallow school of color studies. The chosen specimen swims forward on a curved path while neighboring cutouts rotate around the cleared center.

Choose a specimen, drag through the collection or use the arrow keys to advance. Supply transparent artwork, control the forward arc, surrounding motion and scale.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use art cropped close to the visible object. A seeded placement preserves the empty central space. A lower depth value evens out the widths of the smaller objects.
- The included reef is an example of a coherent set. For products use cutouts with a consistent lens and similar light direction.

## What to preserve

A wall of small multicolored objects on black gives way to a large floating object. Smaller objects sweep by near the edges. A different item comes close and takes the center position.

## Implementation

Prepare isolated objects at a shared camera angle and assign a bounding circle to each. Scatter them on three shallow depth planes around a protected center. Give a selected item a curved route from its resting point to the center, enlarging it along the route. Move nearby objects tangentially out of its path. Return the outgoing object to a vacant peripheral slot.

## Brand and content controls

Supply `items` with a descriptive `name` and an image `src`. Use `scale` for the whole field and `depth` for variation among the smaller objects. Set `speed` to zero for a field that rests between gestures. Adjust `swirl` for drift, `arc` for the curved approach and `duration` for a full selection in seconds. A partial gesture takes less time to settle. Use `paper` as the base and `colors` as the sequence of light tints. Set `glow` to zero for a flat print background.

Keep the index, caption and price tied to the same selection. In this example `root` is the element passed to `mount`, `items` is your image list and `caption` is an existing text element. The initial `first` is one-based. The events use zero-based array indices.

```js
function showSpecimens(root, items, caption, first = 1) {
  const close = mount(root, {items, first, speed: 0})
  const label = i => { caption.textContent = items[i].name }
  const changed = e => label(e.detail.index)
  label(first - 1)
  root.addEventListener('specimen:change', changed)
  return {
    select(index) {
      root.dispatchEvent(new CustomEvent('specimen:select', {detail: {index}}))
    },
    destroy() {
      root.removeEventListener('specimen:change', changed)
      close()
    }
  }
}
```

Connect a labeled button for each variety to `select(index)`. A direct choice emits one change, even when skipping over several items. A horizontal drag follows the finger and changes the label at the midpoint. Leave vertical scrolling to the page. A quick reversal should return along a continuous path from the current picture. With reduced motion enabled, selection updates immediately.

## Example adaptation

Feature one studio microphone at a time among smaller cable ends and adapters on a midnight canvas.

## Acceptance check

Test rapid reversals, a two-item set and transparent assets. Offer a stationary detail view with a keyboard-accessible index.

## Reference

[Cash App Brand Guidelines](https://design.cash.app/) · [Awwwards](https://www.awwwards.com/sites/cash-app-brand-guidelines) · [Recording](https://www.awwwards.com/inspiration/cash-app-3d-section-cash-app-brand-guidelines) · Site of the Day · May 17, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### stielgut · Flower market

Inspect four varieties from above and move one new flower into the center.

Use transparent cutouts shot at the same distance. Keep each flower head in frame and the identifying details away from the edge.

Change the source order, names and first number together. Update the price from the selected index. Swiping, choosing a side flower and using the arrow keys produce the same selection.
