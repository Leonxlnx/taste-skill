---
name: partner-shortlist
description: "Build a partner shortlist with upright marks along an inclined edge. Bring a tool forward to read its purpose and add or remove it from the selection."
---

# Partner shortlist

## Use the working template

A collection of tools rests on a sloping edge. Choose a mark and it trades places with the large one, revealing its purpose and an action. A check stays with each tool added to the selection.

Select a mark or use the arrow keys to bring it forward. Press the featured mark or its action to add or remove that tool. The example keeps your choices while it is mounted.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Give each mark a name, a short practical description and a transparent image. Adjust scale for narrow shapes.
- Use the same action for the whole collection or override the label on a single item. Set included for tools already in the stack.
- Turn off the foreground band for a plain background. The marks keep their angle and spacing.

## What to preserve

The source arranges upright marks along an angled edge. The nearest row disappears slightly behind it. Keep this relationship between the surface and the marks. A single background color, a small contact shadow and a large featured mark are enough to show depth.

## Implementation

Reserve a prominent position for the selected mark and stagger the rest along the incline. Compute the height of the edge at each horizontal position. Keep the artwork upright even as the row changes angle. For a tall phone, give the featured mark a separate space above the group. Place the name, short use and action on the clear side of the edge.

When a visitor chooses a tool, let that mark rise toward the featured position. Let the previous one drop behind the edge and settle in the vacated slot. The remaining items keep their positions. On an interrupted change, begin from the current locations. Under reduced motion exchange the two positions immediately.

Press the featured mark or the adjacent button to toggle its inclusion. Show a check on every selected tool, including after another mark moves into focus. Use one keyboard stop in the collection and a second for the action. Arrow keys move through the supplied order. Support Home and End and expose each tool's name and state. Remove listeners and image callbacks during teardown.

## Brand and content controls

Supply 2–30 tools in `items`. Each has a `name`, a short `description`, a transparent `src`, an optical `scale`, an initial `included` flag and an optional `action` label. Use a short action such as “Add editor” when an item needs different wording. Translate `addLabel`, `selectedLabel` and the accessible `removeLabel` together. Set `first` using one-based order.

Choose a solid `accent` behind the marks or disable `showBand` for one continuous background. Adjust `angle`, the preferred `rows`, `tile`, `depth`, `shadow` and `duration` for the placement. Rows adapt to leave room for every supplied mark. Review transparent images and wide artwork in the featured position and the smaller group.

Listen on the mount root for `partnerchange` when focus changes and `shortlistchange` when an item is added or removed. Both bubble. Their detail contains `index`, `name`, an array of selected zero-based indices in `included` and their corresponding `names`. Use the latter event to update a comparison or inquiry form. The example stores its choices in memory. Persist them in the host if they should survive a remount.

## Example adaptation

Offer a choice of production studios for a request for proposals. Use approved marks, give each studio one sentence about its specialty and label the action “Shortlist”. Pass the selected names to a separate project brief.

## Acceptance check

Compare two and thirty entries. Try a monochrome mark, a wide wordmark, a missing image, a translated action and a three-line name. Check a short phone, a tall phone and a wide slot. Keep marks clear of text, confirm the saved state follows the tool and verify keyboard, touch and reduced motion.

## Reference

[Stripe](https://stripe.com/partners) · [Mobbin](https://mobbin.com/sites/sections/cdd1fafa-3ded-46c5-844b-61fa26d75443)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Icon shortlist

Choose a few icons to inspect at tab size.

Pick the icons by silhouette. Every hint should tell the visitor which detail to examine in a small rendition.

Use the shortlistchange event to hand the selected names to a comparison view. This list lasts for the current visit.
