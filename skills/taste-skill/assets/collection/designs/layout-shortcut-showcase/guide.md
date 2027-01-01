---
name: layout-shortcut-showcase
description: "Build a responsive keyboard shortcut showcase section. Select a symbol to preview its shortcut. Try the keyboard to light the corresponding key, then tap a mapped key, drag the command strip or type a letter while focused. Switching back brings the selected symbol to the center."
---

# Keyboard shortcut showcase

A shortcut app uses a glowing blossom and three collections of everyday actions. The same selection carries from a field of backlit symbols to a working keyboard demonstration.

## Compose the example

Start with the product’s most recognizable silhouette on a contrasting key. Let the staggered field fade at the sides and along its lower edge. Keep the mark above the short, balanced headline on a single uninterrupted background. Put collection names in the shallow header and offer one action to reveal the corresponding keyboard.

Build each collection around a single use case. Its first action supplies the emblem, opening promise and default key. Give every remaining action an accessible name, a transparent mark, two related light colors, a darker face, its actual shortcut and brief outcome copy. Reuse that data for the key legends and labels. Focused examples preview the action without sending keystrokes to the host application.

Set rows and columns to hold at least one of every symbol after the small layout repacks. Use an even number of rows. The example changes to a near-square field on phones. Let the category row move beneath the wordmark and keep the keyboard centered on the selected key. Allow the copy to grow and scroll in a short container.

Give single-letter actions unique physical bindings inside each collection. The illustrated keycaps repeat each icon on its letter key, so choose simple silhouettes that remain distinct at a quarter of the key width. Keep the command strip for touch, modifiers and long translations. Focus the active icon on return from the keyboard. Limit a collection to 32 actions and reserve the first one for the main key.

## Verify

Select a low-contrast edge symbol, show the keyboard and compare the lit key with the command. Change commands using the arrow keys and try a mapped letter. Escape should return to the selected icon. Check each collection, a narrow phone and reduced motion. Verify the heading changes without moving the visual stage and dispose both children on unmount.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Linear](https://linear.app/) · [Mobbin](https://mobbin.com/sites/sections/c5db0cc6-cd72-4388-b14e-2c7ae294bd0e)

Select a symbol to preview its shortcut. Try the keyboard to light the corresponding key, then tap a mapped key, drag the command strip or type a letter while focused. Switching back brings the selected symbol to the center.

Child components used here include `lit-matrix`, `key-light`.
